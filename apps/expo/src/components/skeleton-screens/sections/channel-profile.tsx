import {
	type SectionOptions,
	useVideoSection,
} from "@/hooks/skeleton-screens/use-video-section";
import { ChannelAvatar } from "../channel-avatar";
import type { Scene } from "../renderers/scene.types";
import { Thumbnail } from "../thumbnail";
import { SectionState } from "./section-state";

export function ChannelProfile({
	id,
	options,
	scene,
	skeletons,
	onBack,
}: {
	id: string;
	options: SectionOptions;
	scene: Scene;
	skeletons: boolean;
	onBack: () => void;
}) {
	const query = useVideoSection(`channels/${encodeURIComponent(id)}`, options);
	const channel = query.data;
	const { Box, Label, Action, Block } = scene;
	const avatar = { width: 72, height: 72, borderRadius: 36, flexShrink: 0 };

	return (
		<Box testID="channel-profile" style={{ padding: 16, gap: 16 }}>
			<Action label="Back to subscriptions" onPress={onBack}>
				<Label>← Subscriptions</Label>
			</Action>
			<SectionState
				query={query}
				online={options.online}
				scene={scene}
				skeletons={skeletons}
				label="Channel profile"
				empty={channel === null}
			>
				<Box style={{ gap: 16 }}>
					<Box
						surface="chip"
						style={{ height: 160, overflow: "hidden", borderRadius: 12 }}
					>
						{channel ? (
							<Thumbnail
								video={channel.featuredVideo}
								run={options.run}
								skeletons={skeletons}
								scene={scene}
							/>
						) : (
							<Block style={{ height: 160 }} />
						)}
					</Box>
					<Label secondary>Featured video artwork</Label>
					<Box style={{ flexDirection: "row", gap: 16, alignItems: "center" }}>
						{channel ? (
							<ChannelAvatar
								scene={scene}
								name={channel.name}
								avatarId={channel.featuredVideo.channelAvatarId}
								size={avatar.width}
								labelSize="title2"
							/>
						) : (
							<Block style={avatar} />
						)}
						<Box style={{ flex: 1, gap: 8 }}>
							<Box style={{ minHeight: 56, justifyContent: "center" }}>
								{channel ? (
									<Label size="title2" lines={2} emphasized>
										{channel.name}
									</Label>
								) : (
									<Block style={{ width: "70%", height: 28 }} />
								)}
							</Box>
							<Box style={{ minHeight: 20 }}>
								{channel ? (
									<Label size="caption1" secondary>
										{channel.videoCount}{" "}
										{channel.videoCount === 1 ? "video" : "videos"} in this demo
									</Label>
								) : (
									<Block style={{ width: "45%", height: 16 }} />
								)}
							</Box>
						</Box>
					</Box>
				</Box>
			</SectionState>
			<Label size="title2" emphasized>
				Videos
			</Label>
		</Box>
	);
}
