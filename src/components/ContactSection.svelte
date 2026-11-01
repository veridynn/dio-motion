<script lang="ts">
	import { flushSync, onMount } from "svelte";
	import { copy, type Locale, sectionIds } from "../lib/i18n";
	import ContactForm from "./ContactForm.svelte";

	let { locale, accessKey = "" }: { locale: Locale; accessKey?: string } =
		$props();
	const t = $derived(copy[locale]);
	let ready = $state(false);
	let revealed = $state(false);
	let instant = $state(false);
	let intro: HTMLElement | undefined;
	let keyboardNavigation = false;

	function updateIntroOffset() {
		if (!intro?.parentElement) return;
		intro.style.setProperty(
			"--intro-offset",
			`${(intro.parentElement.clientWidth - intro.offsetWidth) / 2}px`,
		);
	}

	function revealImmediately() {
		instant = true;
		revealed = true;
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key !== "Tab" && event.key !== "Enter") return;
		keyboardNavigation = true;
		if (event.key === "Tab") flushSync(revealImmediately);
	}

	function handleFocus() {
		if (keyboardNavigation) flushSync(revealImmediately);
	}

	onMount(() => {
		if (!intro) return;
		updateIntroOffset();
		ready = true;
		const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
		const respectMotion = () => {
			if (motion.matches) revealImmediately();
		};
		respectMotion();
		const observer = new IntersectionObserver(
			(entries) => {
				if (!entries.some((entry) => entry.isIntersecting)) return;
				revealed = true;
				observer.disconnect();
			},
			{ rootMargin: "0px 0px -15% 0px", threshold: 0.25 },
		);
		if (!revealed) observer.observe(intro);
		motion.addEventListener("change", respectMotion);
		return () => {
			observer.disconnect();
			motion.removeEventListener("change", respectMotion);
		};
	});
</script>

<svelte:window
	onkeydown={handleKeydown}
	onpointerdown={() => (keyboardNavigation = false)}
	onresize={updateIntroOffset}
/>

<section
	class={[
		"section section--light contact",
		{ "is-ready": ready, "is-revealed": revealed, "is-instant": instant },
	]}
	id={sectionIds.contact[locale]}
	aria-labelledby="contact-heading"
	tabindex="-1"
	onfocusin={handleFocus}
>
	<div class="wrap contact__layout">
		<div class="contact__intro" bind:this={intro}>
			<h2 class="h-section" id="contact-heading">{t.ready}</h2>
			<p class="lead">{t.contactLead}</p>
		</div>
		<div
			class="contact__form"
			inert={ready && !revealed}
			aria-hidden={ready && !revealed ? "true" : undefined}
		>
			<!-- biome-ignore lint/a11y/noAccessKey: accessKey is a form-service prop, not an HTML keyboard shortcut. -->
			<ContactForm {accessKey} {locale} />
		</div>
	</div>
</section>

<style>
	.contact__layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-xl);
		align-items: start;
	}
	.contact .lead {
		margin-top: var(--space-lg);
	}
	.contact__form {
		min-width: 0;
	}
	.is-ready:not(.is-revealed) .contact__form {
		opacity: 0;
		visibility: hidden;
		transform: translateY(var(--motion-distance-reveal));
	}
	.is-ready.is-revealed .contact__intro {
		transition: transform var(--motion-duration-slow) var(--motion-ease-out)
			var(--motion-duration-slow);
	}
	.is-ready.is-revealed .contact__form {
		transition:
			visibility 0s linear calc(var(--motion-duration-slow) * 1.5),
			opacity var(--motion-duration-slow) var(--motion-ease-out)
			calc(var(--motion-duration-slow) * 1.5),
			transform var(--motion-duration-slow) var(--motion-ease-out)
			calc(var(--motion-duration-slow) * 1.5);
	}
	.contact.is-instant :is(.contact__intro, .contact__form) {
		transition: none;
	}
	@media (min-width: 861px) {
		.contact__layout {
			grid-template-columns: minmax(0, 0.86fr) minmax(0, 1fr);
		}
		.is-ready:not(.is-revealed) .contact__intro {
			transform: translateX(var(--intro-offset, 0px));
		}
		.is-ready:not(.is-revealed) .contact__form {
			transform: translateX(var(--motion-distance-reveal));
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.is-ready:not(.is-revealed) .contact__intro {
			transform: none;
		}
		.is-ready:not(.is-revealed) .contact__form {
			opacity: 1;
			visibility: visible;
			transform: none;
		}
	}
</style>
