<script lang="ts">
	import { onMount, tick } from "svelte";
	import { copy, type Locale, sectionIds } from "../lib/i18n";
	import ContactForm from "./ContactForm.svelte";

	let { locale, formCode = "" }: { locale: Locale; formCode?: string } =
		$props();
	const t = $derived(copy[locale]);
	// The pause between the heading arriving and the entry starting.
	const entryDelay = 1100;
	let ready = $state(false);
	let entered = $state(false);
	let direct = $state(false);
	let layout: HTMLElement | undefined;
	let intro: HTMLElement | undefined;

	// Centres the set text, not its column: the lines are shorter than the column.
	function centreIntro() {
		if (!layout || !intro || entered) return;
		const range = document.createRange();
		let left = Number.POSITIVE_INFINITY;
		let right = Number.NEGATIVE_INFINITY;
		for (const block of intro.children) {
			range.selectNodeContents(block);
			for (const line of range.getClientRects()) {
				left = Math.min(left, line.left);
				right = Math.max(right, line.right);
			}
		}
		if (left > right) return;
		// Relative to the intro itself, so a running transform cancels out.
		const textCentre = (left + right) / 2 - intro.getBoundingClientRect().left;
		intro.style.setProperty(
			"--intro-offset",
			`${layout.clientWidth / 2 - textCentre}px`,
		);
	}

	function enterDirectly() {
		if (entered) return;
		direct = true;
		entered = true;
	}

	$effect(() => {
		void locale;
		void tick().then(centreIntro);
	});

	onMount(() => {
		if (!layout || !intro) return;
		const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
		if (reducedMotion.matches) {
			entered = true;
			return;
		}
		centreIntro();
		ready = true;
		void document.fonts.ready.then(centreIntro);
		const resize = new ResizeObserver(centreIntro);
		resize.observe(layout);
		let timer = 0;
		const start = () => {
			timer = window.setTimeout(() => {
				entered = true;
			}, entryDelay);
		};
		// The top margin reaches far up: the heading counts once its top edge is
		// in the upper 60 % of the window, also after it has left at the top.
		const arrival = new IntersectionObserver(
			(entries) => {
				if (!entries.some((entry) => entry.isIntersecting)) return;
				arrival.disconnect();
				if (document.documentElement.classList.contains("is-riding")) {
					document.addEventListener("ride-end", start, { once: true });
				} else {
					start();
				}
			},
			{ rootMargin: "100000px 0px -40% 0px" },
		);
		const heading = intro.querySelector("h2");
		if (heading) arrival.observe(heading);
		return () => {
			resize.disconnect();
			arrival.disconnect();
			window.clearTimeout(timer);
			document.removeEventListener("ride-end", start);
		};
	});
</script>

<section
	class={[
		"section contact",
		{ "is-ready": ready, "is-entered": entered, "is-direct": direct },
	]}
	id={sectionIds.contact[locale]}
	aria-labelledby="contact-heading"
	tabindex="-1"
>
	<div class="wrap contact__layout" bind:this={layout}>
		<div class="contact__intro" bind:this={intro}>
			<h2 class="h-section" id="contact-heading">{t.ready}</h2>
			<p class="lead">{t.contactLead}</p>
		</div>
		<div class="contact__form" onfocusin={enterDirectly}>
			<ContactForm {formCode} {locale} />
		</div>
	</div>
</section>

<style>
	.contact {
		/* The last section: more room before the footer. */
		padding-bottom: calc(var(--section-y) * 1.8);
	}
	.contact__layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: clamp(2.5rem, 7vw, 6rem);
	}
	.contact .lead {
		margin-top: var(--stack);
	}
	.contact__form {
		min-width: 0;
	}
	/* The waiting form stays focusable and readable for assistive technology:
	   only its opacity hides it, and focus brings it in at once. */
	.is-ready:not(.is-entered) .contact__form {
		opacity: 0;
		transform: translateY(1rem);
	}
	.is-ready.is-entered .contact__intro {
		transition: transform 1.6s ease-in-out;
	}
	.is-ready.is-entered .contact__form {
		transition:
			opacity 1.4s ease-in-out 0.5s,
			transform 1.4s ease-in-out 0.5s;
	}
	.is-ready.is-entered.is-direct .contact__form {
		transition-delay: 0s;
	}
	@media (min-width: 861px) {
		.contact__layout {
			grid-template-columns: minmax(0, 0.86fr) minmax(0, 1fr);
			align-items: first baseline;
		}
		/* Both columns share their first baseline. From there the form moves up
		   until the capitals of its first label touch the heading's x-height. */
		.contact__form {
			position: relative;
			top: calc(
				var(--fs-label) *
				var(--cap-height) -
				var(--fs-section) *
				var(--x-height)
			);
		}
		.is-ready:not(.is-entered) .contact__intro {
			transform: translateX(var(--intro-offset, 0px));
		}
	}
</style>
