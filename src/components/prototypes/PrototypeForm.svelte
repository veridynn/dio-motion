<script lang="ts">
	import type { Snippet } from "svelte";
	import { emailAddress, emailHref } from "../../lib/contact";
	import { copy } from "../../lib/i18n";
	import type { Draft } from "./lab";

	// The look of ContactForm.svelte without its delivery: the live form keeps
	// its sending state to itself, so the prototypes need their own copy.
	let {
		draft = $bindable(),
		sending = false,
		notice,
		onsend,
	}: {
		draft: Draft;
		sending?: boolean;
		notice?: Snippet;
		onsend: () => void;
	} = $props();
	const t = copy.de;
	let messageInput: HTMLTextAreaElement | undefined;
	let submitButton: HTMLButtonElement | undefined;

	export function focusSubmit() {
		submitButton?.focus({ preventScroll: true });
	}

	export function submitRect() {
		return submitButton?.getBoundingClientRect();
	}

	export function messageRect() {
		return messageInput?.getBoundingClientRect();
	}

	function resizeMessage() {
		if (!messageInput || CSS.supports("field-sizing", "content")) return;
		messageInput.style.height = "auto";
		messageInput.style.height = `${messageInput.scrollHeight + messageInput.offsetHeight - messageInput.clientHeight}px`;
	}

	$effect(() => {
		void draft.message;
		resizeMessage();
	});

	function submit(event: SubmitEvent) {
		event.preventDefault();
		if (!sending) onsend();
	}
</script>

<svelte:window onresize={resizeMessage} />

<form aria-busy={sending} onsubmit={submit}>
	<fieldset disabled={sending}>
		<div class="field">
			<label class="contact-label" for="name">
				<span>{t.name}</span>
				<span>{t.optional}</span>
			</label>
			<input
				id="name"
				type="text"
				bind:value={draft.name}
				autocomplete="off"
				placeholder=" "
				maxlength="100"
			>
			<p class="field-error" aria-hidden="true"></p>
		</div>
		<div class="field">
			<label class="contact-label" for="email">{t.email}</label>
			<input
				id="email"
				type="email"
				bind:value={draft.email}
				autocomplete="off"
				placeholder=" "
				maxlength="254"
				required
			>
			<p class="field-error" aria-hidden="true"></p>
		</div>
		<div class="field">
			<label class="contact-label" for="nachricht">{t.message}</label>
			<textarea
				id="nachricht"
				rows="1"
				bind:value={draft.message}
				bind:this={messageInput}
				maxlength="5000"
				placeholder=" "
				required
			></textarea>
			<p class="field-error" aria-hidden="true"></p>
		</div>
		{@render notice?.()}
		<div class="form-actions">
			<button
				class="btn contact-submit"
				type="submit"
				disabled={sending}
				bind:this={submitButton}
			>
				{t.sendMessage}
			</button>
			<p class="form-help">
				{t.directEmail}<br>
				<a class="text-link" href={emailHref(t.emailSubject)}>{emailAddress}</a>
			</p>
		</div>
	</fieldset>
</form>

<style>
	.field {
		position: relative;
		padding-block-start: 1.25rem;
	}
	.field + .field {
		margin-top: 0.75rem;
	}
	.contact-label {
		position: absolute;
		inset-block-start: 1.25rem;
		inset-inline-start: 0;
		display: inline-flex;
		gap: 0.35em;
		font-size: var(--fs-meta);
		line-height: 1.5;
		color: var(--graphit);
		transform: translateY(0.625rem);
		transform-origin: left top;
		transition: transform var(--motion-duration-normal) var(--motion-ease-out);
	}
	.field:focus-within .contact-label,
	.field:has(:is(input, textarea):not(:placeholder-shown)) .contact-label {
		transform: translateY(-1rem) scale(0.9);
	}
	input,
	textarea {
		--field-padding-block: 0.375em;
		--field-border-width: 1px;
		display: block;
		width: 100%;
		min-height: var(--control-height-sm);
		font-family: var(--font);
		font-size: var(--fs-body);
		font-weight: 400;
		line-height: 1.5;
		color: var(--ink);
		background: transparent;
		border: 0;
		border-bottom: var(--field-border-width) solid var(--linie);
		border-radius: 0;
		padding: var(--field-padding-block) 0;
		transition: border-color var(--motion-duration-normal) var(--motion-ease);
	}
	:is(input, textarea):focus {
		outline: none;
		border-bottom-color: var(--ink);
		box-shadow: 0 1px 0 var(--ink);
	}
	:is(input, textarea)::placeholder {
		color: transparent;
	}
	textarea {
		field-sizing: content;
		resize: none;
		overflow-y: auto;
		min-height: max(
			var(--control-height-sm),
			calc(1lh + 2 * var(--field-padding-block) + var(--field-border-width))
		);
		max-height: calc(
			8lh +
			2 *
			var(--field-padding-block) +
			var(--field-border-width)
		);
	}
	fieldset {
		border: 0;
		padding: 0;
		margin: 0;
		min-width: 0;
	}
	.form-actions {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-areas: "submit" "email";
		align-items: center;
		gap: 1rem;
		margin-top: 0.75rem;
	}
	.btn.contact-submit {
		grid-area: submit;
		display: flex;
		min-block-size: var(--control-height-sm);
		padding: 0.5rem 1rem;
		background-color: var(--ink);
		color: var(--putz);
	}
	.btn.contact-submit:hover {
		background-color: var(--graphit);
	}
	.contact-submit:disabled {
		opacity: 0.5;
		pointer-events: none;
	}
	@media (min-width: 861px) {
		.form-actions {
			grid-template-columns: minmax(0, 1fr) auto;
			grid-template-areas: "email submit";
		}
	}
	.form-help {
		grid-area: email;
		margin: 0;
		overflow-wrap: anywhere;
		font-size: var(--fs-meta);
		line-height: 1.6;
		color: var(--graphit);
	}
	.form-help a {
		text-decoration: underline;
	}
	/* The live form reserves this slot for its field errors. */
	.field-error {
		min-block-size: 1lh;
		margin-top: 0.25rem;
		font-size: var(--fs-meta);
		line-height: 1.6;
	}
</style>
