import type { ArtworkId } from "@momo/contracts/optimistic-updates";

type ArtworkAsset = {
	color: `#${string}`;
	source: number;
	avatar?: number;
	aspectRatio?: number;
	slides?: number[];
};

const heritage = require("../../../assets/optimistic-updates/posts/heritage-india.png");
const nature = require("../../../assets/optimistic-updates/posts/nature-valley.png");
const music = require("../../../assets/optimistic-updates/posts/music-night.png");
const movie = require("../../../assets/optimistic-updates/posts/movie-night.png");

/** Stable API artwork IDs resolve to generated demo media; no stock photographs are bundled. */
export const instagramAssets: Record<ArtworkId, ArtworkAsset> = {
	valley: {
		color: "#B87649",
		aspectRatio: 1122 / 1402,
		source: heritage,
		avatar: heritage,
	},
	notes: {
		color: "#FFFFFF",
		aspectRatio: 1,
		source: require("../../../assets/optimistic-updates/posts/notes-01.png"),
		avatar: nature,
		slides: [
			require("../../../assets/optimistic-updates/posts/notes-01.png"),
			require("../../../assets/optimistic-updates/posts/notes-02.png"),
			require("../../../assets/optimistic-updates/posts/notes-03.png"),
		],
	},
	trek: { color: "#345848", aspectRatio: 1, source: nature },
	night: { color: "#272349", aspectRatio: 1, source: movie },
	coast: { color: "#345848", aspectRatio: 1, source: nature },
	bloom: { color: "#B87649", aspectRatio: 1122 / 1402, source: heritage },
	mountain: { color: "#345848", aspectRatio: 1, source: nature },
	concert: { color: "#713523", aspectRatio: 1, source: music },
	lake: { color: "#345848", aspectRatio: 1, source: nature },
};
