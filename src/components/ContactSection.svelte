<script lang="ts">
	import { onMount, tick } from "svelte";
	import { prefersReducedMotion } from "svelte/motion";
	import { fade } from "svelte/transition";
	import { emailAddress, emailHref } from "../lib/contact";
	import { copy, type Locale, sectionIds } from "../lib/i18n";
	import { messageOffset } from "../lib/motion";
	import ContactForm from "./ContactForm.svelte";

	let {
		locale,
		formCode = "",
		preview = false,
	}: { locale: Locale; formCode?: string; preview?: boolean } = $props();
	const t = $derived(copy[locale]);
	// The content leaves first, then the message arrives alone.
	const leave = $derived(prefersReducedMotion.current ? 0 : 350);
	const arrive = $derived(prefersReducedMotion.current ? 0 : 700);
	let result = $state<"idle" | "success" | "error">("idle");
	let messageTop = $state(0);
	let stage: HTMLElement | undefined;
	let message = $state<HTMLElement>();
	let form: ContactForm | undefined;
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

	async function showResult(next: "success" | "error") {
		result = next;
		await tick();
		if (!stage || !message) return;
		const { top, height } = stage.getBoundingClientRect();
		messageTop = messageOffset(
			window.innerHeight,
			top,
			height,
			message.offsetHeight,
		);
		// Focus instead of a live region: the message is read once.
		message.querySelector("h2")?.focus({ preventScroll: true });
	}

	async function retry() {
		result = "idle";
		await tick();
		form?.focusSubmit();
	}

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
	<div class="wrap contact__stage" bind:this={stage}>
		<div
			class={["contact__layout", { "is-away": result !== "idle" }]}
			inert={result !== "idle"}
			bind:this={layout}
		>
			<div class="contact__intro" bind:this={intro}>
				<h2 class="h-section" id="contact-heading">{t.ready}</h2>
				<p class="lead">{t.contactLead}</p>
			</div>
			<div class="contact__form" onfocusin={enterDirectly}>
				<ContactForm
					{formCode}
					{locale}
					{preview}
					onresult={showResult}
					bind:this={form}
				/>
			</div>
		</div>
		{#if result !== "idle"}
			<div
				class="contact__message"
				style:margin-top="{messageTop}px"
				bind:this={message}
				in:fade={{ delay: leave, duration: arrive }}
				out:fade={{ duration: leave }}
			>
				<h2 class="h-section" tabindex="-1">
					{result === "success" ? t.formSuccess : t.formError}
				</h2>
				{#if result === "error"}
					<p class="lead">
						{t.formErrorLead[0]}<a
							class="text-link"
							href={emailHref(t.emailSubject)}
							>{emailAddress}</a
						>{t.formErrorLead[1]}<button
							class="text-link contact__retry"
							type="button"
							onclick={retry}
						>
							{t.formErrorLead[2]}
						</button>{t.formErrorLead[3]}
					</p>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.contact {
		/* The last section: more room before the footer. */
		padding-bottom: calc(var(--section-y) * 1.8);
	}
	/* Content and message share one cell, so the section keeps its height. */
	.contact__stage {
		display: grid;
	}
	.contact__stage > * {
		grid-area: 1 / 1;
	}
	.contact__layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: clamp(2.5rem, 7vw, 6rem);
		transition: opacity 0.7s ease 0.35s;
	}
	.contact__layout.is-away {
		opacity: 0;
		transition: opacity 0.35s ease;
	}
	.contact__message {
		align-self: start;
		text-align: center;
	}
	.contact__message .lead {
		max-width: 34rem;
		margin-inline: auto;
	}
	/* Focus only hands the message to screen readers; it is no control. */
	.contact__message h2:focus {
		outline: none;
	}
	.contact__retry {
		padding: 0;
		border: 0;
		background: none;
		font: inherit;
		cursor: pointer;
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
