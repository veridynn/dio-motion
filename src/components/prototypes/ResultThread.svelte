<script lang="ts">
	import { tick } from "svelte";
	import { fade, fly } from "svelte/transition";
	import { emailAddress, emailHref } from "../../lib/contact";
	import { copy } from "../../lib/i18n";
	import type { ResultProps } from "./lab";
	import PrototypeForm from "./PrototypeForm.svelte";

	// Prototype "Verlauf": the message leaves the field and stands as a sent
	// message, the way every messenger shows it. One tick and "Gesendet" appear
	// with the press; the second tick and "Angekommen" follow quietly once the
	// provider has answered. A failure is marked on the message itself, which
	// never leaves the screen.
	let {
		phase,
		sentAt,
		draft = $bindable(),
		still,
		announce,
		onsend,
		onretry,
	}: ResultProps = $props();
	const t = copy.de;
	const away = $derived(phase !== "idle");
	const failed = $derived(phase === "error");
	let from: DOMRect | undefined;
	let form: PrototypeForm | undefined;

	$effect.pre(() => {
		if (phase !== "idle") from = form?.messageRect();
	});

	// The text lifts out of its field into the message.
	function lift(bubble: HTMLElement) {
		if (still || !from) return;
		const to = bubble.getBoundingClientRect();
		bubble.animate(
			[
				{
					transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)`,
					opacity: 0,
				},
				{ opacity: 1, offset: 0.4 },
				{ transform: "none", opacity: 1 },
			],
			{ duration: 300, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
		);
	}

	function present(line: HTMLElement) {
		if (announce === "focus") line.focus({ preventScroll: true });
	}

	async function edit() {
		onretry();
		await tick();
		form?.focusSubmit();
	}
</script>

<div class="proto-layout">
	<div class="proto-intro">
		<h2 class="h-section" id="contact-heading">{t.ready}</h2>
		<p class="lead">{t.contactLead}</p>
	</div>
	<div class="proto-form stack">
		<div class={["form", { "is-away": away, "is-still": still }]} inert={away}>
			<PrototypeForm bind:draft {onsend} bind:this={form} />
		</div>
		{#if away}
			<div class="thread">
				<p class="bubble" style:corner-shape="squircle" use:lift>
					<span>{draft.message}</span>
				</p>
				{#if failed}
					<p
						class="status is-failed"
						tabindex="-1"
						role={announce === "alert" ? "alert" : undefined}
						use:present
					>
						Nicht angekommen.
					</p>
					<p class="again">
						<button class="text-link" type="button" onclick={onsend}>
							Erneut senden
						</button>
						<button class="text-link" type="button" onclick={edit}>
							Bearbeiten
						</button>
						<a class="text-link" href={emailHref(t.emailSubject)}
							>{emailAddress}</a
						>
					</p>
				{:else}
					<p class="status" tabindex="-1" use:present>
						<svg class="ticks" viewBox="0 0 22 12" aria-hidden="true">
							<path d="M1 6.5L4.5 10L11.5 2" />
							{#if phase === "success"}
								<path
									d="M9.5 9L10.5 10L17.5 2"
									in:fade={{ duration: still ? 0 : 200 }}
								/>
							{/if}
						</svg>
						{phase === "success" ? "Angekommen" : "Gesendet"}, {sentAt} Uhr
					</p>
					<p
						class="reply"
						style:corner-shape="squircle"
						in:fly={{
							y: still ? 0 : 8,
							duration: still ? 0 : 260,
							delay: still ? 0 : 180,
						}}
					>
						Ich melde mich unter {draft.email}.
					</p>
				{/if}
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
	.form {
		transition: opacity 0.2s ease;
	}
	.form.is-away {
		opacity: 0;
	}
	.form.is-still {
		transition: none;
	}
	.thread {
		display: grid;
		justify-items: end;
		align-content: start;
		gap: 0.5rem;
		/* The first field's label sits this far down. */
		padding-top: 1.25rem;
	}
	.bubble {
		max-width: min(88%, 28rem);
		padding: 1rem 1.25rem;
		border-radius: var(--squircle-radius);
		background: var(--ink);
		color: var(--putz);
		font-size: var(--fs-lead);
		line-height: 1.5;
	}
	/* Clamped inside the padding, so no cut line shows below the last one. */
	.bubble span {
		white-space: pre-wrap;
		overflow-wrap: anywhere;
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 6;
		line-clamp: 6;
		overflow: hidden;
	}
	.status {
		display: flex;
		align-items: center;
		gap: 0.375rem;
		font-size: var(--fs-meta);
		line-height: 1.6;
		color: var(--graphit);
	}
	.ticks {
		width: 1.375rem;
		height: 0.75rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	/* The other side of the conversation: outlined, since nobody has typed it. */
	.reply {
		justify-self: start;
		max-width: min(88%, 28rem);
		margin-top: 1rem;
		padding: 1rem 1.25rem;
		border: 1px solid var(--linie);
		border-radius: var(--squircle-radius);
		font-size: var(--fs-lead);
		line-height: 1.5;
		overflow-wrap: anywhere;
	}
	.status.is-failed {
		font-weight: 600;
		color: var(--error);
	}
	.status:focus {
		outline: none;
	}
	.again {
		display: flex;
		flex-wrap: wrap;
		justify-content: end;
		gap: 0.25rem 1.25rem;
		font-size: var(--fs-meta);
	}
	.again .text-link {
		text-decoration: underline;
	}
	.again button {
		padding: 0;
		border: 0;
		background: none;
		font: inherit;
		cursor: pointer;
	}
</style>
