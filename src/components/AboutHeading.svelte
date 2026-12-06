<script lang="ts">
	import { onMount } from "svelte";
	import { copy, type Locale } from "../lib/i18n";

	// Each word stands for `hold`; the change takes `change`. The cycle starts
	// `startDelay` after the heading stands fully in the upper 85 % of the window.
	const hold = 3000;
	const change = 1200;
	const startDelay = 2500;

	let { locale }: { locale: Locale } = $props();
	const t = $derived(copy[locale]);
	let heading: HTMLElement;
	let rolling = $state(false);
	let started = $state(false);
	let paused = $state(false);
	let hovered = $state(false);
	let current = $state(0);
	let leaving = $state(-1);
	const active = $derived(rolling && started && !paused && !hovered);

	onMount(() => {
		const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
		const respectMotion = () => {
			rolling = !reducedMotion.matches;
		};
		respectMotion();
		reducedMotion.addEventListener("change", respectMotion);
		let startTimer: ReturnType<typeof setTimeout>;
		const observer = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				observer.disconnect();
				startTimer = setTimeout(() => {
					started = true;
				}, startDelay);
			},
			{ rootMargin: "0px 0px -15% 0px", threshold: 1 },
		);
		observer.observe(heading);
		return () => {
			observer.disconnect();
			clearTimeout(startTimer);
			reducedMotion.removeEventListener("change", respectMotion);
		};
	});

	// A change that has begun always finishes; while resting, none starts.
	$effect(() => {
		if (!active) return;
		let timer = setTimeout(function roll() {
			leaving = current;
			current = (current + 1) % copy[locale].aboutWords.length;
			timer = setTimeout(roll, change + hold);
		}, hold);
		return () => clearTimeout(timer);
	});
</script>

<div class={["about-heading", { "is-rolling": rolling }]}>
	<h2
		class="h-sub"
		aria-label={`${t.aboutHeading} ${t.aboutWords.join(" ")}`}
		bind:this={heading}
		onpointerenter={(event) => {
			if (event.pointerType === "mouse") hovered = true;
		}}
		onpointerleave={() => {
			hovered = false;
		}}
		onpointerup={(event) => {
			if (event.pointerType !== "mouse") paused = !paused;
		}}
	>
		<span class="visual-heading" aria-hidden="true">
			<span class="prefix">{t.aboutHeading}</span>
			<span class="words" style:--word-change="{change}ms">
				{#each t.aboutWords as word, index (word)}
					<span
						class={[
							"word",
							{
								"is-current": index === current,
								"is-leaving": index === leaving,
							},
						]}
						>{word}</span
					>
				{/each}
			</span>
		</span>
	</h2>
	{#if rolling}
		<!-- The label carries the state, so no aria-pressed. -->
		<button
			class="pause"
			type="button"
			onclick={() => {
				paused = !paused;
			}}
		>
			{paused ? t.aboutResume : t.aboutPause}
		</button>
	{/if}
</div>

<style>
	.about-heading {
		position: relative;
	}
	.h-sub {
		line-height: 2;
	}
	.visual-heading {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: 0.3em;
	}
	.prefix {
		white-space: nowrap;
	}
	/* Without JavaScript or with reduced motion all three words stand side by
	   side. */
	.words {
		display: inline-flex;
		flex-wrap: wrap;
		column-gap: 0.3em;
		color: var(--akzent);
	}
	/* Rolling: the field is as wide as the longest word, so nothing jumps. The
	   word rolls up out of the line while the next rises from below; the mask
	   gives soft edges instead of a fade. */
	.is-rolling .words {
		display: inline-grid;
		overflow: hidden;
		mask-image: linear-gradient(
			to bottom,
			transparent 0,
			#000 30%,
			#000 78%,
			transparent 100%
		);
	}
	.is-rolling .word {
		grid-area: 1 / 1;
		transform: translateY(100%);
	}
	.is-rolling .word.is-current {
		transform: none;
		transition: transform var(--word-change) ease-in-out;
	}
	.is-rolling .word.is-leaving {
		transform: translateY(-100%);
		transition: transform var(--word-change) ease-in-out;
	}
	/* Shown on keyboard focus only; below the heading, outside the flow. */
	.pause {
		position: absolute;
		inset-block-start: 100%;
		inset-inline-start: 0;
		padding: 0.5rem 0;
		border: 0;
		background: none;
		font: inherit;
		font-weight: 600;
		font-size: var(--fs-label);
		letter-spacing: 0.2em;
		text-transform: uppercase;
		color: var(--graphit);
		cursor: pointer;
	}
	.pause:not(:focus-visible) {
		width: 1px;
		height: 1px;
		padding: 0;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
</style>
