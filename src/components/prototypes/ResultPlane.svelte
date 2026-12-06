<script lang="ts">
	import { onDestroy, tick, untrack } from "svelte";
	import { fade } from "svelte/transition";
	import { copy } from "../../lib/i18n";
	import FailureNotice from "./FailureNotice.svelte";
	import type { ResultProps } from "./lab";
	import PrototypeForm from "./PrototypeForm.svelte";

	// Prototype 3: a paper plane leaves the send button and flies a dashed line
	// with a loop. The loop carries the wait: the plane circles until the
	// provider answers. A failure rewinds the flight and the form returns.
	let {
		phase,
		draft = $bindable(),
		still,
		announce,
		onsend,
	}: ResultProps = $props();
	const t = copy.de;
	// The shortest flight, start to landing, in milliseconds.
	const flight = 1100;
	const rewind = 1.6;
	const circling = 0.6;

	let column: HTMLElement | undefined;
	let form: PrototypeForm | undefined;
	let notice = $state<FailureNotice>();
	const measure = document.createElementNS(
		"http://www.w3.org/2000/svg",
		"path",
	);
	let size = $state({ w: 0, h: 0 });
	let path = $state("");
	let marks = $state.raw({ loopStart: 0, loopEnd: 0, total: 0 });
	// Distance flown along the path, and how much of the line is drawn.
	let flown = $state(0);
	let drawn = $state(0);
	let away = $state(false);
	let landed = $state(false);
	let failed = $state(false);
	let circuits = 0;
	let launched = 0;
	let last = 0;
	let frame = 0;

	const plane = $derived.by(() => {
		if (!path) return { x: 0, y: 0, angle: 0 };
		const at = measure.getPointAtLength(flown);
		const before = measure.getPointAtLength(Math.max(0, flown - 1));
		const after = measure.getPointAtLength(Math.min(marks.total, flown + 1));
		return {
			x: at.x,
			y: at.y,
			angle:
				(Math.atan2(after.y - before.y, after.x - before.x) * 180) / Math.PI,
		};
	});

	function length(d: string) {
		measure.setAttribute("d", d);
		return measure.getTotalLength();
	}

	// From the send button to the left, back into a loop, then up and out to
	// the right: all inside the form's column.
	function plot() {
		if (!column) return;
		const box = column.getBoundingClientRect();
		const button = form?.submitRect();
		const w = box.width;
		const h = box.height;
		const bx = button ? button.left + button.width / 2 - box.left : w * 0.8;
		const by = button ? button.top + button.height / 2 - box.top : h * 0.9;
		const r = Math.min(w, h) * 0.13;
		const k = r * 0.5523;
		const cx = w * 0.48;
		const cy = h * 0.42;
		const ay = cy + r;
		const qx = w * 0.12;
		const qy = Math.min(by - h * 0.1, h * 0.7);
		const ex = w - 28;
		const ey = 26;
		const out = `M${bx} ${by}C${bx - w * 0.3} ${by} ${qx} ${Math.min(qy + h * 0.2, by)} ${qx} ${qy}C${qx} ${qy - h * 0.1} ${cx - w * 0.16} ${ay} ${cx} ${ay}`;
		const loop = `C${cx + k} ${ay} ${cx + r} ${cy + k} ${cx + r} ${cy}C${cx + r} ${cy - k} ${cx + k} ${cy - r} ${cx} ${cy - r}C${cx - k} ${cy - r} ${cx - r} ${cy - k} ${cx - r} ${cy}C${cx - r} ${cy + k} ${cx - k} ${ay} ${cx} ${ay}`;
		const home = `C${cx + w * 0.2} ${ay} ${ex - w * 0.1} ${ey + h * 0.25} ${ex} ${ey}`;
		marks = {
			loopStart: length(out),
			loopEnd: length(out + loop),
			total: length(out + loop + home),
		};
		size = { w, h };
		path = out + loop + home;
	}

	function fly() {
		cancelAnimationFrame(frame);
		last = performance.now();
		frame = requestAnimationFrame(step);
	}

	function step(now: number) {
		// A tab that was in the background must not jump on its first frame back.
		const dt = Math.min(now - last, 50);
		last = now;
		const speed = marks.total / flight;
		if (phase === "error") {
			flown = Math.max(0, flown - speed * rewind * dt);
			drawn = flown;
			if (flown === 0) return fail();
		} else {
			const start = Math.min(1, 0.35 + (now - launched) / 200);
			const end =
				phase === "success"
					? Math.min(1, Math.max(0.3, (marks.total - flown) / 80))
					: 1;
			const hold = circuits > 0 ? circling : 1;
			flown += speed * start * end * hold * dt;
			if (phase === "sending" && flown >= marks.loopEnd) {
				flown -= marks.loopEnd - marks.loopStart;
				circuits += 1;
			}
			if (phase === "success" && flown >= marks.loopEnd) landed = true;
			flown = Math.min(flown, marks.total);
			drawn = Math.max(drawn, flown);
			if (flown === marks.total) return;
		}
		frame = requestAnimationFrame(step);
	}

	function launch() {
		plot();
		flown = drawn = circuits = 0;
		launched = performance.now();
		away = true;
		failed = landed = false;
		fly();
	}

	function fail() {
		cancelAnimationFrame(frame);
		flown = drawn = 0;
		away = landed = false;
		failed = true;
		if (announce === "focus") void tick().then(() => notice?.focus());
	}

	function rest() {
		plot();
		flown = drawn = marks.total;
		away = landed = true;
		failed = false;
	}

	function react(next: ResultProps["phase"]) {
		if (next === "idle") {
			cancelAnimationFrame(frame);
			flown = drawn = 0;
			away = landed = failed = false;
		} else if (next === "sending") {
			if (still) {
				// Without motion the dimmed button carries the wait.
				cancelAnimationFrame(frame);
				flown = drawn = 0;
				away = false;
			} else if (!away) launch();
		} else if (next === "success") {
			if (still) rest();
			else if (!away) launch();
		} else if (still || !away) {
			fail();
		} else {
			landed = false;
			fly();
		}
	}

	// Only a new phase or the motion switch starts something; the flight's own
	// state must not restart it.
	$effect(() => {
		const next = phase;
		void still;
		untrack(() => react(next));
	});
	onDestroy(() => cancelAnimationFrame(frame));

	function present(heading: HTMLElement) {
		if (announce === "focus") heading.focus({ preventScroll: true });
	}
</script>

<svelte:window
	onresize={() => {
		if (landed && flown === marks.total) rest();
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
		<div class={["form", { "is-away": away, "is-still": still }]} inert={away}>
			<PrototypeForm
				bind:draft
				sending={still && phase === "sending"}
				{onsend}
				notice={failure}
				bind:this={form}
			/>
		</div>
		{#if away}
			<svg
				class="sky"
				viewBox="0 0 {size.w} {size.h}"
				preserveAspectRatio="none"
				aria-hidden="true"
			>
				<defs>
					<mask id="flown" maskUnits="userSpaceOnUse">
						<path
							d={path}
							fill="none"
							stroke="white"
							stroke-width="8"
							stroke-dasharray={marks.total}
							stroke-dashoffset={marks.total - drawn}
						/>
					</mask>
				</defs>
				<path class="trail" d={path} mask="url(#flown)" />
				<g
					class="plane"
					transform="translate({plane.x} {plane.y}) rotate({plane.angle})"
					opacity={Math.min(1, flown / 24)}
				>
					<path d="M13 0L-10 -8L-5 0L-10 8Z" />
					<path d="M-5 0H13" />
				</g>
			</svg>
		{/if}
		{#if landed}
			<h2
				class="h-section arrived"
				tabindex="-1"
				use:present
				in:fade={{ duration: still ? 0 : 300 }}
				out:fade={{ duration: still ? 0 : 150 }}
			>
				{t.formSuccess}
			</h2>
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
		transition: opacity 0.3s ease;
	}
	.form.is-away {
		opacity: 0;
	}
	.form.is-still {
		transition: none;
	}
	.sky {
		width: 100%;
		height: 100%;
		overflow: visible;
		pointer-events: none;
	}
	.trail {
		fill: none;
		stroke: var(--graphit);
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-dasharray: 4 7;
	}
	.plane path {
		fill: var(--putz);
		stroke: var(--ink);
		stroke-width: 1.5;
		stroke-linejoin: round;
		stroke-linecap: round;
	}
	.arrived {
		align-self: start;
		justify-self: start;
	}
	.arrived:focus {
		outline: none;
	}
</style>
