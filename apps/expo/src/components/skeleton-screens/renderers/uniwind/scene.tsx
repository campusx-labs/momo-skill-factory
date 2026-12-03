import { ScrollView, View } from "react-native";
import { Button } from "@/components/ui/button";
import { ImageOff } from "@/components/ui/icons";
import { Image } from "@/components/ui/image";
import { SkeletonBlock, SkeletonGroup } from "@/components/ui/skeleton";
import { Text } from "@/components/ui/text";
import { LoadingIndicator } from "../../loading-spinner";
import type {
	Scene,
	SceneActionProps,
	SceneBoxProps,
	SceneLabelProps,
	SceneMediaProps,
	Surface,
} from "../scene.types";

const surfaces: Record<Surface, string> = {
	chip: "bg-video-chip",
	"media-overlay": "bg-post-media-overlay",
};

function Box({ surface, topSeparator, ...props }: SceneBoxProps) {
	return (
		<View
			{...props}
			className={[
				surface ? surfaces[surface] : "",
				topSeparator ? "border-t border-separator" : "",
			].join(" ")}
		/>
	);
}

function Label({
	size = "subheadline",
	emphasized,
	secondary,
	lines,
	status,
	children,
}: SceneLabelProps) {
	return (
		<Text
			size={size}
			emphasized={emphasized}
			className={secondary ? "text-label-secondary" : undefined}
			numberOfLines={lines}
			role={status ? "status" : undefined}
			aria-live={status ? "polite" : undefined}
			accessibilityLiveRegion={status ? "polite" : undefined}
		>
			{children}
		</Text>
	);
}

function Action({
	label,
	selected,
	children,
	surface = "chip",
	style,
	...props
}: SceneActionProps) {
	return (
		<Button
			{...props}
			aria-label={label}
			aria-pressed={selected}
			style={style}
			className={[
				"flex-col items-stretch disabled:opacity-100",
				style?.padding === undefined ? "px-2.5 py-2" : "",
				selected ? "bg-video-selected" : surfaces[surface],
			].join(" ")}
		>
			{children}
		</Button>
	);
}

function Media({ source, visible, onLoad, onError }: SceneMediaProps) {
	return (
		<Image
			source={source}
			contentFit="cover"
			accessible={false}
			style={{
				position: "absolute",
				top: 0,
				left: 0,
				width: "100%",
				height: "100%",
				opacity: visible ? 1 : 0,
			}}
			onLoad={onLoad}
			onError={onError}
		/>
	);
}

function MediaFailureIcon() {
	return (
		<ImageOff size={24} colorClassName="accent-label-secondary" aria-hidden />
	);
}

export const uniwindScene: Scene = {
	Spinner: LoadingIndicator,
	Media,
	MediaFailureIcon,
	Box,
	Label,
	Action,
	Rail: ({ style, ...props }) => (
		<ScrollView
			{...props}
			horizontal
			showsHorizontalScrollIndicator={false}
			contentContainerStyle={style}
		/>
	),
	Group: SkeletonGroup,
	Block: SkeletonBlock,
};
