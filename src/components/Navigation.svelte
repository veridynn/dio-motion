<script lang="ts">
	import { onMount } from "svelte";
	import { copy, type Locale, type Page, routes } from "../lib/i18n";
	import LanguageSwitch from "./LanguageSwitch.svelte";

	let { locale, page }: { locale: Locale; page: Page } = $props();
	const t = $derived(copy[locale]);
	let scrolled = $state(false);

	onMount(() => {
		let observer: IntersectionObserver | undefined;
		// The navbar is dark while the hero is behind or below it.
		function observeHero() {
			observer?.disconnect();
			const hero = document.querySelector(".hero");
			scrolled = !hero;
			if (!hero) return;
			const headerHeight = document.querySelector(".nav")?.clientHeight ?? 92;
			observer = new IntersectionObserver(
				([entry]) => {
					scrolled = !entry.isIntersecting;
				},
				{ rootMargin: `-${headerHeight}px 0px 0px 0px` },
			);
			observer.observe(hero);
		}
		observeHero();
		document.addEventListener("astro:page-load", observeHero);
		return () => {
			observer?.disconnect();
			document.removeEventListener("astro:page-load", observeHero);
		};
	});
</script>

<nav
	class="nav"
	class:is-scrolled={page !== "home" || scrolled}
	aria-label={t.navigation}
>
	<a class="wordmark" href={routes.home[locale]}>dio motion.</a>
	<div class="nav__actions">
		{#if page === "home"}
			<a class="btn btn--sm btn--light" href={routes.contact[locale]}
				>{t.cta}</a
			>
		{/if}
		<LanguageSwitch {locale} {page} />
	</div>
</nav>

<style>
	.nav {
		position: fixed;
		inset: 0 0 auto 0;
		z-index: 50;
		/* Stands still while the page behind it changes. */
		view-transition-name: navigation;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-md);
		block-size: var(--header-height);
		padding: 0 var(--gutter);
		color: var(--putz);
		background-color: var(--smoke);
		border-bottom: 1px solid transparent;
		transition:
			color var(--motion-duration-slow) var(--motion-ease),
			background-color var(--motion-duration-slow) var(--motion-ease),
			border-color var(--motion-duration-slow) var(--motion-ease);
	}
	.nav.is-scrolled {
		color: var(--ink);
		background-color: rgba(var(--putz-rgb), 0.92);
		backdrop-filter: blur(10px);
		border-bottom-color: var(--linie);
	}
	/* Ink would be invisible on the dark hero. */
	.nav:not(.is-scrolled) :global(:focus-visible) {
		outline-color: var(--putz);
	}
	.nav.is-scrolled :global(.btn--light) {
		color: var(--ink);
		background-color: color-mix(in srgb, var(--ink) 8%, transparent);
	}
	@media (hover: hover) {
		.nav.is-scrolled :global(.btn--light:hover) {
			background-color: var(--ink);
			color: var(--putz);
		}
	}
	@media (prefers-contrast: more) {
		.nav.is-scrolled {
			background-color: var(--putz);
			border-bottom-color: var(--ink);
		}
	}
	.wordmark {
		display: inline-flex;
		align-items: center;
		min-block-size: var(--control-height-sm);
		font-size: var(--fs-wordmark);
		font-weight: 500;
		letter-spacing: 0.01em;
		color: inherit;
		text-decoration: none;
	}
	.nav__actions {
		display: flex;
		align-items: center;
		gap: var(--space-lg);
	}
	/* Below this width the request button is in the hero and floats later. */
	.nav .btn {
		display: none;
	}
	@media (min-width: 861px) {
		.nav .btn {
			display: inline-flex;
		}
	}
</style>
