<script lang="ts">
	import { tick } from "svelte";
	import { cubicOut } from "svelte/easing";
	import { fade, fly } from "svelte/transition";
	import { emailAddress } from "../../lib/contact";
	import { copy } from "../../lib/i18n";
	import FailureNotice from "./FailureNotice.svelte";
	import type { ResultProps } from "./lab";
	import PrototypeForm from "./PrototypeForm.svelte";

	// Prototype "Brief": the form becomes a letter. The envelope names sender
	// and recipient, so a mistyped address shows, and the postmark with the
	// time of the press says it is on its way.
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
	const day = new Intl.DateTimeFormat("de-DE", {
		day: "2-digit",
		month: "2-digit",
		year: "2-digit",
	}).format(new Date());
	let notice = $state<FailureNotice>();

	$effect(() => {
		if (failed && announce === "focus") void tick().then(() => notice?.focus());
	});

	// The postmark comes down on the envelope once it lies there.
	function stamp(mark: SVGElement) {
		if (still) return;
		mark.animate(
			[
				{ opacity: 0, transform: "scale(1.4) rotate(-14deg)" },
				{ opacity: 1, transform: "scale(1) rotate(-7deg)" },
			],
			{ duration: 140, delay: 240, easing: "ease-in", fill: "backwards" },
		);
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
			<PrototypeForm bind:draft {onsend} notice={failure} />
		</div>
		{#if sent}
			<div class="sent" out:fade={{ duration: still ? 0 : 150 }}>
				<div
					class="envelope"
					aria-hidden="true"
					in:fly={{
						y: still ? 0 : 20,
						duration: still ? 0 : 260,
						easing: cubicOut,
					}}
				>
					<p class="from">
						{#if draft.name}
							{draft.name}<br>
						{/if}
						{draft.email}
					</p>
					<svg class="postage" aria-hidden="true" viewBox="0 0 176 88">
						<rect class="stamp" x="118" y="10" width="48" height="60" />
						<rect class="perforation" x="118" y="10" width="48" height="60" />
						<text class="stamp__mark" x="142" y="47">d.</text>
						<g class="mark" use:stamp>
							<circle cx="74" cy="44" r="31" />
							<circle class="is-thin" cx="74" cy="44" r="27.5" />
							<path
								id="postmark-arc"
								class="is-guide"
								d="M54 44a20 20 0 0 1 40 0"
							/>
							<text class="mark__place">
								<textPath href="#postmark-arc" startOffset="50%">
									BERLIN
								</textPath>
							</text>
							<text class="mark__day" x="74" y="48">{day}</text>
							<text class="mark__time" x="74" y="60">{sentAt}</text>
							{#each [28, 36, 44, 52, 60] as y}
								<path
									class="wave"
									d="M108 {y}q5.5 -4 11 0t11 0t11 0t11 0t11 0t11 0"
								/>
							{/each}
						</g>
					</svg>
					<p class="to">
						<strong>dio motion.</strong><br>
						{emailAddress}
					</p>
				</div>
				<h2
					class="h-section"
					tabindex="-1"
					use:present
					in:fade={{ duration: still ? 0 : 200 }}
				>
					Gesendet.
				</h2>
			</div>
		{/if}
	</div>
</div>

<style>
	.stack {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
	.stack > * {
		grid-area: 1 / 1;
	}
	.form {
		transition: opacity 0.18s ease;
	}
	.form.is-away {
		opacity: 0;
	}
	.form.is-still {
		transition: none;
	}
	.sent {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		gap: 1.5rem;
	}
	.sent h2:focus {
		outline: none;
	}
	.envelope {
		position: relative;
		display: grid;
		align-content: space-between;
		gap: 1rem;
		aspect-ratio: 1.8;
		padding: clamp(1rem, 4%, 1.5rem);
		border: 1px solid var(--linie);
		border-radius: 0.375rem;
		background: color-mix(in srgb, var(--putz) 45%, white);
		rotate: -1.5deg;
		font-size: var(--fs-meta);
		line-height: 1.5;
		color: var(--graphit);
		overflow-wrap: anywhere;
	}
	.from {
		max-width: calc(100% - min(11rem, 44%) - 0.5rem);
	}
	.to {
		justify-self: center;
		min-width: 45%;
		color: var(--ink);
	}
	.to strong {
		font-size: var(--fs-lead);
		font-weight: 600;
	}
	.postage {
		position: absolute;
		top: 0.5rem;
		right: 0.5rem;
		width: min(11rem, 44%);
		overflow: visible;
	}
	.stamp {
		fill: var(--putz);
	}
	/* Dots in the paper's colour bite the stamp's edge. */
	.perforation {
		fill: none;
		stroke: color-mix(in srgb, var(--putz) 45%, white);
		stroke-width: 3;
		stroke-linecap: round;
		stroke-dasharray: 0.1 5.3;
	}
	.postage text {
		font-family: var(--font);
		text-anchor: middle;
		fill: var(--ink);
	}
	.stamp__mark {
		font-size: 22px;
		font-weight: 600;
	}
	.mark {
		transform-box: fill-box;
		transform-origin: 28% 50%;
		transform: rotate(-7deg);
		opacity: 0.82;
	}
	.mark circle,
	.wave {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1.5;
		stroke-linecap: round;
	}
	.mark .is-thin {
		stroke-width: 0.75;
	}
	.mark .is-guide {
		fill: none;
	}
	.mark__place {
		font-size: 7px;
		font-weight: 700;
		letter-spacing: 0.18em;
	}
	.mark__day {
		font-size: 9.5px;
		font-weight: 700;
	}
	.mark__time {
		font-size: 8px;
		font-weight: 600;
	}
</style>
