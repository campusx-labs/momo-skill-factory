import type { VideoSectionResponses } from "@momo/contracts/skeleton-screens";
import { type UseQueryResult, useQuery } from "@tanstack/react-query";
import { fetchVideoSection } from "@/api/skeleton-screens/video-api";
import type {
	LoadingSettings,
	SectionTarget,
} from "@/constants/skeleton-screens/demo";
import { videoKeys } from "@/constants/skeleton-screens/query-keys";
import type { SimulationRun } from "@/lib/skeleton-screens/simulation-run";

type VideoResource = keyof VideoSectionResponses;

export type SectionOptions = {
	settings: LoadingSettings;
	run: SimulationRun;
	online: boolean;
};

/** The section query state that SectionState renders and retries. */
export type VideoSectionQuery = Pick<
	UseQueryResult<unknown>,
	"data" | "isPending" | "isError" | "isFetching" | "fetchStatus" | "refetch"
>;

function sectionOf(resource: VideoResource): Exclude<SectionTarget, "all"> {
	if (resource === "channels" || resource === "shorts") return resource;
	if (resource.startsWith("channels/")) return "profile";
	return resource.startsWith("details/") ? "details" : "comments";
}

export function useVideoSection<K extends VideoResource>(
	resource: K,
	{ settings, run, online }: SectionOptions,
) {
	const section = sectionOf(resource);
	const targeted =
		settings.sectionTarget === "all" || settings.sectionTarget === section;
	return useQuery({
		queryKey: videoKeys.section(run.id, resource),
		enabled: online,
		staleTime: 60_000,
		gcTime: 60_000,
		retry: false,
		queryFn: ({ signal }) =>
			fetchVideoSection(
				resource,
				{
					latency:
						section === "details" ? settings.latency : settings.sectionLatency,
					images: settings.images,
					outcome: targeted ? settings.sectionOutcome : "success",
					run,
				},
				signal,
			),
	});
}
