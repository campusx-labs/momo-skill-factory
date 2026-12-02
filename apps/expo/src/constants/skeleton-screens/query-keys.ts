import type {
	VideoCategory,
	VideoSectionResponses,
} from "@momo/contracts/skeleton-screens";

export type VideoFilters = {
	category: VideoCategory;
	search: string;
	subscriptions: boolean;
	channel: string;
};

const root = ["skeleton-screens"] as const;

export const videoKeys = {
	sections: (run: string) => [...root, run, "section"] as const,
	section: (run: string, resource: keyof VideoSectionResponses) =>
		[...videoKeys.sections(run), resource] as const,
	feeds: (run: string) => [...root, run, "feed"] as const,
	feed: (run: string, filters: VideoFilters) =>
		[...videoKeys.feeds(run), filters] as const,
};
