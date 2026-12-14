import type { Video } from "@momo/contracts/skeleton-screens";
import { useWindowDimensions } from "react-native";
import { thumbnailRatio } from "@/constants/skeleton-screens/artwork";
import type { SimulationRun } from "@/lib/skeleton-screens/simulation-run";
import { ChannelAvatar } from "./channel-avatar";
import type { Scene } from "./renderers/scene.types";
import { Thumbnail } from "./thumbnail";

const placeholders = Array.from({ length: 6 }, (_, index) => ({
	id: `placeholder-${index}`,
	video: undefined,
}));

type Props = {
	run: SimulationRun;
	columns: number;
	videos?: Video[];
	skeletons: boolean;
	scene: Scene;
	onOpen: (video: Video) => void;
};

/** All renderers exercise the same card geometry and loading boundaries. */
export function FeedCards({
	run,
	scene,
	videos,
	columns,
	skeletons,
	onOpen,
}: Props) {
	const { Box, Group } = scene;
	const Grid = videos ? Box : Group;
	const items =
		videos?.map((video) => ({ id: video.id, video })) ?? placeholders;
	const { fontScale } = useWindowDimensions();

	return (
		<Grid
			style={{ flexDirection: "row", flexWrap: "wrap" }}
			testID={videos ? "loaded-videos" : "feed-skeletons"}
		>
			{items.map(({ id, video }) => (
				<Box
					key={id}
					style={{
						width: `${100 / columns}%`,
						padding: columns > 1 ? 10 : 0,
						paddingBottom: 24,
						gap: 12,
					}}
					testID={video ? `video-card-${id}` : "video-card-skeleton"}
				>
					<Card
						run={run}
						compact={columns === 1}
						scene={scene}
						video={video}
						skeletons={skeletons}
						onOpen={onOpen}
						fontScale={fontScale}
					/>
				</Box>
			))}
		</Grid>
	);
}

function Card({
	run,
	compact,
	scene,
	video,
	skeletons,
	onOpen,
	fontScale,
}: Pick<Props, "run" | "scene" | "skeletons" | "onOpen"> & {
	video?: Video;
	compact: boolean;
	fontScale: number;
}) {
	const { Box, Action, Label, Block } = scene;
	const frame = {
		width: "100%",
		aspectRatio: thumbnailRatio,
		overflow: "hidden",
		borderRadius: compact ? 0 : 12,
	} as const;

	return (
		<>
			<Action
				label={video ? `Preview ${video.title}` : "Loading video"}
				onPress={video ? () => onOpen(video) : undefined}
				disabled={!video}
				style={{ ...frame, padding: 0, borderWidth: 0 }}
			>
				{video ? (
					<Thumbnail
						scene={scene}
						video={video}
						run={run}
						skeletons={skeletons}
					/>
				) : (
					<Block style={{ width: "100%", height: "100%", borderRadius: 0 }} />
				)}
				{video?.duration && (
					<Box
						surface="media-overlay"
						style={{
							position: "absolute",
							right: 8,
							bottom: 8,
							paddingTop: 2,
							paddingBottom: 2,
							paddingLeft: 5,
							paddingRight: 5,
							borderRadius: 4,
						}}
					>
						<Label size="caption1" emphasized>
							{video.duration}
						</Label>
					</Box>
				)}
			</Action>
			<Box
				style={{
					flexDirection: "row",
					alignItems: "flex-start",
					gap: 12,
					paddingLeft: compact ? 12 : 0,
					paddingRight: compact ? 12 : 0,
				}}
			>
				{video ? (
					<ChannelAvatar
						scene={scene}
						name={video.channel}
						avatarId={video.channelAvatarId}
						size={36}
					/>
				) : (
					<Block
						style={{ width: 36, height: 36, borderRadius: 18, flexShrink: 0 }}
					/>
				)}
				<Box style={{ flex: 1, minWidth: 0, gap: 5 }}>
					<Box
						style={{
							minHeight: 40 * fontScale,
							justifyContent: "center",
							gap: 7,
						}}
					>
						{video ? (
							<Label emphasized lines={2}>
								{video.title}
							</Label>
						) : (
							<>
								<Block style={{ width: "96%", height: 12 * fontScale }} />
								<Block style={{ width: "68%", height: 12 * fontScale }} />
							</>
						)}
					</Box>
					<Box style={{ minHeight: 32 * fontScale, gap: video ? 0 : 7 }}>
						{video ? (
							<>
								<Label size="caption1" secondary lines={1}>
									{video.channel}
								</Label>
								<Label size="caption1" secondary lines={1}>
									{video.views} · {video.age}
								</Label>
							</>
						) : (
							<>
								<Block style={{ width: "42%", height: 9 * fontScale }} />
								<Block style={{ width: "56%", height: 9 * fontScale }} />
							</>
						)}
					</Box>
				</Box>
			</Box>
		</>
	);
}
