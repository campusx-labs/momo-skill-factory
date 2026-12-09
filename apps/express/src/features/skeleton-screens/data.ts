import type {
	Video,
	VideoArtworkId,
	VideoComment,
	VideoDetails,
} from "@momo/contracts/skeleton-screens";

export type VideoFixture = Omit<Video, "thumbnail"> & {
	artworkId: VideoArtworkId;
};

const channels = {
	respawnRiot: { channel: "Respawn Riot", channelAvatarId: "respawn-riot" },
	stackedBySunday: {
		channel: "Stacked by Sunday",
		channelAvatarId: "stacked-by-sunday",
	},
	promptAndPatch: {
		channel: "Prompt & Patch",
		channelAvatarId: "prompt-and-patch",
	},
	pocketLab: { channel: "Pocket Lab", channelAvatarId: "pocket-lab" },
	mothlightMiles: {
		channel: "Mothlight Miles",
		channelAvatarId: "mothlight-miles",
	},
	streetPlateDiaries: {
		channel: "Street Plate Diaries",
		channelAvatarId: "street-plate-diaries",
	},
	copperEchoLab: {
		channel: "Copper Echo Lab",
		channelAvatarId: "copper-echo-lab",
	},
	velvetComet: {
		channel: "Velvet Comet Studio",
		channelAvatarId: "velvet-comet-studio",
	},
} as const satisfies Record<
	string,
	Pick<VideoFixture, "channel" | "channelAvatarId">
>;

/**
 * Fictional catalog. Titles may name real products; see THIRD-PARTY-LICENSES for artwork sources.
 * The first page carries the lettered thumbnails, and later pages reuse the shared artwork.
 */
export const videos: VideoFixture[] = [
	{
		id: "open-world-first-look",
		title: "Holy sh*t, GTA 6 is actually crazy!!! (first 10 hours)",
		...channels.respawnRiot,
		category: "Gaming",
		artworkId: "open-world",
		subscribed: true,
		views: "4.8M views",
		age: "2 days ago",
		duration: "27:44",
	},
	{
		id: "million-in-30-days",
		title: "The simplest way to make $1,000,000 in just 30 days",
		...channels.stackedBySunday,
		category: "Learning",
		artworkId: "million",
		subscribed: true,
		views: "2.1M views",
		age: "5 days ago",
		duration: "35:20",
	},
	{
		id: "five-levels-claude-code",
		title: "99% of people are stuck on level 1 of Claude Code 😳",
		...channels.promptAndPatch,
		category: "Tech",
		artworkId: "ai-levels",
		subscribed: true,
		views: "912K views",
		age: "1 day ago",
		duration: "21:07",
	},
	{
		id: "iphone-18-pro",
		title: "Everything you need to know about iPhone 18 Pro",
		...channels.pocketLab,
		category: "Tech",
		artworkId: "iphone",
		subscribed: true,
		views: "2.6M views",
		age: "3 days ago",
		duration: "18:26",
	},
	{
		id: "glass-cabin",
		title: "I spent 7 days alone in a glass cabin at -20°C",
		...channels.mothlightMiles,
		category: "Travel",
		artworkId: "glass-cabin",
		subscribed: true,
		views: "3.3M views",
		age: "3 weeks ago",
		duration: "31:12",
	},
	{
		id: "bombay-street-food",
		title: "So, I tried the famous street food in Bombay",
		...channels.streetPlateDiaries,
		category: "Travel",
		artworkId: "street-food",
		subscribed: false,
		views: "740K views",
		age: "4 days ago",
		duration: "19:55",
	},
	{
		id: "best-netflix-movies",
		title: "Best movies to watch on Netflix right now",
		...channels.velvetComet,
		category: "Entertainment",
		artworkId: "movie-night",
		subscribed: true,
		views: "1.1M views",
		age: "6 days ago",
		duration: "14:32",
	},
	{
		id: "udaipur-trip",
		title: "How to plan your trip to Udaipur",
		...channels.mothlightMiles,
		category: "Travel",
		artworkId: "heritage",
		subscribed: true,
		views: "486K views",
		age: "1 week ago",
		duration: "16:05",
	},
	{
		id: "kashmir-shikara",
		title: "The Shikara ride of Kashmir",
		...channels.mothlightMiles,
		category: "Travel",
		artworkId: "shikara",
		subscribed: true,
		views: "1.2M views",
		age: "2 weeks ago",
		duration: "18:42",
	},
	{
		id: "uttarakhand-gems",
		title: "Hidden gems of Uttarakhand",
		...channels.mothlightMiles,
		category: "Nature",
		artworkId: "nature",
		subscribed: true,
		views: "904K views",
		age: "1 month ago",
		duration: "22:10",
	},
	{
		id: "last-chorus",
		title: "Nobody was ready for this final chorus",
		...channels.copperEchoLab,
		category: "Music",
		artworkId: "music",
		subscribed: true,
		views: "735K views",
		age: "1 week ago",
		duration: "8:54",
	},
];

type ShortFixture = {
	id: string;
	/** The long video whose channel, details, and comments the Short shares. */
	videoId: string;
	title: string;
	artworkId: VideoArtworkId;
};

// Portrait cards crop artwork to 9:16; meme images are pre-padded to that ratio.
const shorts: readonly ShortFixture[] = [
	{
		id: "gta-drop",
		videoId: "open-world-first-look",
		title: "POV: GTA 6 finally drops 🔥",
		artworkId: "open-world",
	},
	{
		id: "netflix-top-10",
		videoId: "best-netflix-movies",
		title: "Top 10 Netflix Picks 🍿",
		artworkId: "movie-night",
	},
	{
		id: "ai-debugging",
		videoId: "five-levels-claude-code",
		title: "Debugging the code AI wrote for me 💀",
		artworkId: "meme-chatgpt",
	},
	{
		id: "shikara-sunrise",
		videoId: "kashmir-shikara",
		title: "POV: sunrise on Dal Lake 🛶",
		artworkId: "shikara",
	},
	{
		id: "at-a-point",
		videoId: "best-netflix-movies",
		title: "Me trying to explain my life right now 🐭",
		artworkId: "meme-point",
	},
	{
		id: "hacking-scenes",
		videoId: "five-levels-claude-code",
		title: "Programmers watching hacking scenes in movies 😂",
		artworkId: "meme-movies",
	},
];

const comments = [
	{ author: "Fern Paperkite", text: "A moment worth coming back to." },
	{ author: "Nori Tidemark", text: "Thanks for bringing us along." },
	{ author: "Milo Diode", text: "Saving this for a quiet evening." },
];

export function findVideo(id: string) {
	const short = shorts.find((entry) => `short-${entry.id}` === id);
	return videos.find((video) => video.id === (short?.videoId ?? id));
}

export function getShorts(): VideoFixture[] {
	return shorts.flatMap(({ id, videoId, title, artworkId }) => {
		const video = videos.find((entry) => entry.id === videoId);
		return video
			? [{ ...video, id: `short-${id}`, title, artworkId, duration: "" }]
			: [];
	});
}

export function getVideoDetails(video: VideoFixture): VideoDetails {
	return {
		description: `A fictional clip from ${video.channel}. Its still image, description, and comments load independently in this demo.`,
	};
}

export function getVideoComments(video: VideoFixture): VideoComment[] {
	return comments.map((comment, index) => ({
		id: `${video.id}-${index + 1}`,
		...comment,
	}));
}
