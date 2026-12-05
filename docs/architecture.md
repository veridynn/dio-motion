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
point to the intended live domain. Legal routes currently contain headings only.

## State across navigation

The navigation and complete contact section are named `transition:persist` islands. Locale
props change without remounting them. Preserve the entered form text, translated anchor,
query string, scroll position, and language-trigger focus when switching languages.

[ContactSection.svelte](../src/components/ContactSection.svelte) owns the
`contact-form` persistence boundary, including its introduction and child form.
Keep the localised section ID reactive and do not add a second persisted island
inside it. The entry runs once and must not reset on a language change; a result
message stays as well. The language switch restores scroll again after the
persisted translated content has settled, before returning focus to the language
toggle.

Keep the language toggle inside the persisted navigation island so page swaps
retain its markup. See
[LanguageSwitch.svelte](../src/components/LanguageSwitch.svelte) and
[Navigation.svelte](../src/components/Navigation.svelte).

[PageMotion.svelte](../src/components/PageMotion.svelte) is not persisted: it
mounts on every page and finds that page's reveals. Page and language changes
animate as view transitions; the swap replaces the attributes of `<html>`, so the
language switch sets its `data-language-switch` marker again in
`astro:after-swap`. See [motion](design.md#motion).
