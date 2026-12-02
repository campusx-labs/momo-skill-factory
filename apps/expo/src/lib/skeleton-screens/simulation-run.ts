export type SimulationRun = {
	id: string;
	resolvedThumbnails: Set<string>;
	completedOutcomes: Set<string>;
};

/**
 * One play-through of the loading simulation. Replay creates a new run, which
 * resets query keys, remembered thumbnail delays, and one-time Error/Empty outcomes.
 */
export function createSimulationRun(previous?: SimulationRun): SimulationRun {
	const id = String(Math.max(Date.now(), Number(previous?.id ?? "0") + 1));
	return {
		id,
		resolvedThumbnails: new Set(),
		completedOutcomes: new Set(),
	};
}
