import assert from "node:assert/strict";
import { springSettled, stepSpring } from "../src/lib/motion.ts";

for (const [from, to] of [
	[0, 1000],
	[1000, 0],
]) {
	const direction = Math.sign(to - from);
	let state = { position: from, velocity: 0 };
	let frames = 0;
	while (!springSettled(state, to)) {
		const next = stepSpring(state, to, 1 / 60);
		assert.ok(
			(to - next.position) * direction >= 0,
			`The spring from ${from} to ${to} never passes its target`,
		);
		assert.ok(
			(next.position - state.position) * direction >= 0,
			`The spring from ${from} to ${to} never moves backwards`,
		);
		state = next;
		frames += 1;
		assert.ok(frames <= 120, `The spring from ${from} to ${to} settles in 2s`);
	}
	assert.ok(frames > 30, "The spring takes visible time instead of jumping");
}

const start = { position: 0, velocity: 0 };
assert.deepEqual(
	stepSpring(start, 1000, 1),
	stepSpring(start, 1000, 1 / 30),
	"A long frame gap moves the spring no further than one slow frame",
);
assert.equal(
	springSettled({ position: 999.7, velocity: 20 }, 1000),
	false,
	"A spring that is close but still fast keeps running",
);

console.log("Spring steps, settling and frame gaps passed");
