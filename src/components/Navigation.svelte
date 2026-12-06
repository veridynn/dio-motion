<script lang="ts">
	import { onMount } from "svelte";
	import { copy, type Locale, type Page, routes } from "../lib/i18n";
	import LanguageSwitch from "./LanguageSwitch.svelte";

	let { locale, page }: { locale: Locale; page: Page } = $props();
	const t = $derived(copy[locale]);
	let scrolled = $state(false);
	let sentinel: HTMLElement;

	onMount(() => {
		const observer = new IntersectionObserver(([entry]) => {
			scrolled = !entry.isIntersecting;
		});
		observer.observe(sentinel);
		return () => observer.disconnect();
	});
</script>

<!-- Marks the top of the page: the navbar gets its ground once this has left. -->
<span class="top-sentinel" bind:this={sentinel} aria-hidden="true"></span>
<nav class="nav" class:is-scrolled={scrolled} aria-label={t.navigation}>
	<a class="wordmark" href={routes.home[locale]}>dio motion.</a>
	<div class="nav__actions">
		{#if page === "home"}
			<a class="btn btn--sm" href={routes.contact[locale]}>{t.cta}</a>
		{/if}
		<LanguageSwitch {locale} {page} />
	</div>
</nav>

<style>
	.top-sentinel {
		position: absolute;
		top: 0;
		left: 0;
		width: 1px;
		height: 1px;
	}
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
		border-bottom: 1px solid transparent;
		transition:
			background-color var(--motion-duration-slow) var(--motion-ease),
			border-color var(--motion-duration-slow) var(--motion-ease);
	}
	/* Opaque, without a blur: a blurred backdrop stutters while scrolling. */
	.nav.is-scrolled {
		background-color: var(--putz);
		border-bottom-color: var(--linie);
	}
	@media (prefers-contrast: more) {
		.nav.is-scrolled {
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
		color: var(--ink);
		text-decoration: none;
		transition: transform var(--motion-duration-link) ease-out;
	}
	@media (hover: hover) {
		.wordmark:hover {
			transform: scale(1.03);
		}
	}
	.nav__actions {
		display: flex;
		align-items: center;
		gap: var(--space-lg);
	}
	/* Below this width the request button floats at the bottom instead. */
	.nav .btn {
		display: none;
	}
	@media (min-width: 861px) {
		.nav .btn {
			display: inline-flex;
		}
	}
</style>
