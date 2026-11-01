import assert from "node:assert/strict";
import { type } from "arktype";
import {
	clearContactDraft,
	contactSchema,
	formCodeSchema,
	loadContactDraft,
	saveContactDraft,
	sendContact,
} from "../src/lib/contact.ts";

const formCode = "contact_test-123";
const draft = {
	name: " Zoë & Max ",
	email: " zoe+training@example.com ",
	message: " Kraft? Ja!\n&subject=Andere Nachricht ",
};
const valid = contactSchema.assert(draft);
assert.deepEqual(valid, {
	name: "Zoë & Max",
	email: "zoe+training@example.com",
	message: "Kraft? Ja!\n&subject=Andere Nachricht",
});
assert.ok(contactSchema.allows({ ...valid, name: "" }));
const emptyFields = contactSchema({ name: "", email: "", message: "" });
assert.ok(emptyFields instanceof type.errors);
assert.ok(emptyFields.byPath.email, "Empty email has a field-specific error");
assert.ok(
	emptyFields.byPath.message,
	"Empty message has a field-specific error",
);
assert.equal(emptyFields.byPath.name, undefined, "Name remains optional");
for (const [field, value] of [
	["email", "invalid"],
	["message", "   "],
]) {
	const result = contactSchema({ ...valid, [field]: value });
	assert.ok(
		result instanceof type.errors && result.byPath[field],
		`${field} supports field-specific blur validation`,
	);
	assert.equal(result.byPath.name, undefined, "Other valid fields stay valid");
	assert.ok(
		contactSchema.allows({ ...valid, [field]: valid[field] }),
		"Corrected fields clear validation errors",
	);
}
for (const bad of [
	{ ...valid, email: "" },
	{ ...valid, email: "not-an-email" },
	{ ...valid, message: " \n " },
	{ ...valid, message: "x".repeat(5001) },
	{ ...valid, name: "x".repeat(101) },
	{ ...valid, webhook: "https://example.com" },
	{ ...valid, message: 123 },
])
	assert.ok(contactSchema(bad) instanceof type.errors);
assert.ok(contactSchema.allows({ ...valid, message: "x".repeat(5000) }));

let calls = 0;
const mock = async (url, options) => {
	calls++;
	assert.equal(url, `https://form.taxi/s/${formCode}`);
	assert.equal(options?.method, "POST");
	assert.deepEqual(options?.headers, { Accept: "application/json" });
	assert.ok(options?.signal instanceof AbortSignal);
	assert.ok(options?.body instanceof FormData);
	assert.deepEqual(Object.fromEntries(options.body), {
		...valid,
		_subject: "First conversation",
		_lang: "en",
		_gotcha: "",
	});
	return Response.json({ success: true });
};
const originalTimeout = AbortSignal.timeout;
try {
	AbortSignal.timeout = (milliseconds) => {
		assert.equal(milliseconds, 15000, "Delivery keeps a 15-second deadline");
		return originalTimeout(milliseconds);
	};
	await sendContact(valid, formCode, "First conversation", "en", "", mock);
} finally {
	AbortSignal.timeout = originalTimeout;
}
assert.equal(calls, 1);
for (const code of [
	"",
	"../other",
	"a/b",
	"a?email=other",
	"a#fragment",
	"contact123\n",
	"contact123\r",
]) {
	assert.ok(!formCodeSchema.allows(code));
	await assert.rejects(
		sendContact(valid, code, "First conversation", "en", "", mock),
	);
}
await assert.rejects(
	sendContact(
		{ ...valid, message: " " },
		formCode,
		"First conversation",
		"en",
		"",
		mock,
	),
);
assert.equal(
	calls,
	1,
	"Invalid fields or endpoint codes never reach the service",
);
await sendContact(
	valid,
	formCode,
	"Erstes Gespräch",
	"de",
	"bot",
	async (_url, options) => {
		assert.equal(options.body.get("_lang"), "de");
		assert.equal(options.body.get("_subject"), "Erstes Gespräch");
		assert.equal(
			options.body.get("_gotcha"),
			"bot",
			"The provider receives the honeypot value",
		);
		return Response.json({ success: true });
	},
);
for (const response of [
	Response.json({ success: false }),
	Response.json({ success: true }, { status: 201 }),
	Response.json({ success: true }, { status: 202 }),
	Response.json({ success: true }, { status: 429 }),
	Response.json({ success: "true" }),
	Response.json({}),
	Response.json(null),
	new Response("not JSON"),
]) {
	await assert.rejects(
		sendContact(
			valid,
			formCode,
			"First conversation",
			"en",
			"",
			async () => response,
		),
	);
}
for (const error of [
	new Error("Network error"),
	new DOMException("Timed out", "TimeoutError"),
]) {
	await assert.rejects(
		sendContact(valid, formCode, "First conversation", "en", "", async () => {
			throw error;
		}),
	);
}
assert.equal(
	draft.message,
	" Kraft? Ja!\n&subject=Andere Nachricht ",
	"Submission does not mutate the draft",
);
console.log(
	"Validation, Form.taxi payloads, acceptance and delivery failures passed",
);

const storageKey = "dio-motion.contact-draft";
const originalStorage = Object.getOwnPropertyDescriptor(
	globalThis,
	"localStorage",
);
const entries = new Map();
const storage = {
	getItem: (key) => entries.get(key) ?? null,
	setItem: (key, value) => entries.set(key, value),
	removeItem: (key) => entries.delete(key),
};
try {
	Object.defineProperty(globalThis, "localStorage", {
		configurable: true,
		value: storage,
	});
	assert.equal(loadContactDraft(), undefined, "A missing draft stays empty");
	const partial = {
		name: " Zoë ",
		email: "incomplete@",
		message: " Unfinished \n",
	};
	saveContactDraft(partial);
	assert.deepEqual(
		JSON.parse(entries.get(storageKey)),
		partial,
		"Saving preserves unfinished input and whitespace",
	);
	assert.deepEqual(loadContactDraft(), partial);
	for (const bad of [
		"not JSON",
		"null",
		JSON.stringify({ name: "", email: "", message: 42 }),
		JSON.stringify({ name: "", email: "" }),
		JSON.stringify({ ...partial, name: "x".repeat(101) }),
		JSON.stringify({ ...partial, email: "x".repeat(255) }),
		JSON.stringify({ ...partial, message: "x".repeat(5001) }),
		JSON.stringify({ ...partial, extra: "unexpected" }),
	]) {
		entries.set(storageKey, bad);
		assert.equal(
			loadContactDraft(),
			undefined,
			"Corrupt or oversized drafts are ignored",
		);
	}
	saveContactDraft(partial);
	clearContactDraft();
	assert.ok(
		!entries.has(storageKey),
		"Confirmed success can remove the saved draft",
	);
	saveContactDraft(partial);
	saveContactDraft({ name: "", email: "", message: "" });
	assert.ok(
		!entries.has(storageKey),
		"Clearing the fields also removes the saved draft",
	);
	for (const method of ["getItem", "setItem", "removeItem"]) {
		const original = storage[method];
		storage[method] = () => {
			throw new DOMException("Blocked", "SecurityError");
		};
		assert.equal(loadContactDraft(), undefined);
		assert.doesNotThrow(() => saveContactDraft(partial));
		assert.doesNotThrow(clearContactDraft);
		storage[method] = original;
		entries.clear();
	}
	Object.defineProperty(globalThis, "localStorage", {
		configurable: true,
		get() {
			throw new DOMException("Blocked", "SecurityError");
		},
	});
	assert.equal(loadContactDraft(), undefined);
	assert.doesNotThrow(() => saveContactDraft(partial));
	assert.doesNotThrow(clearContactDraft);
} finally {
	if (originalStorage)
		Object.defineProperty(globalThis, "localStorage", originalStorage);
	else delete globalThis.localStorage;
}
console.log(
	"Raw draft persistence, corrupt input, clearing and unavailable storage passed",
);
