export type VideoArtworkId =
	| "open-world"
	| "million"
	| "ai-levels"
	| "iphone"
	| "glass-cabin"
	| "street-food"
	| "movie-night"
	| "heritage"
	| "shikara"
	| "nature"
	| "music"
	| "meme-chatgpt"
	| "meme-point"
	| "meme-movies";

export type ChannelAvatarId =
	| "respawn-riot"
	| "stacked-by-sunday"
	| "prompt-and-patch"
	| "pocket-lab"
	| "mothlight-miles"
	| "street-plate-diaries"
	| "copper-echo-lab"
	| "velvet-comet-studio";

export type ImageScenario = "fast" | "slow" | "mixed" | "failure";
export type VideoLatency = 0 | 1200 | 3000;
export type VideoOutcome = "success" | "error" | "empty";
export type VideoCategory =
	| "All"
	| "Gaming"
	| "Tech"
	| "Learning"
	| "Entertainment"
	| "Music"
	| "Nature"
	| "Travel";

export type VideoThumbnail = {
	artworkId: VideoArtworkId;
	delayMs: number;
	failed: boolean;
};

export type Video = {
	id: string;
	title: string;
	channel: string;
	channelAvatarId: ChannelAvatarId;
	views: string;
	age: string;
	duration: string;
	category: Exclude<VideoCategory, "All">;
	subscribed: boolean;
	thumbnail: VideoThumbnail;
};

export type VideoPage = { videos: Video[]; nextPage: number | null };

export type Channel = {
	id: string;
	name: string;
	videoCount: number;
	featuredVideo: Video;
};

export type VideoDetails = { description: string };
export type VideoComment = { id: string; author: string; text: string };

export type VideoSectionResponses = {
	channels: Channel[];
	shorts: Video[];
	[resource: `channels/${string}`]: Channel | null;
	[resource: `details/${string}`]: VideoDetails | null;
	[resource: `comments/${string}`]: VideoComment[];
};
