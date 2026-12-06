<script lang="ts">
	import { onMount } from "svelte";
	import { prefersReducedMotion } from "svelte/motion";
	import type { Announce, Draft, Phase } from "./lab";
	import ResultCurrent from "./ResultCurrent.svelte";
	import ResultLetter from "./ResultLetter.svelte";
	import ResultPlane from "./ResultPlane.svelte";
	import ResultSlab from "./ResultSlab.svelte";
	import ResultThread from "./ResultThread.svelte";

	// Throwaway prototypes for #69: ways to show what happens after "Anfrage
	// senden", switchable with ?variant=. "Heute" is the live behaviour; the
	// others show success at the press. Nothing is sent or stored: the
	// provider's answer is a timer.
	const variants = {
		current: ["Heute", ResultCurrent],
		thread: ["Verlauf", ResultThread],
		plane: ["Flieger", ResultPlane],
		slab: ["Platte", ResultSlab],
		letter: ["Brief", ResultLetter],
	} as const;
	type Variant = keyof typeof variants;
	const phases: [Phase, string][] = [
		["idle", "Leerlauf"],
		["sending", "Senden"],
		["success", "Erfolg"],
		["error", "Fehler"],
	];
	const delays: [number, string][] = [
		[300, "0,3 s"],
		[2000, "2 s"],
		[8000, "8 s"],
		[Number.POSITIVE_INFINITY, "nie"],
	];
	// The live form gives up after 15 s.
	const timeout = 15000;
	const clock = new Intl.DateTimeFormat("de-DE", {
		hour: "2-digit",
		minute: "2-digit",
	});
	const empty: Draft = { name: "", email: "", message: "" };
	const example: Draft = {
		name: "Test Person",
		email: "test@example.com",
		message: "Dies ist eine Testnachricht für den Prototyp.",
	};

	let variant = $state<Variant>("current");
	let phase = $state<Phase>("idle");
	let announce = $state<Announce>("none");
	let draft = $state<Draft>({ ...empty });
	let sentAt = $state("");
	let outcome = $state<"success" | "error">("success");
	let delay = $state(300);
	let forcedStill = $state(false);
	let provider = $state("wartet auf eine Anfrage");
	let barHeight = $state(0);
	let stage: HTMLElement | undefined;
	let timer: ReturnType<typeof setTimeout> | undefined;
	const still = $derived(forcedStill || prefersReducedMotion.current);
	const Result = $derived(variants[variant][1]);

	onMount(() => {
		const wanted = new URLSearchParams(location.search).get("variant");
		if (wanted && wanted in variants) variant = wanted as Variant;
		return () => clearTimeout(timer);
	});

	function chooseVariant(next: Variant) {
		show("idle");
		variant = next;
		const url = new URL(location.href);
		url.searchParams.set("variant", next);
		history.replaceState(null, "", url);
	}

	// A state button wins over whatever is running.
	function show(next: Phase) {
		clearTimeout(timer);
		provider = "wartet auf eine Anfrage";
		announce = "none";
		// A delivered message is done: the form comes back empty.
		if (next === "idle" && phase === "success") draft = { ...empty };
		if (next !== "idle") {
			if (!draft.message) draft = { ...example, email: draft.email };
			if (!draft.email) draft.email = example.email;
			sentAt = clock.format(new Date());
		}
		phase = next;
	}

	function send() {
		clearTimeout(timer);
		announce = "focus";
		sentAt = clock.format(new Date());
		phase = "sending";
		const answers = Number.isFinite(delay);
		provider = answers
			? `antwortet in ${delay / 1000} s`.replace(".", ",")
			: `antwortet nicht, Abbruch nach ${timeout / 1000} s`;
		timer = setTimeout(
			() => answer(answers ? outcome : "error"),
			answers ? delay : timeout,
		);
	}

	function answer(result: "success" | "error") {
		const active = document.activeElement;
		// Where success was shown at the press, the visitor may be elsewhere by
		// now: then the failure must not pull focus away.
		const movedOn =
			variant !== "current" &&
			result === "error" &&
			active !== null &&
			active !== document.body &&
			!stage?.contains(active);
		announce = movedOn ? "alert" : "focus";
		provider = result === "success" ? "hat angenommen" : "hat abgelehnt";
		phase = result;
	}

	function retry() {
		show("idle");
	}
</script>

<div
	class={["lab", { "is-still": forcedStill }]}
	style:--header-height="{barHeight}px"
>
	<section
		class="lab__bar"
		aria-label="Steuerung des Prototyps"
		bind:offsetHeight={barHeight}
	>
		<fieldset class="lab__group">
			<legend>Variante</legend>
			{#each Object.entries(variants) as [key, [label]]}
				<label class="chip">
					<input
						type="radio"
						name="variant"
						checked={variant === key}
						onchange={() => chooseVariant(key as Variant)}
					>
					{label}
				</label>
			{/each}
		</fieldset>
		<fieldset class="lab__group">
			<legend>Zustand</legend>
			{#each phases as [key, label]}
				<button
					class="chip"
					type="button"
					aria-pressed={phase === key}
					onclick={() => show(key)}
				>
					{label}
				</button>
			{/each}
		</fieldset>
		<details class="lab__more">
			<summary class="chip">Mehr</summary>
			<div class="lab__panel">
				<fieldset class="lab__group">
					<legend>Antwort des Anbieters</legend>
					{#each [
						["success", "Erfolg"],
						["error", "Fehler"],
					] as [key, label]}
						<label class="chip">
							<input
								type="radio"
								name="outcome"
								value={key}
								bind:group={outcome}
							>
							{label}
						</label>
					{/each}
				</fieldset>
				<fieldset class="lab__group">
					<legend>nach</legend>
					{#each delays as [key, label]}
						<label class="chip">
							<input type="radio" name="delay" value={key} bind:group={delay}>
							{label}
						</label>
					{/each}
				</fieldset>
				<div class="lab__group">
					<label class="chip">
						<input type="checkbox" bind:checked={forcedStill}>
						Ohne Bewegung
					</label>
					<button
						class="chip"
						type="button"
						onclick={() => {
							draft = { ...example };
						}}
					>
						Beispiel einfüllen
					</button>
				</div>
				<p class="lab__note">
					Anbieter (simuliert): {provider}. Es wird nichts gesendet und nichts
					gespeichert. Außer „Heute“ zeigen alle Varianten den Erfolg sofort:
					„Senden“ und „Erfolg“ sehen dort fast gleich aus.
				</p>
			</div>
		</details>
	</section>

	<section class="section lab__above">
		<div class="wrap">
			<p class="meta">Prototyp zu Ticket #69, nicht Teil der Website</p>
			<h1 class="h-display">Rückmeldung nach dem Senden</h1>
			<p class="lead">
				Was nach „Anfrage senden“ passiert: „Heute“ ist der Stand der Website,
				die anderen Varianten zeigen den Erfolg sofort mit dem Klick. Oben
				wählst du die Variante und springst in jeden Zustand. Wer das Formular
				ausfüllt und sendet, sieht den ganzen Ablauf; die Antwort des Anbieters
				stellst du unter „Mehr“ ein.
			</p>
			<a class="btn" href="#kontakt">Zum Formular</a>
		</div>
	</section>

	<section
		class="section contact"
		id="kontakt"
		aria-labelledby="contact-heading"
	>
		<div class="wrap proto-stage" bind:this={stage}>
			{#key variant}
				<Result
					{phase}
					{sentAt}
					bind:draft
					{still}
					{announce}
					onsend={send}
					onretry={retry}
				/>
			{/key}
		</div>
	</section>
</div>

<style>
	.lab__bar {
		position: sticky;
		top: 0;
		z-index: 10;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 1.5rem;
		padding: 0.75rem var(--gutter);
		border-bottom: 1px solid var(--linie);
		background: rgba(var(--putz-rgb), 0.86);
		backdrop-filter: blur(12px);
		font-size: 0.8125rem;
	}
	.lab__group {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.25rem;
		min-width: 0;
		margin: 0;
		padding: 0;
		border: 0;
	}
	.lab__group legend {
		float: left;
		margin-inline-end: 0.5rem;
		padding: 0;
		color: var(--graphit);
	}
	.chip {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-block-size: var(--control-height-sm);
		padding: 0 0.75rem;
		border: 0;
		border-radius: var(--squircle-radius);
		background: color-mix(in srgb, var(--ink) 8%, transparent);
		color: var(--ink);
		font: inherit;
		font-weight: 600;
		cursor: pointer;
		list-style: none;
	}
	.chip::-webkit-details-marker {
		display: none;
	}
	.chip input {
		position: absolute;
		opacity: 0;
		pointer-events: none;
	}
	.chip[aria-pressed="true"],
	.chip:has(input:checked),
	details[open] > .chip {
		background: var(--ink);
		color: var(--putz);
	}
	.chip:has(input:focus-visible) {
		outline: 2px solid var(--ink);
		outline-offset: 4px;
	}
	.lab__more {
		display: contents;
	}
	/* Narrow windows: the chips speak for themselves, so two rows suffice. */
	@media (max-width: 600px) {
		.lab__bar {
			gap: 0.25rem;
			padding-block: 0.5rem;
			font-size: 0.75rem;
		}
		.lab__bar > .lab__group legend {
			position: absolute;
			clip-path: inset(50%);
		}
		.chip {
			padding-inline: 0.5rem;
		}
	}
	@media (max-width: 360px) {
		.chip {
			padding-inline: 0.375rem;
		}
	}
	.lab__panel {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 1.5rem;
		flex-basis: 100%;
	}
	.lab__note {
		flex-basis: 100%;
		color: var(--graphit);
	}
	.lab__above {
		display: grid;
		align-items: center;
		min-height: 100svh;
	}
	.lab__above .wrap > * + * {
		margin-top: var(--stack);
	}
	.contact {
		padding-bottom: calc(var(--section-y) * 1.8);
	}
	/* Content and message share one cell, so the section keeps its height. */
	.proto-stage {
		display: grid;
	}
	.proto-stage > :global(*) {
		grid-area: 1 / 1;
	}
	.lab :global(.proto-layout) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: clamp(2.5rem, 7vw, 6rem);
	}
	.lab :global(.proto-intro .lead) {
		margin-top: var(--stack);
	}
	.lab :global(.proto-form) {
		min-width: 0;
	}
	@media (min-width: 861px) {
		.lab :global(.proto-layout) {
			grid-template-columns: minmax(0, 0.86fr) minmax(0, 1fr);
			align-items: start;
		}
	}
	/* The switch does what the reduced-motion rule in global.css does. */
	.lab.is-still :global(*) {
		/* biome-ignore lint/complexity/noImportantStyles: The switch must override scoped component transitions. */
		transition: none !important;
	}
</style>
