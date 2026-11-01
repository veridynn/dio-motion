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
		homeTitle: "dio motion. — Persönliches Training in Berlin",
		homeDescription:
			"Persönliches Training in Berlin mit Silvo Miguel. Training, Ernährung und Ruhe mit Fokus und Struktur.",
		cta: "Erstes Gespräch anfragen",
		tagline: "Persönliches Training in Berlin",
		footerTagline: "Persönliches Training in Berlin-Charlottenburg",
		skip: "Zum Inhalt",
		navigation: "Hauptnavigation",
		back: "Zurück",
		language: "Sprachauswahl",
		languageSelected: "Deutsch ausgewählt",
		potential: "Potenzial",
		approach: "Ansatz",
		services: "Leistungen",
		about: "Über mich",
		contact: "Kontakt",
		legal: "Impressum",
		privacy: "Datenschutzerklärung",
		preview: "Vorschau",
		hero: "Mittelmäßig war nie eine Option.",
		bridge: "Für alle, die Training ernst nehmen – und Fortschritt erwarten.",
		bridgeLead: "Fortschritt, der anhält und belastbar macht.",
		approachHeading: [
			"Das ",
			"Was",
			" ist austauschbar. Das ",
			"Wie",
			" ist Handwerk.",
		],
		pillars: [
			[
				"Training",
				"Jede Einheit setzt dort an, wo die letzte aufgehört hat. Fortschritt ist keine Zufallsvariable.",
			],
			[
				"Ernährung",
				"Qualität, Rotation, Genuss. Ernährung, die zu dir passt – und umgekehrt.",
			],
			[
				"Ruhe",
				"Erholung ist kein Luxus, sondern die Voraussetzung. Der Raum, in dem Veränderung entsteht.",
			],
		],
		assessment: "Standortbestimmung",
		assessmentLead:
			"Hautfaltenmessung. Muskelfunktionstests. Übungsausführung. Wir beginnen bei der Funktion und gehen gezielt in die Tiefe. Du gehst mit Klarheit und einem Plan.",
		tiers: [
			["Flexibles Kontingent", "Training nach Bedarf, ohne feste Taktung."],
			[
				"Fokussierter Block",
				"Für einen definierten Zeitraum, mit klarem Rahmen.",
			],
		],
		aboutHeading: "Bewegung als",
		aboutWords: ["Instinkt.", "Studium.", "Handwerk."],
		pauseMotion: "Animation anhalten",
		resumeMotion: "Animation fortsetzen",
		aboutLead: [
			"Was sich vertieft, ist der Anspruch.",
			"Präziser. Ruhiger. Konsequenter.",
		],
		aboutBody: "Personal Training ist Maßarbeit.",
		ready: "Bereit, wenn du es bist.",
		contactLead:
			"Schreib mir, worum es geht. Ich melde mich innerhalb eines Tages.",
		name: "Name",
		email: "E-Mail",
		message: "Nachricht",
		messagePlaceholder:
			"Was möchtest du erreichen, und wie trainierst du aktuell?",
		sendMessage: "Anfrage senden",
		sending: "Wird gesendet …",
		formPreview:
			"Danke! Das ist ein Test – deine Anfrage wurde noch nicht versendet.",
		optional: "(optional)",
		formSuccess: "Angekommen.",
		formError:
			"Das hat nicht geklappt. Deine Eingaben bleiben erhalten. Bitte versuche es erneut.",
		captchaError:
			"Die Sicherheitsprüfung konnte nicht abgeschlossen werden. Bitte versuche es erneut.",
		captchaNotice: "Geschützt durch hCaptcha. Es gelten die",
		captchaAnd: " und die ",
		captchaTerms: "Nutzungsbedingungen",
		emailError: "Bitte gib eine gültige E-Mail-Adresse ein",
		messageError: "Bitte schreibe eine Nachricht",
		emailSubject: "Erstes Gespräch",
	},
	en: {
		homeTitle: "dio motion. — Personal training in Berlin",
		homeDescription:
			"Personal training in Berlin with Silvo Miguel. Training, nutrition and rest with focus and structure.",
		cta: "Arrange a first conversation",
		tagline: "Personal training in Berlin",
		footerTagline: "Personal training in Berlin-Charlottenburg",
		skip: "Skip to content",
		navigation: "Main navigation",
		back: "Back",
		language: "Language selection",
		languageSelected: "English selected",
		potential: "Potential",
		approach: "Approach",
		services: "Services",
		about: "About me",
		contact: "Contact",
		legal: "Legal notice",
		privacy: "Privacy policy",
		preview: "Preview",
		hero: "Mediocre was never an option.",
		bridge: "For those who take training seriously – and expect progress.",
		bridgeLead: "Progress that lasts and builds resilience.",
		approachHeading: [
			"The ",
			"what",
			" is interchangeable. The ",
			"how",
			" is a craft.",
		],
		pillars: [
			["Training", "Each session builds on the last. Progress is no accident."],
			[
				"Nutrition",
				"Quality, variety, enjoyment. Nutrition that suits you – and that you enjoy living with.",
			],
			[
				"Rest",
				"Rest is not a luxury. It is the foundation – the space in which change happens.",
			],
		],
		assessment: "Initial Assessment",
		assessmentLead:
			"Skinfold measurement. Muscle testing. Movement execution. We begin with function and look more closely where needed. You leave with clarity and a plan.",
		tiers: [
			["Open Block", "Training when you need it, without a fixed schedule."],
			["Focused Block", "For a defined period, with a clear scope."],
		],
		aboutHeading: "Movement as",
		aboutWords: ["instinct.", "study.", "craft."],
		pauseMotion: "Pause animation",
		resumeMotion: "Resume animation",
		aboutLead: [
			"The standard keeps rising.",
			"More precise. More considered. Steadier.",
		],
		aboutBody: "Personal training is tailored to you.",
		ready: "Ready when you are.",
		contactLead:
			"Tell me what you have in mind. I will get back to you within a day.",
		name: "Name",
		email: "Email",
		message: "Message",
		messagePlaceholder:
			"What would you like to achieve, and how do you train currently?",
		sendMessage: "Send enquiry",
		sending: "Sending …",
		formPreview:
			"Thank you! This is a test — your enquiry has not been sent yet.",
		optional: "(optional)",
		formSuccess: "Received.",
		formError:
			"That did not work. Your entries are preserved. Please try again.",
		captchaError:
			"The security check could not be completed. Please try again.",
		captchaNotice: "Protected by hCaptcha. See its",
		captchaAnd: " and ",
		captchaTerms: "Terms of Service",
		emailError: "Please enter a valid email address",
		messageError: "Please write a message",
		emailSubject: "First conversation",
	},
};
