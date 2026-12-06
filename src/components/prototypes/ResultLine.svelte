<script lang="ts">
	import { tick } from "svelte";
	import { fade } from "svelte/transition";
	import { copy } from "../../lib/i18n";
	import FailureNotice from "./FailureNotice.svelte";
	import type { ResultProps } from "./lab";
	import PrototypeForm from "./PrototypeForm.svelte";

	// Prototype 2: the form folds into one line. Its box keeps its height, so
	// the page does not move under the visitor.
	let {
		phase,
		draft = $bindable(),
		still,
		announce,
		onsend,
	}: ResultProps = $props();
	const t = copy.de;
	const closed = $derived(phase === "success");
	// The message stays while a retry is on its way, so the send button does
	// not jump under the pointer.
	let failed = $state(false);
	let notice = $state<FailureNotice>();

	$effect(() => {
		if (phase === "error") {
			failed = true;
			if (announce === "focus") void tick().then(() => notice?.focus());
		} else if (phase !== "sending") {
			failed = false;
		}
	});

	function present(line: HTMLElement) {
		if (announce === "focus") line.focus({ preventScroll: true });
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
		<div
			class={["fold", { "is-closed": closed, "is-still": still }]}
			inert={closed}
		>
			<PrototypeForm
				bind:draft
				sending={phase === "sending"}
				{onsend}
				notice={failure}
			/>
		</div>
		{#if closed}
			<p
				class="line"
				tabindex="-1"
				use:present
				in:fade={{ delay: still ? 0 : 150, duration: still ? 0 : 300 }}
			>
				Deine Nachricht wurde gesendet.
			</p>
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
	/* The fields close towards the line that replaces them. */
	.fold {
		transform-origin: top;
		transition:
			opacity 0.3s ease,
			transform 0.3s ease;
	}
	.fold.is-closed {
		opacity: 0;
		transform: scaleY(0.12);
	}
	.fold.is-still {
		transition: none;
	}
	/* One underlined line where the first field stood. */
	.line {
		align-self: start;
		margin-top: 1.25rem;
		padding-block: 0.375em;
		border-bottom: 1px solid var(--linie);
		font-size: var(--fs-lead);
		line-height: 1.5;
	}
	.line:focus {
		outline: none;
	}
</style>
