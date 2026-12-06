<script lang="ts">
	import { tick } from "svelte";
	import { cubicOut } from "svelte/easing";
	import { fade } from "svelte/transition";
	import { copy } from "../../lib/i18n";
	import FailureNotice from "./FailureNotice.svelte";
	import type { ResultProps } from "./lab";
	import PrototypeForm from "./PrototypeForm.svelte";

	// Prototype "Platte": the send button itself becomes the answer. It grows
	// from where the finger just was into a dark slab over the form, the way
	// the site says what matters (hero, footer). A late failure shrinks it
	// back into the button.
	let {
		phase,
		sentAt,
		draft = $bindable(),
		still,
		announce,
		onsend,
	}: ResultProps = $props();
	const t = copy.de;
	const sent = $derived(phase === "sending" || phase === "success");
	const failed = $derived(phase === "error");
	let form: PrototypeForm | undefined;
	let notice = $state<FailureNotice>();

	$effect(() => {
		if (failed && announce === "focus") void tick().then(() => notice?.focus());
	});

	// The design system moves with opacity and transform only; this prototype
	// clips instead, so the corners stay round while the slab grows.
	function grow(slab: HTMLElement, { duration }: { duration: number }) {
		const button = form?.submitRect();
		if (!button || !duration) return { duration: 0 };
		const box = slab.getBoundingClientRect();
		const top = button.top - box.top;
		const right = box.right - button.right;
		const bottom = box.bottom - button.bottom;
		const left = button.left - box.left;
		return {
			duration,
			easing: cubicOut,
			css: (_t: number, u: number) =>
				`clip-path: inset(${top * u}px ${right * u}px ${bottom * u}px ${left * u}px round 1.25rem); background-color: color-mix(in srgb, var(--ink) ${u * 100}%, var(--smoke));`,
		};
	}

	function present(heading: HTMLElement) {
		if (announce === "focus") heading.focus({ preventScroll: true });
	}
</script>

{#snippet failure()}
	{#if failed}
		<FailureNotice {announce} bind:this={notice} />
	{/if}
{/snippet}

<div class="proto-layout">
	<div class="proto-intro">
		<h2 class="h-section" id="contact-heading">{t.ready}</h2>
		<p class="lead">{t.contactLead}</p>
	</div>
	<div class="proto-form stack">
		<div class={["form", { "is-away": sent, "is-still": still }]} inert={sent}>
			<PrototypeForm bind:draft {onsend} notice={failure} bind:this={form} />
		</div>
		{#if sent}
			<div
				class="slab stein"
				style:corner-shape="squircle"
				in:grow={{ duration: still ? 0 : 380 }}
				out:grow={{ duration: still ? 0 : 240 }}
			>
				<div
					class="slab__text"
					in:fade={{ duration: still ? 0 : 220, delay: still ? 0 : 140 }}
				>
					<h2 class="h-section" tabindex="-1" use:present>Gesendet.</h2>
					<p class="lead">Ich melde mich unter {draft.email}.</p>
					<p class="time">{sentAt} Uhr</p>
				</div>
			</div>
		{/if}
	</div>
</div>

<style>
	.stack {
		display: grid;
	}
	.stack > * {
		grid-area: 1 / 1;
	}
	/* The form waits under the slab and is back the moment it shrinks. */
	.form {
		transition: opacity 0.2s ease 0.12s;
	}
	.form.is-away {
		opacity: 0;
	}
	.form.is-still {
		transition: none;
	}
	.slab {
		display: grid;
		padding: clamp(1.5rem, 4vw, 2.5rem);
		border-radius: var(--squircle-radius);
	}
	.slab__text {
		display: grid;
		grid-template-rows: auto 1fr auto;
		gap: 0.75rem;
	}
	.slab h2:focus {
		outline: none;
	}
	.slab .lead {
		overflow-wrap: anywhere;
		color: rgba(var(--putz-rgb), 0.86);
	}
	.time {
		font-size: var(--fs-meta);
		color: rgba(var(--putz-rgb), 0.72);
	}
</style>
