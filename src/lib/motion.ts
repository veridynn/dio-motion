export interface SpringState {
	position: number;
	velocity: number;
}

// Critically damped spring, a = ω²·(target − position) − 2ω·velocity with
// ω = 2π / response, stepped with its exact solution so the path does not
// depend on the frame rate and never passes the target.
export function stepSpring(
	state: SpringState,
	target: number,
	dt: number,
	response = 0.75,
): SpringState {
	const omega = (2 * Math.PI) / response;
	// A tab that was in the background must not jump on its first frame back.
	const t = Math.min(dt, 1 / 30);
	const offset = state.position - target;
	const drift = state.velocity + omega * offset;
	const decay = Math.exp(-omega * t);
	return {
		position: target + (offset + drift * t) * decay,
		velocity: (drift - omega * (offset + drift * t)) * decay,
	};
}

export function springSettled(state: SpringState, target: number) {
	return (
		Math.abs(target - state.position) < 0.4 && Math.abs(state.velocity) < 12
	);
}

// Top offset of a message inside its stage: centred in the window, kept
// inside the stage.
export function messageOffset(
	viewportHeight: number,
	stageTop: number,
	stageHeight: number,
	messageHeight: number,
) {
	return Math.min(
		Math.max(viewportHeight / 2 - stageTop - messageHeight / 2, 0),
		Math.max(0, stageHeight - messageHeight),
	);
}
