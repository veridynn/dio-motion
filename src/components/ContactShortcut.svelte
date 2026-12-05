<script lang="ts">
	import { onMount } from "svelte";
	import { copy, type Locale, routes } from "../lib/i18n";

	let { locale }: { locale: Locale } = $props();
	const t = $derived(copy[locale]);
	let opacity = $state(1);
	let focused = $state(false);
	const visibleOpacity = $derived(focused ? 1 : opacity);
	let contact: HTMLElement | null = null;
	let frame = 0;

	function updateOpacity() {
		frame = 0;
		// Fade over the last 240px before contact enters the viewport.
		opacity = contact
			? Math.max(
					0,
					Math.min(
						1,
						(contact.getBoundingClientRect().top - window.innerHeight) / 240,
					),
				)
			: 1;
	}

	function queueUpdate() {
		if (!frame) frame = requestAnimationFrame(updateOpacity);
	}

	onMount(() => {
		contact = document.querySelector<HTMLElement>(".contact");
		updateOpacity();
		const observer = new ResizeObserver(queueUpdate);
		observer.observe(document.body);
		return () => {
			observer.disconnect();
			cancelAnimationFrame(frame);
		};
	});
</script>

<svelte:window onscroll={queueUpdate} onresize={queueUpdate} />

<a
	class="btn btn--sm contact-shortcut"
	class:is-hidden={visibleOpacity === 0}
	style:--shortcut-opacity={visibleOpacity}
	href={routes.contact[locale]}
	aria-hidden={visibleOpacity === 0 ? true : undefined}
	tabindex={visibleOpacity === 0 ? -1 : 0}
	data-astro-reload
	onfocus={() => {
		focused = true;
	}}
	onblur={() => {
		focused = false;
	}}
>
	{t.cta}
</a>

<style>
	/* The navbar's request button on small screens: it floats bottom centre
	   and says what happens. Ink instead of oxblood, so it stays quiet over text. */
	.contact-shortcut {
		position: fixed;
		z-index: 60;
		left: 50%;
		bottom: calc(1.5rem + env(safe-area-inset-bottom));
		/* Centred with translate, so the pressed scale keeps the centring. */
		translate: -50% 0;
		border-color: var(--ink);
		color: var(--ink);
		background-color: var(--putz);
		box-shadow: 0 2px 24px rgba(25, 23, 20, 0.14);
		opacity: var(--shortcut-opacity, 1);
	}
	.contact-shortcut:active {
		border-color: var(--akzent);
	}
	@media (hover: hover) {
		.contact-shortcut:hover {
			border-color: var(--akzent);
		}
	}
	.contact-shortcut.is-hidden {
		pointer-events: none;
	}
	@media (min-width: 861px) {
		.contact-shortcut {
			display: none;
		}
	}
</style>
