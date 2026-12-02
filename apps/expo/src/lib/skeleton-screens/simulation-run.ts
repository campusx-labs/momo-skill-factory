export type SimulationRun = {
	id: string;
	resolvedThumbnails: Set<string>;
	completedOutcomes: Set<string>;
};

/** Replay resets the query identity, completed feed and section Error/Empty outcomes, and thumbnail cache. */
export function createSimulationRun(previous?: SimulationRun): SimulationRun {
	const id = String(Math.max(Date.now(), Number(previous?.id ?? "0") + 1));
	return {
		id,
		resolvedThumbnails: new Set(),
		completedOutcomes: new Set(),
	};
}
