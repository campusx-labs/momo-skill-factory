import type {
	ChannelAvatarId,
	VideoArtworkId,
} from "@momo/contracts/skeleton-screens";

/** Lettered thumbnails lead the feed; shared artwork fills later pages, and padded memes fill Shorts. */
export const artwork: Record<VideoArtworkId, number> = {
	"open-world": require("../../../assets/video-thumbnails/gta-vi-cover.jpg"),
	million: require("../../../assets/video-thumbnails/million-in-30-days.jpg"),
	"ai-levels": require("../../../assets/video-thumbnails/five-levels-ai-coding.jpg"),
	iphone: require("../../../assets/video-thumbnails/iphone-18-pro.jpg"),
	"glass-cabin": require("../../../assets/video-thumbnails/glass-cabin-7-days.jpg"),
	"street-food": require("../../../assets/video-thumbnails/bombay-street-food.jpg"),
	"movie-night": require("../../../assets/entertainment/movie-night.png"),
	heritage: require("../../../assets/travel/heritage-india.png"),
	shikara: require("../../../assets/travel/kashmir-shikara.jpg"),
	nature: require("../../../assets/travel/nature-valley.png"),
	music: require("../../../assets/entertainment/music-night.png"),
	"meme-chatgpt": require("../../../assets/shorts/before-after-chatgpt.jpg"),
	"meme-point": require("../../../assets/shorts/mouse-at-a-point.jpg"),
	"meme-movies": require("../../../assets/shorts/programmer-at-the-movies.jpg"),
};

export const channelAvatars: Record<ChannelAvatarId, number> = {
	"respawn-riot": require("../../../assets/channel-avatars/respawn-riot.jpg"),
	"stacked-by-sunday": require("../../../assets/channel-avatars/stacked-by-sunday.jpg"),
	"prompt-and-patch": require("../../../assets/channel-avatars/prompt-and-patch.jpg"),
	"pocket-lab": require("../../../assets/channel-avatars/pocket-lab.jpg"),
	"mothlight-miles": require("../../../assets/channel-avatars/mothlight-miles.jpg"),
	"street-plate-diaries": require("../../../assets/channel-avatars/street-plate-diaries.jpg"),
	"copper-echo-lab": require("../../../assets/channel-avatars/copper-echo-lab.jpg"),
	"velvet-comet-studio": require("../../../assets/channel-avatars/velvet-comet-studio.jpg"),
};

export const thumbnailRatio = 16 / 9;
export const shortRatio = 9 / 16;
