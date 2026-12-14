import type { FeedSetup } from "@/constants/skeleton-screens/demo";
import { cssScene } from "./css/scene";
import { nativeScene } from "./native/scene";
import type { Scene } from "./scene.types";
import { uniwindScene } from "./uniwind/scene";

export const scenes: Record<FeedSetup, Scene> = {
	uniwind: uniwindScene,
	native: nativeScene,
	css: cssScene,
};
