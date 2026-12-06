<script lang="ts">
	import { emailAddress, emailHref } from "../../lib/contact";
	import { copy } from "../../lib/i18n";
	import type { Announce } from "./lab";

	// The failure inside the form, directly above the send button, which is
	// the retry.
	let { announce }: { announce: Announce } = $props();
	const t = copy.de;
	let notice: HTMLElement | undefined;

	export function focus() {
		notice?.focus({ preventScroll: true });
	}
</script>

<p
	class="notice"
	tabindex="-1"
	role={announce === "alert" ? "alert" : undefined}
	bind:this={notice}
>
	<strong>{t.formError}</strong>
	{t.formErrorLead[0]}<a class="text-link" href={emailHref(t.emailSubject)}
		>{emailAddress}</a
	>{t.formErrorLead[1]}{t.formErrorLead[2]}{t.formErrorLead[3]}
</p>

<style>
	.notice {
		margin-block: 0.25rem 1rem;
		font-size: var(--fs-meta);
		line-height: 1.6;
		color: var(--graphit);
	}
	.notice:focus {
		outline: none;
	}
	.notice strong {
		font-weight: 600;
		color: var(--error);
	}
	.notice .text-link {
		text-decoration: underline;
	}
</style>
