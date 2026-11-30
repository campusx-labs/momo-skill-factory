import type { Channel } from "@momo/contracts/skeleton-screens";
import {
	type SectionOptions,
	useVideoSection,
} from "@/hooks/skeleton-screens/use-video-section";
import { ChannelAvatar } from "../channel-avatar";
import type { Scene } from "../renderers/scene.types";
import { SectionState } from "./section-state";

const placeholders = [undefined, undefined, undefined, undefined, undefined];
const avatarSize = 40;
const avatar = {
	width: avatarSize,
	height: avatarSize,
	borderRadius: avatarSize / 2,
} as const;

export function SubscriptionChannels({
	options,
	scene,
	skeletons,
	selected,
	onSelect,
	onProfile,
}: {
	options: SectionOptions;
	scene: Scene;
	skeletons: boolean;
	selected: string;
	onSelect: (name: string) => void;
	onProfile: (channel: Channel) => void;
}) {
	const query = useVideoSection("channels", options);
	const { Box, Rail, Label, Action, Block } = scene;

	return (
		<Box testID="subscription-channels" style={{ padding: 12, gap: 12 }}>
			<Label size="title2" emphasized>
				Subscriptions
			</Label>
			<SectionState
				query={query}
				online={options.online}
				scene={scene}
				skeletons={skeletons}
				label="Channels"
				empty={query.data?.length === 0}
			>
				<Rail
					style={{ gap: 8, alignItems: "flex-start" }}
					testID="channel-rail"
				>
					<Action
						label="All subscribed channels"
						selected={query.data ? !selected : undefined}
						disabled={!query.data}
						onPress={() => onSelect("")}
						style={{ minWidth: 44 }}
					>
						{query.data ? (
							<Label>All</Label>
						) : (
							<Block style={{ width: 20, height: 12 }} />
						)}
					</Action>
					{(query.data ?? placeholders).map((channel, index) => (
						<Box
							key={channel?.id ?? index}
							style={{ width: 128, flexShrink: 0, gap: 4 }}
						>
							<Action
								label={channel ? `Filter ${channel.name}` : "Loading channel"}
								selected={channel ? selected === channel.name : undefined}
								disabled={!channel}
								onPress={channel ? () => onSelect(channel.name) : undefined}
							>
								<Box style={{ alignItems: "center", gap: 8 }}>
									{channel ? (
										<ChannelAvatar
											scene={scene}
											name={channel.name}
											avatarId={channel.featuredVideo.channelAvatarId}
											size={avatarSize}
										/>
									) : (
										<Block style={avatar} />
									)}
									<Box style={{ minHeight: 40, width: "100%" }}>
										{channel ? (
											<Label lines={2}>{channel.name}</Label>
										) : (
											<Block style={{ width: "85%", height: 16 }} />
										)}
									</Box>
								</Box>
							</Action>
							<Action
								label={
									channel
										? `Open channel ${channel.name}`
										: "Loading channel profile"
								}
								disabled={!channel}
								onPress={channel ? () => onProfile(channel) : undefined}
							>
								{channel ? (
									<Label size="footnote" secondary>
										View channel
									</Label>
								) : (
									<Block style={{ width: "65%", height: 12 }} />
								)}
							</Action>
						</Box>
					))}
				</Rail>
			</SectionState>
		</Box>
	);
}
