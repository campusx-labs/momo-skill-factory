import type { VideoPage } from "@momo/contracts/skeleton-screens";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useState } from "react";
import type { LoadingSettings } from "@/constants/skeleton-screens/demo";
import {
	type VideoFilters,
	videoKeys,
} from "@/constants/skeleton-screens/query-keys";
import {
	createFeedAttempt,
	type SimulationRun,
} from "@/lib/skeleton-screens/simulation-run";
import { fetchVideoPage } from "@/lib/skeleton-screens/video-api";

export function useVideoFeed(
	filters: VideoFilters,
	settings: LoadingSettings,
	run: SimulationRun,
	enabled: boolean,
) {
	const [attempt, setAttempt] = useState(() =>
		createFeedAttempt(run.id, settings.outcome),
	);
	const currentAttempt =
		attempt.runId === run.id && attempt.outcome === settings.outcome
			? attempt
			: createFeedAttempt(run.id, settings.outcome);
	if (currentAttempt !== attempt) setAttempt(currentAttempt);

	const query = useInfiniteQuery({
		queryKey: videoKeys.feed(run.id, filters),
		enabled,
		initialPageParam: 0,
		getNextPageParam: (page: VideoPage) => page.nextPage,
		staleTime: 60_000,
		gcTime: 60_000,
		retry: false,
		queryFn: ({ pageParam, signal }) =>
			fetchVideoPage(
				filters,
				pageParam,
				{
					latency: settings.latency,
					images: settings.images,
					outcome: currentAttempt.consume(),
				},
				signal,
			),
	});

	return {
		...query,
		videos: query.data?.pages.flatMap((page) => page.videos) ?? [],
	};
}
