import { setTimeout as delay } from "node:timers/promises";
import type {
	Channel,
	ImageScenario,
	Video,
	VideoCategory,
	VideoOutcome,
	VideoPage,
} from "@momo/contracts/skeleton-screens";
import { type Response, Router } from "express";
import {
	findVideo,
	getShorts,
	getVideoComments,
	getVideoDetails,
	type VideoFixture,
	videos,
} from "./data";

const MAX_ACTIVE_REQUESTS = 100;
const PAGE_SIZE = 6;

const imageDelays = [0, 700, 2200, 4000, 1200];
const categories: readonly VideoCategory[] = [
	"All",
	"Gaming",
	"Tech",
	"Learning",
	"Entertainment",
	"Music",
	"Nature",
	"Travel",
];

function isImageScenario(value: unknown): value is ImageScenario {
	return (
		value === "fast" ||
		value === "slow" ||
		value === "mixed" ||
		value === "failure"
	);
}

function isOutcome(value: unknown): value is VideoOutcome {
	return value === "success" || value === "error" || value === "empty";
}

/** Mixed timing follows the canonical catalog position. Failure affects the first item in a response. */
function withThumbnail(
	{ artworkId, ...video }: VideoFixture,
	images: ImageScenario,
	first: boolean,
): Video {
	const canonical = findVideo(video.id);
	const position = videos.findIndex((entry) => entry.id === canonical?.id);
	return {
		...video,
		thumbnail: {
			artworkId,
			delayMs:
				images === "fast"
					? 0
					: images === "slow"
						? 3000
						: imageDelays[position % imageDelays.length],
			failed: images === "failure" && first,
		},
	};
}

function channelFor(
	video: VideoFixture,
	images: ImageScenario,
	first: boolean,
): Channel {
	return {
		id: video.id,
		name: video.channel,
		videoCount: videos.filter((entry) => entry.channel === video.channel)
			.length,
		featuredVideo: withThumbnail(video, images, first),
	};
}

type Simulation = { images: ImageScenario; outcome: VideoOutcome };

function simulationOf(response: Response): Simulation {
	return response.locals.videoSimulation as Simulation;
}

/** Read-only simulation with bounded admission and cancellation on disconnect. */
export function createYoutubeRouter() {
	const router = Router();
	let activeRequests = 0;

	router.use(async (request, response, next) => {
		if (request.method !== "GET" && request.method !== "HEAD") {
			next();
			return;
		}

		const {
			latency = "0",
			images = "mixed",
			outcome = "success",
		} = request.query;
		if (
			(latency !== "0" && latency !== "1200" && latency !== "3000") ||
			!isImageScenario(images) ||
			!isOutcome(outcome)
		) {
			response.status(400).json({ error: "Invalid simulation parameters" });
			return;
		}
		if (activeRequests >= MAX_ACTIVE_REQUESTS) {
			response
				.status(429)
				.json({ error: "The demo is busy. Please try again." });
			return;
		}

		activeRequests++;
		const controller = new AbortController();
		function release() {
			response.off("finish", release);
			response.off("close", release);
			activeRequests--;
			controller.abort();
		}
		response.once("finish", release);
		response.once("close", release);
		try {
			await delay(Number(latency), undefined, { signal: controller.signal });
			if (controller.signal.aborted) return;
			if (outcome === "error") {
				response.status(503).json({ error: "Couldn't load this section." });
				return;
			}
			response.locals.videoSimulation = {
				images,
				outcome,
			} satisfies Simulation;
			next();
		} catch (error) {
			if (!controller.signal.aborted) next(error);
		}
	});

	router.get("/details/:id", (request, response) => {
		const video = findVideo(request.params.id);
		if (!video) {
			response.status(404).json({ error: "Video not found" });
			return;
		}
		const { outcome } = simulationOf(response);
		response.json(outcome === "empty" ? null : getVideoDetails(video));
	});

	router.get("/comments/:id", (request, response) => {
		const video = findVideo(request.params.id);
		if (!video) {
			response.status(404).json({ error: "Video not found" });
			return;
		}
		const { outcome } = simulationOf(response);
		response.json(outcome === "empty" ? [] : getVideoComments(video));
	});

	router.get("/shorts", (_request, response) => {
		const { images, outcome } = simulationOf(response);
		response.json(
			outcome === "empty"
				? []
				: getShorts().map((video, index) =>
						withThumbnail(video, images, index === 0),
					),
		);
	});

	router.get("/channels/:id", (request, response) => {
		const video = findVideo(request.params.id);
		if (!video) {
			response.status(404).json({ error: "Channel not found" });
			return;
		}
		const { images, outcome } = simulationOf(response);
		response.json(outcome === "empty" ? null : channelFor(video, images, true));
	});

	router.get("/channels", (_request, response) => {
		const { images, outcome } = simulationOf(response);
		const names = new Set<string>();
		const channels: Channel[] = [];
		if (outcome !== "empty") {
			for (const video of videos) {
				if (!video.subscribed || names.has(video.channel)) continue;
				channels.push(channelFor(video, images, channels.length === 0));
				names.add(video.channel);
			}
		}
		response.json(channels);
	});

	router.get("/", (request, response) => {
		const {
			category = "All",
			search = "",
			page = "0",
			subscriptions = "false",
			channel = "",
		} = request.query;
		if (
			!categories.some((value) => value === category) ||
			typeof search !== "string" ||
			search.length > 120 ||
			typeof page !== "string" ||
			!/^[0-3]$/.test(page) ||
			(subscriptions !== "true" && subscriptions !== "false") ||
			typeof channel !== "string" ||
			channel.length > 120
		) {
			response.status(400).json({ error: "Invalid video feed parameters" });
			return;
		}

		const { images, outcome } = simulationOf(response);
		const searchTerm = search.trim().toLowerCase();
		const matching =
			outcome === "empty"
				? []
				: videos.filter(
						(video) =>
							(category === "All" || video.category === category) &&
							(subscriptions === "false" || video.subscribed) &&
							(!channel || video.channel === channel) &&
							`${video.title} ${video.channel}`
								.toLowerCase()
								.includes(searchTerm),
					);
		const pageNumber = Number(page);
		const offset = pageNumber * PAGE_SIZE;
		response.json({
			videos: matching
				.slice(offset, offset + PAGE_SIZE)
				.map((video, index) => withThumbnail(video, images, index === 0)),
			nextPage: offset + PAGE_SIZE < matching.length ? pageNumber + 1 : null,
		} satisfies VideoPage);
	});

	return router;
}
