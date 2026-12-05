// @ts-check

import svelte from "@astrojs/svelte";
import { defineConfig } from "astro/config";

export default defineConfig({
	integrations: [svelte()],
	devToolbar: { enabled: true },
	// Keep Astro's dev toolbar and router out of Vite's stale dependency chunks.
	vite: { optimizeDeps: { exclude: ["astro"] } },
	site: "https://diomotion.com",
	i18n: {
		locales: ["de", "en"],
		defaultLocale: "de",
		routing: { prefixDefaultLocale: false },
	},
	redirects: {
		"/de": "/",
		"/kontakt": "/#kontakt",
		"/de/kontakt": "/#kontakt",
		"/en/contact": "/en/#contact",
		"/en/legal-notice": "/impressum/",
		"/en/privacy-policy": "/datenschutz/",
	},
});
