<script lang="ts">
	import { tick } from "svelte";
	import { fade } from "svelte/transition";
	import { emailAddress } from "../../lib/contact";
	import { copy } from "../../lib/i18n";
	import FailureNotice from "./FailureNotice.svelte";
	import type { ResultProps } from "./lab";
	import PrototypeForm from "./PrototypeForm.svelte";

	// Prototype "Brief": the press posts a letter. The message lies on a sheet
	// that slides into an envelope with the visitor as sender, the postmark
	// comes down on the stamp, and the envelope leaves. "Gesendet." stays.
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
	// The stamp's teeth: one hole every 6 units along its 54 by 66 edge.
	const stamp = { x: 114, y: 8, w: 54, h: 66 };
	const holes = [
		...Array.from({ length: stamp.w / 6 + 1 }, (_, i) => [
			[stamp.x + i * 6, stamp.y],
			[stamp.x + i * 6, stamp.y + stamp.h],
		]),
		...Array.from({ length: stamp.h / 6 - 1 }, (_, i) => [
			[stamp.x, stamp.y + (i + 1) * 6],
			[stamp.x + stamp.w, stamp.y + (i + 1) * 6],
		]),
	].flat();
	const waves = [26, 34, 42, 50, 58].map(
		(y) => `M104 ${y}q5.5 -4 11 0t11 0t11 0t11 0t11 0t11 0`,
	);
	let notice = $state<FailureNotice>();

	$effect(() => {
		if (failed && announce === "focus") void tick().then(() => notice?.focus());
	});

	// One sequence, 1.5 s: the sheet goes in, the postmark comes down, the
	// envelope leaves, the text stands.
	function post(result: HTMLElement) {
		const sheet = result.querySelector<HTMLElement>(".sheet");
		const envelope = result.querySelector<HTMLElement>(".envelope");
		const parcel = result.querySelector<HTMLElement>(".parcel");
		const mark = result.querySelector<SVGElement>(".mark");
		const text = result.querySelector<HTMLElement>(".text");
		if (!sheet || !envelope || !parcel || !mark || !text) return;
		const out = "cubic-bezier(0.2, 0.8, 0.2, 1)";
		sheet.animate(
			{ opacity: [0, 1] },
			{ duration: 180, easing: out, fill: "backwards" },
		);
		envelope.animate(
			[
				{ opacity: 0, translate: "0 24px" },
				{ opacity: 1, translate: "0 0" },
			],
			{ duration: 260, easing: out, fill: "backwards" },
		);
		sheet.animate(
			{ translate: ["0 0", `0 ${envelope.offsetTop + 10}px`] },
			{
				duration: 300,
				delay: 300,
				easing: "cubic-bezier(0.5, 0, 0.2, 1)",
				fill: "both",
			},
		);
		mark.animate(
			[
				{ opacity: 0, transform: "scale(1.4) rotate(-14deg)" },
				{ opacity: 0.85, transform: "scale(1) rotate(-7deg)" },
			],
			{ duration: 140, delay: 620, easing: "ease-in", fill: "backwards" },
		);
		parcel.animate(
			[
				{ opacity: 1, transform: "none" },
				{ opacity: 1, offset: 0.4 },
				{ opacity: 0, transform: "translateY(-115%) rotate(4deg)" },
			],
			{
				duration: 420,
				delay: 960,
				easing: "cubic-bezier(0.5, 0, 0.9, 0.5)",
				fill: "forwards",
			},
		);
		text.animate(
			{ opacity: [0, 1] },
			{ duration: 220, delay: 1260, fill: "backwards" },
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
			<div class="sent" use:post out:fade={{ duration: still ? 0 : 150 }}>
				{#if !still}
					<div class="parcel" aria-hidden="true">
						<p class="sheet"><span>{draft.message}</span></p>
						<div class="envelope">
							<p class="from">
								{#if draft.name}
									{draft.name}<br>
								{/if}
								{draft.email}
							</p>
							<svg class="postage" aria-hidden="true" viewBox="36 0 140 84">
								<defs>
									<mask id="stamp-teeth" maskUnits="userSpaceOnUse">
										<rect x="108" y="2" width="66" height="78" fill="white" />
										{#each holes as [cx, cy]}
											<circle {cx} {cy} r="1.9" />
										{/each}
									</mask>
									<clipPath id="stamp-field" transform="rotate(7 72 46)">
										<rect x="119" y="13" width="44" height="56" />
									</clipPath>
								</defs>
								<g class="stamp">
									<rect
										class="stamp__paper"
										x={stamp.x}
										y={stamp.y}
										width={stamp.w}
										height={stamp.h}
										mask="url(#stamp-teeth)"
									/>
									<rect
										class="stamp__field"
										x="119"
										y="13"
										width="44"
										height="56"
									/>
									<rect
										class="stamp__frame"
										x="121"
										y="15"
										width="40"
										height="52"
									/>
									<!-- Berlin's television tower. -->
									<path
										class="stamp__motif"
										d="M138.4 58.5L140.2 39H141.8L143.6 58.5ZM140.2 27h1.6v6h-1.6ZM140.65 19h0.7v8h-0.7Z"
									/>
									<circle class="stamp__motif" cx="141" cy="36" r="3.9" />
									<path class="stamp__ground" d="M127 58.5H155" />
									<text class="stamp__value" x="124.5" y="26">95</text>
									<text class="stamp__label" x="141" y="64.6">dio motion.</text>
								</g>
								<g class="mark">
									<circle cx="72" cy="46" r="31" />
									<circle class="is-thin" cx="72" cy="46" r="27.5" />
									<path
										id="postmark-arc"
										class="is-guide"
										d="M52 46a20 20 0 0 1 40 0"
									/>
									<text class="mark__place">
										<textPath href="#postmark-arc" startOffset="50%">
											BERLIN
										</textPath>
									</text>
									<text class="mark__day" x="72" y="50">{day}</text>
									<text class="mark__time" x="72" y="62">{sentAt}</text>
									{#each waves as d}
										<path class="wave" {d} />
									{/each}
									<g clip-path="url(#stamp-field)">
										{#each waves as d}
											<path class="wave is-light" {d} />
										{/each}
									</g>
								</g>
							</svg>
							<p class="to">
								<strong>dio motion.</strong><br>
								{emailAddress}
							</p>
						</div>
					</div>
				{/if}
				<div class="text">
					<h2 class="h-section" tabindex="-1" use:present>Gesendet.</h2>
					<p class="lead">Ich melde mich unter {draft.email}.</p>
				</div>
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
		--paper: color-mix(in srgb, var(--putz) 40%, white);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		/* The turning envelope must not make the page wider. */
		overflow-x: clip;
	}
	.sent > * {
		grid-area: 1 / 1;
	}
	.text {
		display: grid;
		gap: var(--stack);
		align-content: start;
	}
	.text h2:focus {
		outline: none;
	}
	.text .lead {
		overflow-wrap: anywhere;
	}
	.parcel {
		position: relative;
		width: min(100% - 0.5rem, 23rem);
		margin-inline: 0.25rem;
		/* The sheet shows this far above the envelope before it goes in. */
		padding-top: 6rem;
		pointer-events: none;
		font-size: var(--fs-meta);
		line-height: 1.5;
	}
	.sheet {
		position: absolute;
		inset: 0 5% auto;
		height: 7rem;
		padding: 0.875rem 1rem;
		border: 1px solid var(--linie);
		border-radius: 0.25rem;
		background: var(--paper);
		color: var(--ink);
	}
	.sheet span {
		display: -webkit-box;
		-webkit-box-orient: vertical;
		/* The fourth line would lie behind the envelope's edge. */
		-webkit-line-clamp: 3;
		line-clamp: 3;
		overflow: hidden;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
	.envelope {
		position: relative;
		display: grid;
		align-content: space-between;
		gap: 1rem;
		aspect-ratio: 1.8;
		padding: 1rem;
		border: 1px solid var(--linie);
		border-radius: 0.375rem;
		background: var(--paper);
		rotate: -1.5deg;
		color: var(--graphit);
		overflow-wrap: anywhere;
	}
	.from {
		max-width: calc(100% - min(10.5rem, 46%) - 0.25rem);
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
		top: 0.375rem;
		right: 0.375rem;
		width: min(10.5rem, 46%);
		overflow: visible;
	}
	.postage text {
		font-family: var(--font);
		text-anchor: middle;
	}
	.stamp {
		filter: drop-shadow(0 0.5px 0.75px rgb(25 23 20 / 0.3));
	}
	.stamp__paper {
		fill: color-mix(in srgb, var(--putz) 12%, white);
	}
	.stamp__field {
		fill: var(--smoke);
	}
	.stamp__frame {
		fill: none;
		stroke: rgba(var(--putz-rgb), 0.55);
		stroke-width: 0.6;
	}
	.stamp__motif {
		fill: var(--putz);
	}
	.stamp__ground {
		stroke: rgba(var(--putz-rgb), 0.55);
		stroke-width: 0.6;
	}
	.stamp__value {
		font-size: 9px;
		font-weight: 700;
		text-anchor: start;
		fill: var(--putz);
	}
	.stamp__label {
		font-size: 4.4px;
		font-weight: 600;
		letter-spacing: 0.06em;
		fill: var(--putz);
	}
	.mark {
		transform-box: view-box;
		transform-origin: 72px 46px;
		transform: rotate(-7deg);
		opacity: 0.85;
	}
	.mark text {
		fill: var(--ink);
	}
	.mark circle,
	.wave {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1.5;
		stroke-linecap: round;
	}
	.wave.is-light {
		stroke: rgba(var(--putz-rgb), 0.5);
		stroke-width: 1.2;
	}
	.mark .is-thin {
		stroke-width: 0.75;
	}
	.mark .is-guide {
		fill: none;
		stroke: none;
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
