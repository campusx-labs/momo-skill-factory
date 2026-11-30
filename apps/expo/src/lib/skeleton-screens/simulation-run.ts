import type {
	VideoOutcome,
	VideoSectionResponses,
} from "@momo/contracts/skeleton-screens";

export type SimulationRun = {
	id: string;
	resolvedThumbnails: Set<string>;
	consumeSection: (
		resource: keyof VideoSectionResponses,
		outcome: VideoOutcome,
	) => VideoOutcome;
};

/** Replay replaces the query identity, section attempts, and thumbnail cache together. */
export function createSimulationRun(previous?: SimulationRun): SimulationRun {
	const id = String(Math.max(Date.now(), Number(previous?.id ?? "0") + 1));
	const sectionAttempts = new Set<string>();

	return {
		id,
		resolvedThumbnails: new Set<string>(),
		consumeSection(resource, outcome) {
			if (outcome === "success") return outcome;
			const attempt = `${resource}:${outcome}`;
			if (sectionAttempts.has(attempt)) return "success";
			sectionAttempts.add(attempt);
			return outcome;
		},
	};
}

/** The feed gets a fresh attempt when the outcome setting or simulation run changes. */
export function createFeedAttempt(runId: string, outcome: VideoOutcome) {
	let consumed = false;
	return {
		runId,
		outcome,
		consume(): VideoOutcome {
			if (consumed) return "success";
			consumed = true;
			return outcome;
		},
	};
}
