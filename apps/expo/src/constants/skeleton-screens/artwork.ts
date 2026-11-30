import type {
	ChannelAvatarId,
	VideoArtworkId,
} from "@momo/contracts/skeleton-screens";

/** Lettered thumbnails lead the feed; shared artwork fills later pages, and padded memes fill Shorts. */
export const artwork: Record<VideoArtworkId, number> = {
	"open-world": require("../../../assets/video-thumbnails/gta-vi-cover.png"),
	million: require("../../../assets/video-thumbnails/million-in-30-days.png"),
	"ai-levels": require("../../../assets/video-thumbnails/five-levels-ai-coding.png"),
	iphone: require("../../../assets/video-thumbnails/iphone-18-pro.png"),
	"glass-cabin": require("../../../assets/video-thumbnails/glass-cabin-7-days.png"),
	"street-food": require("../../../assets/video-thumbnails/bombay-street-food.png"),
	"movie-night": require("../../../assets/entertainment/movie-night.png"),
	heritage: require("../../../assets/travel/heritage-india.png"),
	shikara: require("../../../assets/travel/kashmir-shikara.png"),
	nature: require("../../../assets/travel/nature-valley.png"),
	music: require("../../../assets/entertainment/music-night.png"),
	"meme-chatgpt": require("../../../assets/shorts/before-after-chatgpt.png"),
	"meme-point": require("../../../assets/shorts/mouse-at-a-point.png"),
	"meme-movies": require("../../../assets/shorts/programmer-at-the-movies.png"),
};

export const channelAvatars: Record<ChannelAvatarId, number> = {
	"respawn-riot": require("../../../assets/channel-avatars/respawn-riot.png"),
	"stacked-by-sunday": require("../../../assets/channel-avatars/stacked-by-sunday.png"),
	"prompt-and-patch": require("../../../assets/channel-avatars/prompt-and-patch.png"),
	"pocket-lab": require("../../../assets/channel-avatars/pocket-lab.png"),
	"mothlight-miles": require("../../../assets/channel-avatars/mothlight-miles.png"),
	"street-plate-diaries": require("../../../assets/channel-avatars/street-plate-diaries.png"),
	"copper-echo-lab": require("../../../assets/channel-avatars/copper-echo-lab.png"),
	"velvet-comet-studio": require("../../../assets/channel-avatars/velvet-comet-studio.png"),
};

export const thumbnailRatio = 16 / 9;
export const shortRatio = 9 / 16;
