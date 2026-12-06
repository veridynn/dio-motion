<script lang="ts">
	import { tick, untrack } from "svelte";
	import { fade } from "svelte/transition";
	import { copy } from "../../lib/i18n";
	import FailureNotice from "./FailureNotice.svelte";
	import type { ResultProps } from "./lab";
	import PrototypeForm from "./PrototypeForm.svelte";

	// Prototype "Flieger": the press throws a paper plane out of the send
	// button. It flies one loop on a dashed line and stays at the end of it as
	// a drawing; "Gesendet." is there from the first frame. A late failure
	// brings the plane back the way it came, and the form returns.
	let {
		phase,
		sentAt,
		draft = $bindable(),
		still,
		announce,
		onsend,
	}: ResultProps = $props();
	const t = copy.de;
	const flight = 900;
	// The line ends this far behind the plane.
	const gap = 20;

	let column: HTMLElement | undefined;
	let form: PrototypeForm | undefined;
	let notice = $state<FailureNotice>();
	let sent = $state(false);
	let failed = $state(false);
	let route = $state.raw({ w: 0, h: 0, d: "", length: 0 });
	let motions: Animation[] = [];
	let run = 0;

	// Out of the button to the left, up through one loop, on to the top right.
	function plot() {
		if (!column) return;
		const box = column.getBoundingClientRect();
		const button = form?.submitRect();
		const w = box.width;
		const h = box.height;
		const bx = button ? button.left + button.width / 2 - box.left : w * 0.8;
		const by = button ? button.top + button.height / 2 - box.top : h * 0.9;
		// The line crosses itself here; the loop stands above this point.
		const x = w * 0.4;
		const y = Math.min(h * 0.7, by - h * 0.14);
		const tall = Math.min(h * 0.32, y - h * 0.34, w * 0.42);
		const wide = tall * 0.44;
		const ex = w - 18;
		// The way out swings clear of the loop before it climbs.
		const away = Math.min(Math.max(w * 0.3, wide * 3.2), (ex - x) * 0.75);
		const climb = Math.min(h * 0.27, (ex - x) * 0.35);
		const ey = 22;
		// The line enters and leaves the crossing 18 degrees off level.
		const dx = 0.951;
		const dy = 0.309;
		const d = [
			`M${bx} ${by}`,
			`C${bx - w * 0.34} ${by + h * 0.02} ${x - w * 0.34 * dx} ${y + w * 0.34 * dy} ${x} ${y}`,
			`C${x + wide * 1.7} ${y - wide * 0.55} ${x + wide * 1.15} ${y - tall} ${x} ${y - tall}`,
			`C${x - wide * 1.15} ${y - tall} ${x - wide * 1.7} ${y - wide * 0.55} ${x} ${y}`,
			`C${x + away * dx} ${y + away * dy} ${ex - climb} ${ey + h * 0.32} ${ex} ${ey}`,
		].join("");
		const measure = document.createElementNS(
			"http://www.w3.org/2000/svg",
			"path",
		);
		measure.setAttribute("d", d);
		route = { w, h, d, length: measure.getTotalLength() };
	}

	function takeOff(sky: HTMLElement) {
		if (still) return;
		const timing: KeyframeAnimationOptions = {
			duration: flight,
			easing: "cubic-bezier(0.3, 0.45, 0.25, 1)",
			fill: "backwards",
		};
		const plane = sky.querySelector(".plane");
		const line = sky.querySelector(".reveal");
		if (!plane || !line) return;
		motions = [
			plane.animate({ offsetDistance: ["0%", "100%"] }, timing),
			line.animate({ strokeDashoffset: [route.length + gap, gap] }, timing),
		];
	}

	async function comeBack() {
		const mine = ++run;
		// Nose first on the way back, too.
		column
			?.querySelector<HTMLElement>(".plane")
			?.style.setProperty("offset-rotate", "reverse");
		for (const motion of motions) {
			motion.updatePlaybackRate(-3);
			motion.play();
		}
		await Promise.all(motions.map((motion) => motion.finished));
		if (mine === run) fail();
	}

	function fail() {
		sent = false;
		failed = true;
		if (announce === "focus") void tick().then(() => notice?.focus());
	}

	function react(next: ResultProps["phase"]) {
		run += 1;
		if (still) for (const motion of motions) motion.finish();
		if (next === "idle") {
			sent = failed = false;
		} else if (next === "error") {
			if (sent && !still && motions.length) void comeBack();
			else fail();
		} else if (!sent) {
			plot();
			motions = [];
			failed = false;
			sent = true;
		}
	}

	// Only a new phase or the motion switch starts something.
	$effect(() => {
		const next = phase;
		void still;
		untrack(() => react(next));
	});

	function present(heading: HTMLElement) {
		if (announce === "focus") heading.focus({ preventScroll: true });
	}
</script>

<svelte:window
	onresize={() => {
		if (sent) plot();
	}}
/>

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
	<div class="proto-form stack" bind:this={column}>
		<div class={["form", { "is-away": sent, "is-still": still }]} inert={sent}>
			<PrototypeForm bind:draft {onsend} notice={failure} bind:this={form} />
		</div>
		{#if sent}
			<div class="sky" use:takeOff>
				<svg class="line" aria-hidden="true" viewBox="0 0 {route.w} {route.h}">
					<defs>
						<mask id="flown" maskUnits="userSpaceOnUse">
							<path
								class="reveal"
								d={route.d}
								stroke-dasharray="{route.length} {route.length + 2 * gap}"
								stroke-dashoffset={gap}
							/>
						</mask>
					</defs>
					<path class="trail" d={route.d} mask="url(#flown)" />
				</svg>
				<svg
					class="plane"
					aria-hidden="true"
					viewBox="-17 -12 34 24"
					style:offset-path="path('{route.d}')"
				>
					<path class="wing" d="M15 0L-13 -9L-7 0Z" />
					<path class="wing is-under" d="M15 0L-7 0L-13 9Z" />
				</svg>
			</div>
			{#if phase !== "error"}
				<div class="sent" out:fade={{ duration: still ? 0 : 120 }}>
					<h2
						class="h-section"
						tabindex="-1"
						use:present
						in:fade={{ duration: still ? 0 : 200 }}
					>
						Gesendet.
					</h2>
					<p class="time" in:fade={{ duration: still ? 0 : 200, delay: 60 }}>
						{sentAt}
						Uhr
					</p>
				</div>
			{/if}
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
		transition: opacity 0.18s ease;
	}
	.form.is-away {
		opacity: 0;
	}
	.form.is-still {
		transition: none;
	}
	.sky {
		position: relative;
		pointer-events: none;
	}
	.line {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.reveal {
		fill: none;
		stroke: white;
		stroke-width: 8;
	}
	.trail {
		fill: none;
		stroke: var(--graphit);
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-dasharray: 5 8;
	}
	.plane {
		position: absolute;
		top: 0;
		left: 0;
		width: 34px;
		height: 24px;
		overflow: visible;
		offset-rotate: auto;
		offset-distance: 100%;
	}
	.wing {
		fill: var(--putz);
		stroke: var(--ink);
		stroke-width: 1.5;
		stroke-linejoin: round;
	}
	.wing.is-under {
		fill: color-mix(in srgb, var(--ink) 22%, var(--putz));
	}
	.sent {
		align-self: start;
		justify-self: start;
	}
	.sent h2:focus {
		outline: none;
	}
	.time {
		margin-top: 0.5rem;
		font-size: var(--fs-meta);
		color: var(--graphit);
	}
</style>
