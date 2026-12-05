# Architecture

## Routes and locales

Public content is rendered in Astro; Svelte provides the interactive islands.
[HomePage.astro](../src/components/pages/HomePage.astro) is shared by both locales.
[i18n.ts](../src/lib/i18n.ts) owns copy, URL mappings, and translated section IDs;
[route files](../src/pages/) still determine which pages Astro emits.

Contact stays on the homepage. Preserve the legacy redirects in
[astro.config.mjs](../astro.config.mjs) when changing its anchors or routes.
[SiteLayout.astro](../src/layouts/SiteLayout.astro) derives canonical and alternate
URLs from the route table and `Astro.site`, including in preview builds: previews
point to the intended live domain. Pages whose German and English routes match
have no English version yet: they omit language alternates, and the language switch
leads to the other homepage. The legal pages are German only until the product
owner supplies English texts; the privacy policy still contains its heading only.

## State across navigation

The navigation and complete contact section are named `transition:persist` islands. Locale
props change without remounting them. Preserve the form draft, translated anchor,
query string, scroll position, and language-trigger focus when switching languages.

[ContactSection.svelte](../src/components/ContactSection.svelte) owns the
`contact-form` persistence boundary, including its introduction and child form.
Keep the localised section ID reactive and do not add a second persisted island
inside it. The entrance reveals once and must not reset on a language change.
The language switch restores scroll again after the persisted translated content
has settled, before returning focus to the language trigger.

Keep language selection content inside the persisted navigation island so page
swaps retain its markup. Refresh navigation observers on `astro:page-load`,
because persisted islands do not remount. See
[LanguageSwitch.svelte](../src/components/LanguageSwitch.svelte) and
[Navigation.svelte](../src/components/Navigation.svelte).
