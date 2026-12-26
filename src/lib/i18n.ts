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
		homeTitle: "dio motion.\u2002Persönliches Training in Berlin",
		homeDescription:
			"Persönliches Training in Berlin mit Silvo Miguel. Training, Ernährung und Ruhe mit Fokus und Struktur.",
		cta: "Erstes Gespräch anfragen",
		tagline: "Silvo Miguel · Persönliches Training in Berlin",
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
		bridge: "Für alle, die Training ernst nehmen\nund Fortschritt erwarten.",
		bridgeLead: "Fortschritt, der anhält und belastbar macht.",
		photoAlt: "Silvo Miguel sitzt auf einer breiten Treppe.",
		approachHeading: [
			["Das ", "Was", " ist austauschbar."],
			["Das ", "Wie", " ist Handwerk."],
		],
		pillars: [
			[
				"Training",
				"Jede Einheit setzt dort an, wo die letzte aufgehört hat. Fortschritt ist keine Zufallsvariable.",
			],
			[
				"Ernährung",
				"Qualität, Rotation und Genuss. Eine Ernährung, die zu dir und deinem Alltag passt. Dazu deine Basis an Nahrungsergänzung.",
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
			[
				"Eigenständiges Training",
				"Du trainierst, wo du bist. Ich begleite dich mit Trainingsplan und Video-Feedback. Auf Wunsch mit Checkups.",
			],
		],
		servicesPlace: "Vor Ort in Berlin-Charlottenburg oder per Video.",
		portraitAlt: "Silvo Miguel steht vor einer hellen Wand.",
		aboutHeading: "Bewegung als",
		aboutWords: ["Instinkt.", "Studium.", "Handwerk."],
		aboutPause: "Animation anhalten",
		aboutResume: "Animation fortsetzen",
		aboutLead: [
			"Was sich vertieft, ist der Anspruch.",
			"Präziser. Ruhiger. Konsequenter.",
		],
		aboutBody: "Personal Training ist Maßarbeit.",
		ready: "Bereit, wenn du es bist.",
		contactLead:
			"Schreib mir, worum es geht. Deine Ziele, Beschwerden, bisherigen Erfahrungen. Ich melde mich.",
		emailSubject: "Erstes Gespräch",
	},
	en: {
		homeTitle: "dio motion.\u2002Personal training in Berlin",
		homeDescription:
			"Personal training in Berlin with Silvo Miguel. Training, nutrition and rest with focus and structure.",
		cta: "Let’s talk",
		tagline: "Silvo Miguel · Personal training in Berlin",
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
		bridge: "For those who take training seriously\nand expect progress.",
		bridgeLead: "Progress that lasts and builds resilience.",
		photoAlt: "Silvo Miguel sitting on a wide flight of steps.",
		approachHeading: [
			["The ", "what", " is interchangeable."],
			["The ", "how", " is craft."],
		],
		pillars: [
			["Training", "Each session builds on the last. Progress is no accident."],
			[
				"Nutrition",
				"Quality, variety and enjoyment. Nutrition that fits you and your everyday life. Plus your basic supplements.",
			],
			["Rest", "Rest is the foundation: the space where change happens."],
		],
		assessment: "Initial assessment",
		assessmentLead:
			"Skinfold measurement. Muscle testing. Movement execution. We begin with function and look more closely where needed. You leave with clarity and a plan.",
		tiers: [
			["Open block", "Training when you need it, without a fixed schedule."],
			["Focused block", "For a set period, with a clear structure."],
			[
				"Independent Training",
				"You train where you are. I support you with a training plan and video feedback. With checkups on request.",
			],
		],
		servicesPlace: "In person in Berlin-Charlottenburg or by video.",
		portraitAlt: "Silvo Miguel standing in front of a pale wall.",
		aboutHeading: "Movement as",
		aboutWords: ["instinct.", "study.", "craft."],
		aboutPause: "Pause animation",
		aboutResume: "Resume animation",
		aboutLead: [
			"The standard keeps rising.",
			"More precise. More considered. Steadier.",
		],
		aboutBody: "Personal training is tailored to you.",
		ready: "Ready when you are.",
		contactLead:
			"Tell me what it’s about. Your goals, health concerns, past experience. I’ll be in touch.",
		emailSubject: "Personal training enquiry",
	},
};
