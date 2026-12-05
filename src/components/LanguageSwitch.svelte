<script lang="ts">
	import { navigate } from "astro:transitions/client";
	import languagesIcon from "../assets/icons/languages.svg?raw";
	import { type Locale, localizeHash, type Page, routes } from "../lib/i18n";

	let { locale, page }: { locale: Locale; page: Page } = $props();
	const names = { de: "Deutsch", en: "English" };
	const other = $derived<Locale>(locale === "de" ? "en" : "de");

	async function switchLanguage(
		event: MouseEvent & { currentTarget: HTMLAnchorElement },
	) {
		if (
			event.button !== 0 ||
			event.metaKey ||
			event.ctrlKey ||
			event.shiftKey ||
			event.altKey
		)
			return;
		event.preventDefault();
		const toggle = event.currentTarget;
		const { scrollX: left, scrollY: top } = window;
		const restoreScroll = () =>
			window.scrollTo({ left, top, behavior: "instant" });
		const settle = () => {
			restoreScroll();
			// A language change is not an arrival: the hero stays where it lies.
			document.querySelector(".hero-wrap")?.classList.add("is-settled");
		};
		document.addEventListener("astro:after-swap", settle, { once: true });
		try {
			await navigate(
				routes[page][other] +
					location.search +
					localizeHash(location.hash, other),
			);
			// Persisted translated content can settle after the page swap.
			await new Promise<void>((resolve) => {
				requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
			});
			restoreScroll();
			toggle.focus({ preventScroll: true });
		} finally {
			document.removeEventListener("astro:after-swap", settle);
		}
	}
</script>

<!-- One link to the other language, named in that language: it also works
     without JavaScript. -->
<a
	class="language-toggle"
	href={routes[page][other]}
	hreflang={other}
	lang={other}
	onclick={switchLanguage}
>
	{@html languagesIcon}
	{names[other]}
</a>

<style>
	.language-toggle {
		display: inline-flex;
		align-items: center;
		gap: 0.5em;
		min-block-size: var(--control-height-sm);
		font-weight: 600;
		font-size: var(--fs-label);
		line-height: 1;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		text-decoration: none;
		color: var(--graphit);
		transition:
			color var(--motion-duration-link) var(--motion-ease),
			transform var(--motion-duration-link) ease-out;
	}
	.language-toggle :global(svg) {
		inline-size: 1.25rem;
		block-size: 1.25rem;
		flex-shrink: 0;
		stroke-width: 1.5;
	}
	@media (hover: hover) {
		.language-toggle:hover {
			color: var(--akzent);
			transform: scale(1.03);
		}
	}
</style>
