<script lang="ts">
	import { onMount } from "svelte";
	import { copy, type Locale } from "../lib/i18n";

	let { locale }: { locale: Locale } = $props();
	const t = $derived(copy[locale]);
	let ready = $state(false);

	onMount(() => {
		ready = true;
	});
</script>

<div class={["about-heading", { "is-ready": ready }]}>
	<h2 class="h-sub" aria-label={`${t.aboutHeading} ${t.aboutWords.join(" ")}`}>
		<span class="visual-heading" aria-hidden="true">
			<span class="prefix">{t.aboutHeading}</span>
			<span class="words">
				{#each t.aboutWords as word (word)}
					<span class="word">{word}</span>
				{/each}
			</span>
		</span>
	</h2>
</div>

<style>
	.visual-heading {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: 0.3em;
	}
	.prefix {
		white-space: nowrap;
	}
	.words {
		display: inline-flex;
		flex-wrap: wrap;
		column-gap: 0.3em;
	}
	.is-ready .words {
		display: inline-grid;
		overflow: hidden;
	}
	.is-ready .word {
		grid-area: 1 / 1;
		animation: word-rotate calc(var(--motion-duration-word) * 3)
			var(--motion-ease-out) infinite;
	}
	.is-ready .word:nth-child(2) {
		animation-delay: calc(var(--motion-duration-word) * -2);
	}
	.is-ready .word:nth-child(3) {
		animation-delay: calc(var(--motion-duration-word) * -1);
	}
	@keyframes word-rotate {
		0%,
		26.6667% {
			opacity: 1;
			transform: translateY(0);
		}
		33.3333% {
			opacity: 0;
			transform: translateY(100%);
		}
		33.3334%,
		93.3333% {
			opacity: 0;
			transform: translateY(-100%);
		}
		100% {
			opacity: 1;
			transform: translateY(0);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.is-ready .words {
			display: inline-flex;
			overflow: visible;
		}
		.is-ready .word {
			animation: none;
		}
	}
</style>
