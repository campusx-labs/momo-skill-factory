import type { Video } from "@momo/contracts/skeleton-screens";
import { thumbnailRatio } from "@/constants/skeleton-screens/artwork";
import {
	type SectionOptions,
	useVideoSection,
} from "@/hooks/skeleton-screens/use-video-section";
import type { Scene } from "../renderers/scene.types";
import { Thumbnail } from "../thumbnail";
import { SectionState } from "./section-state";

type SectionProps = {
	options: SectionOptions;
	scene: Scene;
	skeletons: boolean;
};

const placeholderComments = [undefined, undefined, undefined];

export function VideoDetails({
	video,
	scene,
	skeletons,
	options,
	onChannel,
}: SectionProps & { video: Video; onChannel: () => void }) {
	const query = useVideoSection(
		`details/${encodeURIComponent(video.id)}`,
		options,
	);
	const { Box, Label, Action, Block } = scene;

	return (
		<Box testID="video-details" style={{ gap: 16 }}>
			<Box
				surface="chip"
				style={{
					width: "100%",
					aspectRatio: thumbnailRatio,
					overflow: "hidden",
				}}
			>
				<Thumbnail
					video={video}
					run={options.run}
					scene={scene}
					skeletons={skeletons}
				/>
			</Box>
			<Box style={{ padding: 16, gap: 16 }}>
				<Label size="title2" emphasized>
					{video.title}
				</Label>
				<Action label={`View channel ${video.channel}`} onPress={onChannel}>
					<Label>{video.channel} →</Label>
				</Action>
				<SectionState
					query={query}
					online={options.online}
					scene={scene}
					skeletons={skeletons}
					label="Description"
					empty={query.data === null}
				>
					<Box style={{ minHeight: 100, gap: 8 }}>
						{query.data ? (
							<Label secondary>{query.data.description}</Label>
						) : (
							(["100%", "90%", "65%"] as const).map((width) => (
								<Block key={width} style={{ width, height: 16 }} />
							))
						)}
					</Box>
				</SectionState>
				<Comments
					videoId={video.id}
					options={options}
					scene={scene}
					skeletons={skeletons}
				/>
			</Box>
		</Box>
	);
}

function Comments({
	videoId,
	options,
	scene,
	skeletons,
}: SectionProps & { videoId: string }) {
	const query = useVideoSection(
		`comments/${encodeURIComponent(videoId)}`,
		options,
	);
	const { Box, Label, Block } = scene;
	const avatar = { width: 36, height: 36, borderRadius: 18, flexShrink: 0 };

	return (
		<Box
			topSeparator
			style={{ paddingTop: 16, gap: 12 }}
			testID="video-comments"
		>
			<Label size="title2" emphasized>
				Comments
			</Label>
			<Label secondary>Fictional demo comments</Label>
			<SectionState
				query={query}
				online={options.online}
				scene={scene}
				skeletons={skeletons}
				label="Comments"
				empty={query.data?.length === 0}
			>
				<Box style={{ gap: 20 }}>
					{(query.data ?? placeholderComments).map((comment, index) => (
						<Box
							key={comment?.id ?? index}
							style={{ flexDirection: "row", gap: 12 }}
							testID={comment ? "loaded-comment" : "comment-skeleton"}
						>
							{comment ? (
								<Box
									surface="skeleton"
									style={{
										...avatar,
										alignItems: "center",
										justifyContent: "center",
									}}
								>
									<Label>{comment.author.charAt(0)}</Label>
								</Box>
							) : (
								<Block style={avatar} />
							)}
							<Box style={{ flex: 1, gap: 8 }}>
								<Box style={{ minHeight: 20 }}>
									{comment ? (
										<Label emphasized>{comment.author}</Label>
									) : (
										<Block style={{ width: "40%", height: 16 }} />
									)}
								</Box>
								<Box style={{ minHeight: 40 }}>
									{comment ? (
										<Label secondary>{comment.text}</Label>
									) : (
										<Block style={{ width: "85%", height: 16 }} />
									)}
								</Box>
							</Box>
						</Box>
					))}
				</Box>
			</SectionState>
		</Box>
	);
}
