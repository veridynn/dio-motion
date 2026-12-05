import { type } from "arktype";
import type { Locale } from "./i18n";

export const contactSchema = type({
	"+": "reject",
	name: type("string.trim").pipe(type("string <= 100")),
	email: type("string.trim").pipe(type("string.email <= 254")),
	message: type("string.trim").pipe(type("0 < string <= 5000")),
});

export type ContactInput = typeof contactSchema.infer;
export const formCodeSchema = type("string").matching(/^[A-Za-z0-9_-]+$/);
const responseSchema = type({ success: "boolean" });
export const emailAddress = "silvo@diomotion.com";

export function emailHref(subject: string) {
	return `mailto:${emailAddress}?subject=${encodeURIComponent(subject)}`;
}

export async function sendContact(
	input: ContactInput,
	formCode: string,
	subject: string,
	locale: Locale,
	honeypot = "",
	fetcher: typeof fetch = fetch,
): Promise<void> {
	const fields = contactSchema.assert(input);
	formCodeSchema.assert(formCode);
	const body = new FormData();
	for (const [key, value] of Object.entries(fields)) body.set(key, value);
	body.set("_subject", subject);
	body.set("_lang", locale);
	body.set("_gotcha", honeypot);
	const response = await fetcher(`https://form.taxi/s/${formCode}`, {
		method: "POST",
		headers: { Accept: "application/json" },
		body,
		signal: AbortSignal.timeout(15000),
	});
	const result: unknown = await response.json();
	if (response.status !== 200 || !responseSchema.assert(result).success) {
		throw new Error("Contact submission failed");
	}
}
