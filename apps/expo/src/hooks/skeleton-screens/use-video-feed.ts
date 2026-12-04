import type { VideoPage } from "@momo/contracts/skeleton-screens";
import {
	useInfiniteQuery,
	useIsFetching,
	useQueryClient,
} from "@tanstack/react-query";
import { fetchVideoPage } from "@/api/skeleton-screens/video-api";
import type { LoadingSettings } from "@/constants/skeleton-screens/demo";
import {
	type VideoFilters,
	videoKeys,
} from "@/constants/skeleton-screens/query-keys";
import type { SimulationRun } from "@/lib/skeleton-screens/simulation-run";

export function useVideoFeed(
	filters: VideoFilters,
	settings: LoadingSettings,
	run: SimulationRun,
	enabled: boolean,
) {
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
					outcome: settings.outcome,
					run,
				},
				signal,
			),
	});

	return {
		...query,
		videos: query.data?.pages.flatMap((page) => page.videos) ?? [],
		/** Refetches the feed without restarting a request already in flight. */
		refresh: () => query.refetch({ cancelRefetch: false }),
		/** Loads the next page unless the feed is already fetching. */
		loadMore: () => {
			if (!query.isFetching) void query.fetchNextPage({ cancelRefetch: false });
		},
	};
}

/** Tracks and refreshes one simulation run's section queries, and cancels its feeds. */
export function useVideoSections(run: SimulationRun) {
	const client = useQueryClient();
	const sectionFetching = useIsFetching({
		queryKey: videoKeys.sections(run.id),
	});

	return {
		sectionFetching,
		/** Refetches mounted sections without restarting requests in flight. */
		refreshSections: () =>
			client.refetchQueries(
				{ queryKey: videoKeys.sections(run.id), type: "active" },
				{ cancelRefetch: false },
			),
		cancelFeeds: () =>
			client.cancelQueries({ queryKey: videoKeys.feeds(run.id) }),
	};
}
