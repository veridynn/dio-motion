// Run after pnpm build: node tests/localized-pages.test.mjs
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

const { version } = JSON.parse(readFileSync("package.json", "utf8"));
const commit = process.env.CF_PAGES_COMMIT_SHA ?? process.env.GITHUB_SHA ?? "";
const preview = process.env.CF_PAGES_BRANCH !== "prod";

function checkVersion(html, locale) {
	assert.ok(
		html.includes(`<meta name="dio-motion-version" content="${version}">`),
	);
	if (commit)
		assert.ok(
			html.includes(`<meta name="dio-motion-commit" content="${commit}">`),
		);
	else assert.ok(!html.includes('name="dio-motion-commit"'));
	assert.ok(
		html.includes(
			`<meta name="dio-motion-environment" content="${preview ? "preview" : "production"}">`,
		),
	);
	const label = `v${version}${commit ? `+${commit.slice(0, 7)}` : ""}`;
	const footer = html.match(/<footer\b[^>]*>(.*?)<\/footer>/s)?.[1];
	assert.equal(
		footer?.includes(`data-site-version="${version}"`),
		preview,
		"Only preview builds show their version in the footer",
	);
	const links = [...footer.matchAll(/<a\b([^>]*)>(.*?)<\/a>/gs)].filter(
		([, attributes]) => attributes.includes("text-link"),
	);
	assert.equal(links.length, 8, "All footer text links share link styling");
	for (const [, attributes, content] of links) {
		const href = attributes.match(/href="([^"]+)"/)[1];
		assert.equal(
			content.includes('data-icon="external-link"'),
			href.startsWith("https://"),
			`${href}: only external links have an inline icon`,
		);
		if (href.startsWith("https://"))
			assert.match(
				content,
				/<svg[^>]*aria-hidden="true"[^>]*focusable="false"/,
			);
		assert.ok(!content.includes("lucide-arrow"));
	}
	const icons = [...footer.matchAll(/<svg\b[^>]*data-icon="[^"]+"[^>]*>/g)];
	assert.equal(
		icons.length,
		2,
		"Footer uses the shared component for both icons",
	);
	for (const [icon] of icons) {
		assert.ok(icon.includes('class="icon icon--inline"'));
		assert.ok(icon.includes('aria-hidden="true"'));
		assert.ok(icon.includes('focusable="false"'));
	}
	assert.equal(
		footer.includes(label),
		preview,
		"A preview footer identifies its build with a compact version and commit",
	);
	if (preview)
		assert.ok(
			footer.includes(`title="${locale === "de" ? "Vorschau" : "Preview"}"`),
			"Preview status stays available in the localized tooltip",
		);
	else assert.ok(!footer.includes("Vorschau") && !footer.includes("Preview"));
}

function checkLanguageToggle(html, locale, target) {
	const other = locale === "de" ? "en" : "de";
	const toggles = [
		...html.matchAll(
			/<a\b([^>]*class="language-toggle[^"]*"[^>]*)>(.*?)<\/a>/gs,
		),
	];
	assert.equal(toggles.length, 1, "One language toggle per page");
	const [, attributes, content] = toggles[0];
	assert.ok(
		attributes.includes(`href="${target}"`),
		"The toggle is a plain link to the same page in the other language",
	);
	assert.ok(attributes.includes(`hreflang="${other}"`));
	assert.ok(
		attributes.includes(`lang="${other}"`),
		"The other language's name is marked up in that language",
	);
	assert.equal(
		content
			.replace(/<svg\b.*?<\/svg>/s, "")
			.replace(/<!--.*?-->/gs, "")
			.trim(),
		other === "en" ? "English" : "Deutsch",
		"The toggle names the other language in its own words",
	);
	assert.match(
		content,
		/<svg[^>]*aria-hidden="true"/,
		"The language icon is decorative",
	);
	assert.ok(
		!/role="combobox"|<noscript/.test(html),
		"No dropdown and no separate no-JavaScript fallback remain",
	);
}

for (const [locale, heading, lead, submit] of [
	[
		"de",
		"Mittelmäßig war nie eine Option.",
		"Schreib mir, worum es geht.",
		"Anfrage senden",
	],
	[
		"en",
		"Mediocre was never an option.",
		"Tell me about your goals.",
		"Send enquiry",
	],
]) {
	const home = locale === "de" ? "/" : "/en/";
	const contactId = locale === "de" ? "kontakt" : "contact";
	const html = readFileSync(`dist${home}index.html`, "utf8");
	checkVersion(html, locale);
	assert.match(html, new RegExp(`<html[^>]*lang="${locale}"`));
	checkLanguageToggle(html, locale, locale === "de" ? "/en/" : "/");
	assert.ok(html.includes(heading), `${locale} has a translated heading`);
	const cta = locale === "de" ? "Erstes Gespräch anfragen" : "Let’s talk";
	const shortcut = html.match(
		/<a\b[^>]*class="[^"]*\bcontact-shortcut\b[^"]*"[^>]*>.*?<\/a>/s,
	)?.[0];
	assert.ok(
		shortcut?.includes(`aria-label="${cta}"`) &&
			/<svg[^>]*aria-hidden="true"/.test(shortcut),
		"The floating mobile button is an icon named like the navbar button",
	);
	assert.match(
		shortcut,
		/aria-hidden="true"[^>]*tabindex="-1"|tabindex="-1"[^>]*aria-hidden="true"/,
		"The floating mobile button waits while the hero button is in view",
	);
	const approvedCopy =
		locale === "de"
			? [
					"<title>dio motion. Persönliches Training in Berlin</title>",
					"Für alle, die Training ernst nehmen und Fortschritt erwarten.",
					"Fortschritt, der anhält und belastbar macht.",
					"Jede Einheit setzt dort an, wo die letzte aufgehört hat, damit du planbar vorankommst.",
					"Qualität, Rotation und Genuss: eine Ernährung, die zu deinem Alltag passt und die du durchhältst.",
					"Erholung gehört zum Training: In der Pause passt sich dein Körper an die Belastung an.",
					"Wir messen Hautfalten, testen die Muskelfunktion und prüfen deine Übungsausführung.",
					"Mein Anspruch wächst weiter.",
					"Meine Arbeit wird präziser, ruhiger und konsequenter.",
					"Wir beginnen bei der Funktion und gehen gezielt in die Tiefe.",
					"Training nach Bedarf, ohne feste Taktung.",
					"Für einen definierten Zeitraum, mit klarem Rahmen.",
					"Personal Training ist Maßarbeit.",
					"Bereit, wenn du es bist.",
					"Schreib mir, worum es geht. Ich melde mich.",
					"Persönliches Training in Berlin-Charlottenburg",
				]
			: [
					"<title>dio motion. Personal training in Berlin</title>",
					"For those who take training seriously and expect progress.",
					"Each session builds on the last, so your progress is planned.",
					"Quality, variety and enjoyment: nutrition that fits your life and that you can keep up.",
					"Rest is part of training: your body adapts to the load while you recover.",
					"We measure skinfolds, test muscle function and check how you perform each exercise.",
					"My work gets more precise, more considered and steadier.",
					"Progress that lasts and builds resilience.",
					"Initial assessment",
					"Open block",
					"Focused block",
					"Personal training is tailored to you.",
					"Ready when you are.",
					"Tell me about your goals. I’ll get back to you.",
					"Let’s talk",
					"Personal training in Berlin-Charlottenburg",
				];
	for (const text of approvedCopy)
		assert.ok(html.includes(text), `${locale}: approved copy: ${text}`);
	const hero = html.match(
		/<header\b[^>]*class="hero\b[^"]*"[^>]*>(.*?)<\/header>/s,
	)?.[1];
	assert.ok(
		hero?.includes(
			locale === "de"
				? "Persönliches Training in Berlin."
				: "Personal training in Berlin.",
		),
		"The hero keeps its own Berlin tagline and punctuation",
	);
	assert.ok(
		!hero.includes("Charlottenburg"),
		"The footer tagline does not replace the hero tagline",
	);
	assert.equal(
		hero
			.match(/<a\b[^>]*class="[^"]*\bhero__cta\b[^"]*"[^>]*>(.*?)<\/a>/s)?.[1]
			.trim(),
		cta,
		"The hero carries the request button",
	);
	const aboutId = locale === "de" ? "ueber-mich" : "about";
	const about = html.match(
		new RegExp(`<section\\b[^>]*id="${aboutId}"[^>]*>(.*?)<\\/section>`, "s"),
	)?.[1];
	const prefix = locale === "de" ? "Bewegung als" : "Movement as";
	const words =
		locale === "de"
			? ["Instinkt.", "Studium.", "Handwerk."]
			: ["instinct.", "study.", "craft."];
	assert.ok(
		about?.includes(`aria-label="${prefix} ${words.join(" ")}"`),
		"The complete About heading is available once to assistive technology",
	);
	assert.match(
		about,
		/<span[^>]*class="visual-heading[^"]*"[^>]*aria-hidden="true"/,
		"Animated words do not generate repeated screen-reader announcements",
	);
	const visualHeading = about.match(
		/<span[^>]*class="prefix[^"]*"[^>]*>(.*?)<\/span>/s,
	)?.[1];
	assert.equal(
		visualHeading,
		prefix,
		"The visual prefix is fixed and singular",
	);
	const renderedWords = [
		...about.matchAll(/<span[^>]*class="word\b[^"]*"[^>]*>(.*?)<\/span>/gs),
	].map(([, word]) => word);
	assert.deepEqual(
		renderedWords,
		words,
		"The three suffixes retain their intended order",
	);
	assert.doesNotMatch(
		about,
		/<button\b/,
		"Without JavaScript the About heading is static and has no pause button",
	);
	const approach = html.match(
		new RegExp(
			`<section\\b[^>]*id="${locale === "de" ? "ansatz" : "approach"}"[^>]*>.*?<h2[^>]*>(.*?)<\\/h2>`,
			"s",
		),
	)?.[1];
	assert.match(
		approach,
		/\.<span[^>]*class="beat"[^>]*aria-hidden="true"[^>]*><\/span>\s+\S/,
		"A hidden spacer and an ordinary space separate the two Approach sentences",
	);
	assert.ok(
		html.includes(`rel="canonical" href="https://diomotion.com${home}"`),
	);
	for (const language of ["de", "en"]) {
		const localizedHome = language === "de" ? "/" : "/en/";
		assert.ok(
			html.includes(
				`hreflang="${language}" href="https://diomotion.com${localizedHome}"`,
			),
		);
	}
	assert.ok(
		html.includes('hreflang="x-default" href="https://diomotion.com/"'),
	);
	assert.ok(
		/<astro-island[^>]*component-url="[^"]*ContactSection[^"]*"[^>]*client="load"/.test(
			html,
		),
		"Contact entry and form share one hydrated Svelte island",
	);
	const contactIsland = html.match(
		/<astro-island[^>]*component-url="[^"]*ContactSection[^"]*"[^>]*>/,
	)?.[0];
	assert.ok(
		contactIsland?.includes('data-astro-transition-persist="contact-form"'),
		"The complete contact section preserves its form state across navigation",
	);
	const contact = html.match(
		new RegExp(
			`<section\\b[^>]*id="${contactId}"[^>]*>(.*?)<\\/section>(?:\\s|<!--.*?-->)*<\\/astro-island>(?:\\s|<!--.*?-->)*<\\/main>`,
			"s",
		),
	)?.[1];
	assert.ok(contact, "Contact is the last homepage section");
	assert.ok(
		!/<div[^>]*class="contact__form[^"]*"[^>]*(?:\binert\b|aria-hidden="true")/.test(
			contact,
		),
		"Without JavaScript the form is visible and operable",
	);
	assert.ok(contact.includes(lead), "Contact introduction is translated");
	assert.equal(
		contact
			.match(/<p[^>]*class="lead[^"]*"[^>]*>(.*?)<\/p>/s)?.[1]
			.replace(/<!--.*?-->/gs, "")
			.trim(),
		locale === "de"
			? "Schreib mir, worum es geht. Ich melde mich."
			: "Tell me about your goals. I’ll get back to you.",
		"The contact introduction promises no response time",
	);
	assert.ok(
		!contact.includes('role="status"') &&
			!html.includes(locale === "de" ? "Angekommen." : "Received.") &&
			!html.includes(
				locale === "de" ? "Das hat nicht geklappt." : "Something went wrong.",
			),
		"No result message is rendered before the form was sent",
	);
	assert.ok(
		contact.indexOf('type="submit"') < contact.indexOf('href="mailto:'),
		"The direct email note follows the send button",
	);
	assert.ok(contact.includes(submit), "Form button is translated");
	for (const [field, id, label] of [
		["name", "name", "Name"],
		["email", "email", locale === "de" ? "E-Mail" : "Email"],
		["message", "nachricht", locale === "de" ? "Nachricht" : "Message"],
	]) {
		const input = contact.match(
			new RegExp(`<(?:input|textarea)\\b[^>]*name="${field}"[^>]*>`),
		)?.[0];
		assert.ok(input?.includes(`id="${id}"`));
		assert.ok(
			input.includes('placeholder=" "'),
			"Floating labels have a blank placeholder hook",
		);
		assert.ok(
			contact.indexOf(`for="${id}"`) < contact.indexOf(input),
			"Each label precedes its field",
		);
		const renderedLabel = contact.match(
			new RegExp(`<label\\b[^>]*for="${id}"[^>]*>(.*?)<\\/label>`, "s"),
		)?.[1];
		assert.ok(
			renderedLabel?.includes(label),
			`${field} keeps a real localised label`,
		);
	}
	assert.match(
		contact,
		/<textarea[^>]*name="message"[^>]*rows="1"/,
		"The message starts at one line",
	);
	assert.ok(
		contact.includes(
			locale === "de" ? "Oder direkt per Mail." : "Or email me directly.",
		),
	);
	assert.ok(
		contact.includes(
			`href="mailto:silvo@diomotion.com?subject=${encodeURIComponent(locale === "de" ? "Erstes Gespräch" : "Personal training enquiry")}"`,
		),
		"The direct email alternative retains the localised subject",
	);
	for (const field of ["name", "email", "message"]) {
		assert.ok(
			new RegExp(`<p[^>]*id="${field}-error"[^>]*aria-live="polite"`).test(
				contact,
			),
			"Each field keeps a live error slot before validation",
		);
	}
	const form = contact.match(/<form\b[^>]*>/)?.[0];
	assert.ok(
		form?.includes('method="post"'),
		"Form submits without exposing fields in URL queries",
	);
	const action = form.match(/action="([^"]*)"/)?.[1];
	if (action) {
		assert.match(
			action,
			/^https:\/\/form\.taxi\/s\/[A-Za-z0-9_-]+$/,
			"Configured form posts only to its Form.taxi endpoint",
		);
	} else {
		assert.match(
			contact,
			/<fieldset[^>]*disabled/,
			"Unconfigured no-JavaScript form cannot submit to the site",
		);
	}
	assert.match(contact, /<input[^>]*type="hidden"[^>]*name="_subject"/);
	assert.match(
		contact,
		new RegExp(`<input[^>]*name="_lang"[^>]*value="${locale}"`),
		"Provider fallback language follows the page",
	);
	assert.match(
		contact,
		/<div[^>]*hidden[^>]*aria-hidden="true"[^>]*>\s*<input[^>]*name="_gotcha"[^>]*tabindex="-1"[^>]*autocomplete="off"/,
		"Honeypot is hidden from users and excluded from keyboard navigation",
	);
	assert.ok(
		!/web3forms|hcaptcha|h-captcha|name="access_key"|name="from_name"/i.test(
			contact,
		),
		"Old provider fields, CAPTCHA and notices are removed",
	);
	assert.ok(
		/<input[^>]*name="email"[^>]*required/.test(contact),
		"Email is required",
	);
	assert.ok(
		/<textarea[^>]*name="message"[^>]*required/.test(contact),
		"Message is required",
	);
	assert.ok(
		!html.includes("Prepare email") && !html.includes("E-Mail vorbereiten"),
		"Email draft flow is removed",
	);
	assert.equal(
		(html.match(/<form\b/g) || []).length,
		1,
		"One contact form per homepage",
	);
	for (const name of ["name", "email", "message"]) {
		assert.ok(
			contact.includes(`name="${name}"`),
			`Contact form includes ${name}`,
		);
	}
	assert.equal(
		(html.match(new RegExp(`href="${home}#${contactId}"`, "g")) || []).length,
		4,
		"Header, mobile, hero and footer links target the form",
	);
	const footer = html.match(/<footer\b[^>]*>(.*?)<\/footer>/s)?.[1];
	for (const id of locale === "de"
		? ["potenzial", "ansatz", "leistungen", "ueber-mich", "kontakt"]
		: ["potential", "approach", "services", "about", "contact"]) {
		assert.ok(html.includes(`id="${id}"`), `${locale}: section ${id} exists`);
		assert.ok(
			footer?.includes(`href="${home}#${id}"`),
			`${locale}: footer links to ${id}`,
		);
	}
	for (const id of locale === "de"
		? ["ansatz", "leistungen", "ueber-mich"]
		: ["approach", "services", "about"]) {
		assert.ok(html.includes(`id="${id}"`), "Section ID is localized");
		assert.ok(
			html.includes(`href="${home}#${id}"`),
			"Footer targets the localized section",
		);
	}
	assert.ok(
		!/href="\/(?:kontakt\/?|de\/kontakt\/?|en\/contact\/?)"/.test(html),
		"No old internal contact links",
	);
	for (const [, href] of html
		.replace(/<a\b[^>]*class="language-toggle[^"]*"[^>]*>/, "")
		.matchAll(/href="(\/(?!\/)[^"#?]*)/g)) {
		const target = href.replace(/\/$/, "");
		if (/\.[a-z0-9]+$/.test(target)) continue;
		assert.ok(
			locale === "en"
				? target.startsWith("/en")
				: !target.startsWith("/en") && !target.startsWith("/de"),
			`${locale}: ${href} stays in the same language`,
		);
		assert.ok(readFileSync(`dist${target}/index.html`, "utf8").length);
	}
}
for (const [de, en, deHeading, enHeading] of [
	["/impressum/", "/en/legal-notice/", "Impressum", "Legal notice"],
	[
		"/datenschutz/",
		"/en/privacy-policy/",
		"Datenschutzerklärung",
		"Privacy policy",
	],
]) {
	for (const [locale, path, heading, alternate] of [
		["de", de, deHeading, en],
		["en", en, enHeading, de],
	]) {
		const html = readFileSync(`dist${path}index.html`, "utf8");
		checkVersion(html, locale);
		const home = readFileSync(
			`dist${locale === "de" ? "/" : "/en/"}index.html`,
			"utf8",
		);
		assert.match(html, new RegExp(`<html[^>]*lang="${locale}"`));
		assert.match(html, new RegExp(`<h1[^>]*>${heading}</h1>`));
		assert.ok(html.includes(`<title>${heading} · dio motion.</title>`));
		assert.ok(
			html.includes(`rel="canonical" href="https://diomotion.com${path}"`),
		);
		assert.ok(html.includes(`hreflang="de" href="https://diomotion.com${de}"`));
		assert.ok(html.includes(`hreflang="en" href="https://diomotion.com${en}"`));
		checkLanguageToggle(html, locale, alternate);
		for (const page of [html, home]) {
			assert.ok(
				page
					.match(/<footer\b[^>]*>(.*?)<\/footer>/s)?.[1]
					.includes(`href="${path}"`),
				"Footer links to the localized legal page",
			);
		}
		assert.match(
			html,
			/<nav\b[^>]*class="[^"]*\bis-scrolled\b[^"]*"/,
			"Legal navigation renders with the light surface before hydration",
		);
		assert.ok(
			!html.includes("<form"),
			"Empty legal pages contain no contact form",
		);
		assert.ok(
			!html
				.match(/<nav\b[^>]*>(.*?)<\/nav>/s)?.[1]
				.includes(`#${locale === "de" ? "kontakt" : "contact"}`),
			"Legal page headers omit the enquiry button",
		);
	}
}
assert.match(readFileSync("dist/de/index.html", "utf8"), /url=\//);
for (const [path, target] of [
	["kontakt", "/#kontakt"],
	["de/kontakt", "/#kontakt"],
	["en/contact", "/en/#contact"],
]) {
	assert.ok(
		readFileSync(`dist/${path}/index.html`, "utf8").includes(`url=${target}`),
		`${path} redirects to the contact section`,
	);
}
const builtStyles = readdirSync("dist", { recursive: true })
	.filter((file) => /\.(css|html)$/.test(file))
	.map((file) => [file, readFileSync(`dist/${file}`, "utf8")]);
for (const [file, text] of builtStyles)
	assert.ok(
		!/font-style:\s*(italic|oblique)/.test(text),
		`${file}: Manrope has no italic, so no style may request a slant`,
	);
const allStyles = builtStyles.map(([, text]) => text).join("\n");
for (const [token, value] of [
	["putz", "#e4dcd3"],
	["smoke", "#3e322a"],
	["platte-hell", "#ede7e0"],
])
	assert.match(
		allStyles,
		new RegExp(`--${token}:\\s*${value}`, "i"),
		`The palette defines --${token} as ${value}`,
	);
for (const gone of [
	"scroll-snap",
	"--akzent",
	"/textures/",
	"--ivory",
	"--asche",
	"--leinen",
	"--sandstein",
	"--terrakotta",
	"--bone",
])
	assert.ok(!allStyles.includes(gone), `${gone} is no longer in the styles`);
assert.ok(
	builtStyles.some(([, text]) =>
		/(^|[\s},])em\s*\{[^}]*font-style:\s*normal/.test(text),
	),
	"Emphasis overrides the browser's default slant",
);
for (const file of readdirSync("dist", { recursive: true }))
	if (/\.(js|html)$/.test(file))
		assert.ok(
			!readFileSync(`dist/${file}`, "utf8").includes("localStorage.setItem"),
			`${file}: nothing is written to browser storage`,
		);
console.log(
	"Localized homepages, legal pages, contact forms, anchor links, metadata and redirects passed",
);
