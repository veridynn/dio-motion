<script lang="ts">
	import { tick } from "svelte";
	import { fade } from "svelte/transition";
	import { emailAddress, emailHref } from "../../lib/contact";
	import { copy } from "../../lib/i18n";
	import { messageOffset } from "../../lib/motion";
	import type { ResultProps } from "./lab";
	import PrototypeForm from "./PrototypeForm.svelte";

	// Prototype 1: what ContactSection.svelte does today.
	let {
		phase,
		draft = $bindable(),
		still,
		announce,
		onsend,
		onretry,
	}: ResultProps = $props();
	const t = copy.de;
	const leave = $derived(still ? 0 : 350);
	const arrive = $derived(still ? 0 : 700);
	const result = $derived(
		phase === "success" || phase === "error" ? phase : undefined,
	);
	let form: PrototypeForm | undefined;

	function present(message: HTMLElement) {
		const stage = message.parentElement;
		if (!stage) return;
		const { top, height } = stage.getBoundingClientRect();
		message.style.marginTop = `${messageOffset(
			window.innerHeight,
			top,
			height,
			message.offsetHeight,
		)}px`;
		if (announce === "focus")
			message.querySelector("h2")?.focus({ preventScroll: true });
	}

	async function retry() {
		onretry();
		await tick();
		form?.focusSubmit();
	}
</script>

<div
	class={["proto-layout", { "is-away": result, "is-still": still }]}
	inert={!!result}
>
	<div class="proto-intro">
		<h2 class="h-section" id="contact-heading">{t.ready}</h2>
		<p class="lead">{t.contactLead}</p>
	</div>
	<div class="proto-form">
		<PrototypeForm
			bind:draft
			sending={phase === "sending"}
			{onsend}
			bind:this={form}
		/>
	</div>
</div>
{#key result}
	{#if result}
		<div
			class="message"
			role={announce === "alert" ? "alert" : undefined}
			use:present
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
						class="text-link retry"
						type="button"
						onclick={retry}
					>
						{t.formErrorLead[2]}
					</button>{t.formErrorLead[3]}
				</p>
			{/if}
		</div>
	{/if}
{/key}

<style>
	.proto-layout {
		transition: opacity 0.7s ease 0.35s;
	}
	.proto-layout.is-away {
		opacity: 0;
		transition: opacity 0.35s ease;
	}
	.proto-layout.is-still {
		transition: none;
	}
	.message {
		align-self: start;
		text-align: center;
	}
	.message .lead {
		max-width: 34rem;
		margin: var(--stack) auto 0;
	}
	.message h2:focus {
		outline: none;
	}
	.message .text-link {
		text-decoration: underline;
	}
	.retry {
		padding: 0;
		border: 0;
		background: none;
		font: inherit;
		cursor: pointer;
	}
</style>
