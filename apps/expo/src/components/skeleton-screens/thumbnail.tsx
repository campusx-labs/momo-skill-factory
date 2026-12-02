import type { Video } from "@momo/contracts/skeleton-screens";
import { artwork } from "@/constants/skeleton-screens/artwork";
import { useThumbnailDelay } from "@/hooks/skeleton-screens/use-thumbnail-delay";
import type { SimulationRun } from "@/lib/skeleton-screens/simulation-run";
import type { Scene } from "./renderers/scene.types";

type Props = {
	video: Video;
	run: SimulationRun;
	skeletons: boolean;
	scene: Scene;
};

export function Thumbnail(props: Props) {
	const {
		id,
		thumbnail: { artworkId, delayMs, failed },
	} = props.video;
	// Failure can differ for the same video when it appears first in another group.
	const mediaKey = `${id}:${artworkId}:${delayMs}:${failed}`;
	return (
		<ThumbnailLoad
			key={`${props.run.id}:${mediaKey}`}
			mediaKey={mediaKey}
			{...props}
		/>
	);
}

function ThumbnailLoad({
	video,
	run,
	mediaKey,
	skeletons,
	scene: { Box, Label, Group, Block, Media, MediaFailureIcon, Spinner },
}: Props & { mediaKey: string }) {
	const { status, onLoad, onError } = useThumbnailDelay(
		video.thumbnail,
		mediaKey,
		run.resolvedThumbnails,
	);

	return (
		<Box
			style={{
				width: "100%",
				height: "100%",
				justifyContent: "center",
				alignItems: "center",
				gap: 8,
			}}
		>
			{(status === "loading" || status === "ready") && (
				<Media
					source={artwork[video.thumbnail.artworkId]}
					visible={status === "ready"}
					onLoad={onLoad}
					onError={onError}
				/>
			)}
			{(status === "waiting" || status === "loading") &&
				(skeletons ? (
					<Group
						style={{ width: "100%", height: "100%" }}
						testID="media-skeleton"
					>
						<Block style={{ width: "100%", height: "100%", borderRadius: 0 }} />
					</Group>
				) : (
					<Spinner />
				))}
			{status === "failed" && (
				<>
					{MediaFailureIcon && <MediaFailureIcon />}
					<Label size="caption1" secondary>
						Thumbnail unavailable
					</Label>
				</>
			)}
		</Box>
	);
}
