export type Locale = "de" | "en";
export type Page = "home" | "legal" | "privacy";

export const sectionIds = {
	potential: { de: "potenzial", en: "potential" },
	approach: { de: "ansatz", en: "approach" },
	services: { de: "leistungen", en: "services" },
	about: { de: "ueber-mich", en: "about" },
	contact: { de: "kontakt", en: "contact" },
} as const;

export function localizeHash(hash: string, locale: Locale) {
	const section = Object.values(sectionIds).find((ids) =>
		Object.values(ids).some((id) => `#${id}` === hash),
	);
	return section ? `#${section[locale]}` : hash;
}

export const routes = {
	home: { de: "/", en: "/en/" },
	contact: { de: "/#kontakt", en: "/en/#contact" },
	legal: { de: "/impressum/", en: "/en/legal-notice/" },
	privacy: { de: "/datenschutz/", en: "/en/privacy-policy/" },
} as const;

export const copy = {
	de: {
		homeTitle: "dio motion. Persönliches Training in Berlin",
		homeDescription:
			"Persönliches Training in Berlin mit Silvo Miguel. Training, Ernährung und Ruhe mit Fokus und Struktur.",
		cta: "Erstes Gespräch anfragen",
		tagline: "Persönliches Training in Berlin",
		footerTagline: "Persönliches Training in Berlin-Charlottenburg",
		skip: "Zum Inhalt",
		navigation: "Hauptnavigation",
		back: "Zurück",
		potential: "Potenzial",
		approach: "Ansatz",
		services: "Leistungen",
		about: "Über mich",
		contact: "Kontakt",
		legal: "Impressum",
		privacy: "Datenschutzerklärung",
		preview: "Vorschau",
		hero: "Mittelmäßig war nie eine Option.",
		bridge: "Für alle, die Training ernst nehmen und Fortschritt erwarten.",
		bridgeLead: "Fortschritt, der anhält und belastbar macht.",
		approachHeading: [
			["Das ", "Was", " ist austauschbar."],
			["Das ", "Wie", " ist Handwerk."],
		],
		pillars: [
			[
				"Training",
				"Jede Einheit setzt dort an, wo die letzte aufgehört hat, damit du planbar vorankommst.",
			],
			[
				"Ernährung",
				"Qualität, Rotation und Genuss: eine Ernährung, die zu deinem Alltag passt und die du durchhältst.",
			],
			[
				"Ruhe",
				"Erholung gehört zum Training: In der Pause passt sich dein Körper an die Belastung an.",
			],
		],
		assessment: "Standortbestimmung",
		assessmentLead:
			"Wir messen Hautfalten, testen die Muskelfunktion und prüfen deine Übungsausführung. Wir beginnen bei der Funktion und gehen gezielt in die Tiefe. Du gehst mit Klarheit und einem Plan.",
		tiers: [
			["Flexibles Kontingent", "Training nach Bedarf, ohne feste Taktung."],
			[
				"Fokussierter Block",
				"Für einen definierten Zeitraum, mit klarem Rahmen.",
			],
		],
		aboutHeading: "Bewegung als",
		aboutWords: ["Instinkt.", "Studium.", "Handwerk."],
		aboutPause: "Animation anhalten",
		aboutResume: "Animation fortsetzen",
		aboutLead: [
			"Mein Anspruch wächst weiter.",
			"Meine Arbeit wird präziser, ruhiger und konsequenter.",
		],
		aboutBody: "Personal Training ist Maßarbeit.",
		ready: "Bereit, wenn du es bist.",
		contactLead: "Schreib mir, worum es geht. Ich melde mich.",
		name: "Name",
		email: "E-Mail",
		message: "Nachricht",
		sendMessage: "Anfrage senden",
		optional: "(optional)",
		formSuccess: "Angekommen.",
		directEmail: "Oder direkt per Mail.",
		formError: "Das hat nicht geklappt.",
		// Text, email address, text, retry control, text.
		formErrorLead: [
			"Schreib mir gerne direkt an ",
			" oder ",
			"versuch es noch einmal",
			".",
		],
		emailError: "Bitte gib eine gültige E-Mail-Adresse ein",
		messageError: "Bitte schreibe eine Nachricht",
		emailSubject: "Erstes Gespräch",
	},
	en: {
		homeTitle: "dio motion. Personal training in Berlin",
		homeDescription:
			"Personal training in Berlin with Silvo Miguel. Training, nutrition and rest with focus and structure.",
		cta: "Let’s talk",
		tagline: "Personal training in Berlin",
		footerTagline: "Personal training in Berlin-Charlottenburg",
		skip: "Skip to content",
		navigation: "Main navigation",
		back: "Back",
		potential: "Potential",
		approach: "Approach",
		services: "Services",
		about: "About me",
		contact: "Contact",
		legal: "Legal notice",
		privacy: "Privacy policy",
		preview: "Preview",
		hero: "Mediocre was never an option.",
		bridge: "For those who take training seriously and expect progress.",
		bridgeLead: "Progress that lasts and builds resilience.",
		approachHeading: [
			["The ", "what", " is interchangeable."],
			["The ", "how", " is craft."],
		],
		pillars: [
			[
				"Training",
				"Each session builds on the last, so your progress is planned.",
			],
			[
				"Nutrition",
				"Quality, variety and enjoyment: nutrition that fits your life and that you can keep up.",
			],
			[
				"Rest",
				"Rest is part of training: your body adapts to the load while you recover.",
			],
		],
		assessment: "Initial assessment",
		assessmentLead:
			"We measure skinfolds, test muscle function and check how you perform each exercise. We begin with function and look more closely where needed. You leave with clarity and a plan.",
		tiers: [
			["Open block", "Training when you need it, without a fixed schedule."],
			["Focused block", "For a set period, with a clear structure."],
		],
		aboutHeading: "Movement as",
		aboutWords: ["instinct.", "study.", "craft."],
		aboutPause: "Pause animation",
		aboutResume: "Resume animation",
		aboutLead: [
			"The standard keeps rising.",
			"My work gets more precise, more considered and steadier.",
		],
		aboutBody: "Personal training is tailored to you.",
		ready: "Ready when you are.",
		contactLead: "Tell me about your goals. I’ll get back to you.",
		name: "Name",
		email: "Email",
		message: "Message",
		sendMessage: "Send enquiry",
		optional: "(optional)",
		formSuccess: "Received.",
		directEmail: "Or email me directly.",
		formError: "Something went wrong.",
		formErrorLead: ["Email me directly at ", " or ", "try again", "."],
		emailError: "Please enter a valid email address",
		messageError: "Please add a message",
		emailSubject: "Personal training enquiry",
	},
};
