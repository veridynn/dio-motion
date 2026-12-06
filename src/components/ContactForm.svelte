<script lang="ts">
	import { type } from "arktype";
	import { Button, Label } from "bits-ui";
	import { onMount, tick } from "svelte";
	import {
		type ContactInput,
		contactSchema,
		emailAddress,
		emailHref,
		formCodeSchema,
		sendContact,
	} from "../lib/contact";
	import { copy, type Locale } from "../lib/i18n";

	let {
		locale,
		formCode = "",
		preview = false,
		onresult,
	}: {
		locale: Locale;
		formCode?: string;
		preview?: boolean;
		onresult: (result: "success" | "error") => void;
	} = $props();
	const t = $derived(copy[locale]);
	const configured = $derived(formCodeSchema.allows(formCode));
	let ready = $state(false);
	let name = $state("");
	let email = $state("");
	let message = $state("");
	let messageInput: HTMLTextAreaElement | undefined;
	let submitArea: HTMLElement | undefined;
	let busy = $state(false);
	let errors = $state<Partial<Record<keyof ContactInput, boolean>>>({});

	onMount(() => {
		// Earlier versions kept unsent input here.
		try {
			localStorage.removeItem("dio-motion.contact-draft");
		} catch {
			// Storage can be blocked; there is nothing to remove then.
		}
		ready = true;
		void tick().then(resizeMessage);
	});

	export function focusSubmit() {
		submitArea?.querySelector("button")?.focus({ preventScroll: true });
	}

	function accept() {
		name = email = message = "";
		onresult("success");
		void tick().then(resizeMessage);
	}

	function resizeMessage() {
		if (!messageInput || CSS.supports("field-sizing", "content")) return;
		messageInput.style.height = "auto";
		messageInput.style.height = `${messageInput.scrollHeight + messageInput.offsetHeight - messageInput.clientHeight}px`;
	}

	function shake(element: HTMLElement) {
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		for (const animation of element.getAnimations()) {
			if (animation.id === "contact-error") animation.cancel();
		}
		const motion = getComputedStyle(element);
		const duration = motion.getPropertyValue("--motion-duration-normal").trim();
		element.animate(
			[0, -5, 5, -3, 3, 0].map((x) => ({ transform: `translateX(${x}px)` })),
			{
				duration:
					Number.parseFloat(duration) * (duration.endsWith("ms") ? 1 : 1000),
				easing: motion.getPropertyValue("--motion-ease-out").trim(),
				id: "contact-error",
			},
		);
	}

	function checkLimit(
		event: Event & { currentTarget: HTMLInputElement | HTMLTextAreaElement },
	) {
		const input = event.currentTarget;
		if (!(event instanceof InputEvent)) return;
		const action = event;
		if (action.isComposing || !action.inputType.startsWith("insert")) return;
		const selected = (input.selectionEnd ?? 0) - (input.selectionStart ?? 0);
		const inserted =
			action.data?.length ??
			action.dataTransfer?.getData("text/plain").length ??
			1;
		if (
			event.type === "input"
				? input.value.length >= input.maxLength
				: input.value.length - selected + inserted > input.maxLength
		) {
			shake(input);
		}
	}

	function validateField(
		field: keyof ContactInput,
		input: HTMLInputElement | HTMLTextAreaElement,
		clearOnly = false,
	) {
		if (clearOnly && !errors[field]) return;
		const result = contactSchema({
			name,
			email,
			message,
			[field]: input.value,
		});
		errors[field] = result instanceof type.errors && !!result.byPath[field];
		if (errors[field] && !clearOnly) shake(input);
	}

	function handleInput(
		field: keyof ContactInput,
		event: Event & { currentTarget: HTMLInputElement | HTMLTextAreaElement },
	) {
		validateField(field, event.currentTarget, true);
		checkLimit(event);
		if (field === "message") resizeMessage();
	}

	async function submit(
		event: SubmitEvent & { currentTarget: HTMLFormElement },
	) {
		event.preventDefault();
		const form = event.currentTarget;
		if (busy) return;
		errors = {};
		const fields = contactSchema({ name, email, message });
		if (fields instanceof type.errors) {
			errors = {
				name: !!fields.byPath.name,
				email: !!fields.byPath.email,
				message: !!fields.byPath.message,
			};
			await tick();
			for (const input of form.querySelectorAll<HTMLElement>(
				'[aria-invalid="true"]',
			))
				shake(input);
			form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
			return;
		}
		if (!configured) {
			// A preview has no form code: it shows the result without sending.
			// Without a code in production nothing can arrive.
			if (
				preview &&
				new URLSearchParams(location.search).get("form") !== "error"
			) {
				accept();
			} else {
				onresult("error");
			}
			return;
		}
		busy = true;
		try {
			const honeypot = new FormData(form).get("_gotcha");
			await sendContact(
				fields,
				formCode,
				t.emailSubject,
				locale,
				type("string").assert(honeypot),
			);
			accept();
		} catch {
			onresult("error");
		} finally {
			busy = false;
		}
	}
</script>

<svelte:window onresize={resizeMessage} />

<form
	novalidate={ready}
	action={configured ? `https://form.taxi/s/${formCode}` : undefined}
	method="post"
	aria-busy={busy}
	onsubmit={submit}
>
	<input type="hidden" name="_subject" value={t.emailSubject}>
	<input type="hidden" name="_lang" value={locale}>
	<div hidden aria-hidden="true">
		<input type="text" name="_gotcha" tabindex="-1" autocomplete="off">
	</div>
	<fieldset disabled={busy || (!ready && !configured)}>
		<div class="field">
			<Label.Root class="contact-label" for="name">
				<span>{t.name}</span>
				<span>{t.optional}</span>
			</Label.Root>
			<input
				id="name"
				name="name"
				type="text"
				bind:value={name}
				autocomplete="name"
				placeholder=" "
				maxlength="100"
				onblur={(event) => validateField("name", event.currentTarget)}
				oninput={(event) => handleInput("name", event)}
				onbeforeinput={checkLimit}
				aria-invalid={errors.name || undefined}
			>
			<p class="field-error" id="name-error" aria-live="polite"></p>
		</div>
		<div class="field">
			<Label.Root class="contact-label" for="email">{t.email}</Label.Root>
			<input
				id="email"
				name="email"
				type="email"
				bind:value={email}
				autocomplete="email"
				placeholder=" "
				maxlength="254"
				onblur={(event) => validateField("email", event.currentTarget)}
				oninput={(event) => handleInput("email", event)}
				onbeforeinput={checkLimit}
				required
				aria-invalid={errors.email || undefined}
				aria-describedby={errors.email ? "email-error" : undefined}
			>
			<p class="field-error" id="email-error" aria-live="polite">
				<span class="error-space" aria-hidden="true">{t.emailError}</span>
				<span>{errors.email ? t.emailError : ""}</span>
			</p>
		</div>
		<div class="field">
			<Label.Root class="contact-label" for="nachricht">{t.message}</Label.Root>
			<textarea
				id="nachricht"
				name="message"
				rows="1"
				bind:value={message}
				bind:this={messageInput}
				maxlength="5000"
				placeholder=" "
				onblur={(event) => validateField("message", event.currentTarget)}
				oninput={(event) => handleInput("message", event)}
				onbeforeinput={checkLimit}
				required
				aria-invalid={errors.message || undefined}
				aria-describedby={errors.message ? "message-error" : undefined}
			></textarea>
			<p class="field-error" id="message-error" aria-live="polite">
				<span class="error-space" aria-hidden="true">{t.messageError}</span>
				<span>{errors.message ? t.messageError : ""}</span>
			</p>
		</div>
		<div class="form-actions" bind:this={submitArea}>
			<Button.Root class="btn contact-submit" type="submit" disabled={busy}
				>{t.sendMessage}</Button.Root
			>
			<p class="form-help">
				{t.directEmail}<br>
				<a class="text-link" href={emailHref(t.emailSubject)}>{emailAddress}</a>
			</p>
		</div>
	</fieldset>
</form>

<style>
	form {
		--error-gap: 0.25rem;
	}
	.field {
		position: relative;
		padding-block-start: 1.25rem;
	}
	.field + .field {
		margin-top: 0.75rem;
	}
	/* The label rests in the empty field and moves above it once the field
	   has focus or a value. */
	:global(.contact-label) {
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
	.field:focus-within :global(.contact-label),
	.field:has(:is(input, textarea):not(:placeholder-shown))
		:global(.contact-label),
	.field:has(input:autofill) :global(.contact-label),
	.field:has(input:-webkit-autofill) :global(.contact-label) {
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
	/* The underline doubles to 2px: the field's own focus mark. */
	:is(input, textarea):focus {
		outline: none;
		border-bottom-color: var(--ink);
		box-shadow: 0 1px 0 var(--ink);
	}
	:is(input, textarea)[aria-invalid="true"] {
		border-bottom-color: var(--error);
		box-shadow: 0 1px 0 var(--error);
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
	:global(.btn.contact-submit) {
		grid-area: submit;
		display: flex;
		min-block-size: var(--control-height-sm);
		padding: 0.5rem 1rem;
		background-color: var(--ink);
		color: var(--putz);
	}
	:global(.btn.contact-submit:hover) {
		background-color: var(--graphit);
	}
	:global(.contact-submit:disabled) {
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
	/* The address is the way out when the form fails: always underlined. */
	.form-help a {
		text-decoration: underline;
	}
	.field-error {
		display: grid;
		min-block-size: 1lh;
		margin-top: var(--error-gap);
		font-size: var(--fs-meta);
		line-height: 1.6;
		color: var(--error);
	}
	.field-error > span {
		grid-area: 1 / 1;
	}
	.error-space {
		visibility: hidden;
	}
</style>
