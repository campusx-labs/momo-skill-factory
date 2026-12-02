import type { ChannelAvatarId } from "@momo/contracts/skeleton-screens";
import { channelAvatars } from "@/constants/skeleton-screens/artwork";
import type { Scene, SceneLabelProps } from "./renderers/scene.types";

const ignore = () => {};

/** Bundled avatars paint over the channel initial, which remains if an image fails. */
export function ChannelAvatar({
	scene: { Box, Label, Media },
	name,
	avatarId,
	size,
	labelSize,
}: {
	scene: Scene;
	name: string;
	avatarId: ChannelAvatarId;
	size: number;
	labelSize?: SceneLabelProps["size"];
}) {
	return (
		<Box
			surface="chip"
			style={{
				width: size,
				height: size,
				borderRadius: size / 2,
				flexShrink: 0,
				overflow: "hidden",
				alignItems: "center",
				justifyContent: "center",
			}}
		>
			<Label size={labelSize} emphasized>
				{name.charAt(0)}
			</Label>
			<Media
				source={channelAvatars[avatarId]}
				visible
				onLoad={ignore}
				onError={ignore}
			/>
		</Box>
	);
}
