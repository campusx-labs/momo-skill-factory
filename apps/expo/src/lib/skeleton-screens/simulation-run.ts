export type SimulationRun = {
	id: string;
	resolvedThumbnails: Set<string>;
	completedOutcomes: Set<string>;
};

/** Replay replaces the query identity, section attempts, and thumbnail cache together. */
export function createSimulationRun(previous?: SimulationRun): SimulationRun {
	const id = String(Math.max(Date.now(), Number(previous?.id ?? "0") + 1));
	return {
		id,
		resolvedThumbnails: new Set(),
		completedOutcomes: new Set(),
	};
}
