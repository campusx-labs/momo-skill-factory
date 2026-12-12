import type {
	Channel,
	ImageScenario,
	Video,
	VideoCategory,
	VideoComment,
	VideoDetails,
	VideoLatency,
	VideoOutcome,
	VideoPage,
	VideoSectionResponses,
	VideoThumbnail,
} from "@momo/contracts/skeleton-screens";
import { getApiUrl } from "@/api/api-url";
import { requestJson } from "@/api/request-json";
import { artwork, channelAvatars } from "@/constants/skeleton-screens/artwork";
import { categories } from "@/constants/skeleton-screens/demo";
import type { VideoFilters } from "@/constants/skeleton-screens/query-keys";
import type { SimulationRun } from "@/lib/skeleton-screens/simulation-run";

type Simulation = {
	latency: VideoLatency;
	images: ImageScenario;
	outcome: VideoOutcome;
	run: SimulationRun;
};

const videoCategories: readonly VideoCategory[] = categories.filter(
	(value) => value !== "All",
);

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isCount(value: unknown): value is number {
	return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function isThumbnail(value: unknown): value is VideoThumbnail {
	return (
		isRecord(value) &&
		typeof value.artworkId === "string" &&
		Object.hasOwn(artwork, value.artworkId) &&
		isCount(value.delayMs) &&
		value.delayMs <= 4000 &&
		typeof value.failed === "boolean"
	);
}

function isVideo(value: unknown): value is Video {
	return (
		isRecord(value) &&
		typeof value.id === "string" &&
		typeof value.title === "string" &&
		typeof value.channel === "string" &&
		typeof value.channelAvatarId === "string" &&
		Object.hasOwn(channelAvatars, value.channelAvatarId) &&
		typeof value.views === "string" &&
		typeof value.age === "string" &&
		typeof value.duration === "string" &&
		videoCategories.some((category) => category === value.category) &&
		typeof value.subscribed === "boolean" &&
		isThumbnail(value.thumbnail)
	);
}

function isChannel(value: unknown): value is Channel {
	return (
		isRecord(value) &&
		typeof value.id === "string" &&
		typeof value.name === "string" &&
		isCount(value.videoCount) &&
		isVideo(value.featuredVideo)
	);
}

function isDetails(value: unknown): value is VideoDetails {
	return isRecord(value) && typeof value.description === "string";
}

function isComment(value: unknown): value is VideoComment {
	return (
		isRecord(value) &&
		typeof value.id === "string" &&
		typeof value.author === "string" &&
		typeof value.text === "string"
	);
}

async function fetchResource(
	resource: "feed" | keyof VideoSectionResponses,
	{ latency, images, outcome: requestedOutcome, run }: Simulation,
	params: Record<string, string>,
	signal: AbortSignal,
) {
	const attempt = `${resource}:${requestedOutcome}`;
	const outcome = run.completedOutcomes.has(attempt)
		? "success"
		: requestedOutcome;
	const search = new URLSearchParams({
		...params,
		images,
		outcome,
		latency: String(latency),
	});
	const path = resource === "feed" ? "" : `/${resource}`;
	const { response, body } = await requestJson(
		`${getApiUrl()}/api/youtube/videos${path}?${search}`,
		{ signal },
	);
	// Count Error/Empty only after its response arrives so cancellation leaves it available.
	if (
		!signal.aborted &&
		((outcome === "empty" && response.ok) ||
			(outcome === "error" && response.status === 503))
	) {
		run.completedOutcomes.add(attempt);
	}
	if (!response.ok)
		throw new Error("Couldn't load this section. Please try again.");
	return body;
}

export async function fetchVideoPage(
	filters: VideoFilters,
	page: number,
	simulation: Simulation,
	signal: AbortSignal,
): Promise<VideoPage> {
	const body = await fetchResource(
		"feed",
		simulation,
		{
			...filters,
			subscriptions: String(filters.subscriptions),
			page: String(page),
		},
		signal,
	);
	if (
		!isRecord(body) ||
		!Array.isArray(body.videos) ||
		body.videos.length > 6 ||
		!body.videos.every(isVideo) ||
		!(body.nextPage === null || (body.nextPage === page + 1 && page < 3))
	) {
		throw new Error("Unexpected video feed response. Please try again.");
	}
	return { videos: body.videos, nextPage: body.nextPage };
}

export async function fetchVideoSection<K extends keyof VideoSectionResponses>(
	resource: K,
	simulation: Simulation,
	signal: AbortSignal,
): Promise<VideoSectionResponses[K]> {
	const body = await fetchResource(resource, simulation, {}, signal);
	const valid =
		resource === "channels"
			? Array.isArray(body) && body.every(isChannel)
			: resource === "shorts"
				? Array.isArray(body) && body.every(isVideo)
				: resource.startsWith("channels/")
					? body === null || isChannel(body)
					: resource.startsWith("details/")
						? body === null || isDetails(body)
						: Array.isArray(body) && body.every(isComment);
	if (!valid)
		throw new Error("Unexpected video section response. Please try again.");
	// Each resource branch validates its matching contract before it enters the query cache.
	return body as VideoSectionResponses[K];
}
