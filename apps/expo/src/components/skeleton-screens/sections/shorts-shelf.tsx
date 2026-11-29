import type { Video } from "@momo/contracts/skeleton-screens";
import { shortRatio } from "@/constants/skeleton-screens/artwork";
import {
	type SectionOptions,
	useVideoSection,
} from "@/hooks/skeleton-screens/use-video-section";
import type { Scene } from "../renderers/scene.types";
import { Thumbnail } from "../thumbnail";
import { SectionState } from "./section-state";

const placeholders = [undefined, undefined, undefined, undefined];
const frame = {
	width: "100%",
	aspectRatio: shortRatio,
	overflow: "hidden",
	borderRadius: 12,
} as const;

export function ShortsShelf({
	options,
	scene,
	skeletons,
	onOpen,
}: {
	options: SectionOptions;
	scene: Scene;
	skeletons: boolean;
	onOpen: (video: Video) => void;
}) {
	const query = useVideoSection("shorts", options);
	const { Box, Label, Action, Block } = scene;

	return (
		<Box topSeparator style={{ padding: 16, gap: 10 }} testID="shorts-shelf">
			<Label size="title2" emphasized>
				Shorts
			</Label>
			<Label secondary>Demo clips</Label>
			<SectionState
				query={query}
				online={options.online}
				scene={scene}
				skeletons={skeletons}
				label="Shorts"
				empty={query.data?.length === 0}
			>
				<Box style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
					{(query.data ?? placeholders).map((video, index) => (
						<Box
							key={video?.id ?? index}
							style={{ flexBasis: 150, flexGrow: 1, maxWidth: 240, gap: 8 }}
						>
							<Action
								label={video ? `Preview short ${video.title}` : "Loading Short"}
								onPress={video ? () => onOpen(video) : undefined}
								disabled={!video}
								style={{ ...frame, padding: 0, borderWidth: 0 }}
							>
								{video ? (
									<Thumbnail
										video={video}
										run={options.run}
										skeletons={skeletons}
										scene={scene}
									/>
								) : (
									<Block
										style={{ width: "100%", height: "100%", borderRadius: 0 }}
										testID="short-skeleton"
									/>
								)}
							</Action>
							<Box style={{ minHeight: 40 }}>
								{video ? (
									<Label lines={2} emphasized>
										{video.title}
									</Label>
								) : (
									<Block style={{ width: "90%", height: 16 }} />
								)}
							</Box>
							<Box style={{ minHeight: 20 }}>
								{video ? (
									<Label size="caption1" secondary>
										{video.channel}
									</Label>
								) : (
									<Block style={{ width: "60%", height: 12 }} />
								)}
							</Box>
						</Box>
					))}
				</Box>
			</SectionState>
		</Box>
	);
}
