import {
	ActivityIndicator,
	Image,
	Platform,
	Pressable,
	ScrollView,
	StyleSheet,
	Text,
	View,
	type ViewStyle,
} from "react-native";
import { SkeletonGroup } from "@/components/ui/skeleton";
import { useAppFonts } from "@/hooks/use-app-fonts";
import type {
	Scene,
	SceneActionProps,
	SceneBoxProps,
	SceneLabelProps,
	SceneMediaProps,
	Surface,
} from "../scene.types";

// The React Native core renderer mirrors these tokens from global.css.
const palette = {
	chip: "#272727", // --color-video-chip
	skeleton: "#353535", // --color-skeleton
	mediaOverlay: "rgba(0, 0, 0, 0.65)", // --color-post-media-overlay
	selected: "#454545", // --color-video-selected
	primary: "#ffffff", // --color-label-primary
	secondary: "#aeaeb2", // --color-label-secondary
	separator: "rgba(255, 255, 255, 0.16)", // --color-separator
};

const styles = StyleSheet.create({
	chip: { backgroundColor: palette.chip },
	mediaOverlay: { backgroundColor: palette.mediaOverlay },
	selected: { backgroundColor: palette.selected },
	primary: { color: palette.primary },
	secondary: { color: palette.secondary },
	action: {
		minHeight: 44,
		borderRadius: 9,
		justifyContent: "center",
	},
	actionPadding: { paddingHorizontal: 10, paddingVertical: 8 },
	topSeparator: { borderTopWidth: 1, borderTopColor: palette.separator },
	block: { borderRadius: 4, backgroundColor: palette.skeleton },
	media: { ...StyleSheet.absoluteFill, width: "100%", height: "100%" },
	hiddenMedia: { opacity: 0 },
	webFont: { fontFamily: "Inter, system-ui, sans-serif" },
	nativeFont: { fontFamily: "InterRegular" },
	nativeEmphasis: { fontFamily: "InterSemiBold" },
	nativeTitleEmphasis: { fontFamily: "InterBold" },
	emphasis: { fontWeight: "600" },
	titleEmphasis: { fontWeight: "700" },
});

// Match global.css's semantic metrics in the core-only renderer.
const metrics = StyleSheet.create({
	caption1: { fontSize: 12, lineHeight: 16 },
	footnote: { fontSize: 13, lineHeight: 18, letterSpacing: -0.08 },
	subheadline: { fontSize: 15, lineHeight: 20, letterSpacing: -0.23 },
	title2: { fontSize: 22, lineHeight: 28, letterSpacing: -0.56 },
});

const surfaces: Record<Surface, ViewStyle> = {
	chip: styles.chip,
	"media-overlay": styles.mediaOverlay,
};

function Box({ surface, style, topSeparator, ...props }: SceneBoxProps) {
	return (
		<View
			{...props}
			style={[
				surface && surfaces[surface],
				topSeparator && styles.topSeparator,
				style,
			]}
		/>
	);
}

function Label({
	size = "subheadline",
	secondary,
	lines,
	status,
	children,
	emphasized,
}: SceneLabelProps) {
	const fontsReady = useAppFonts();
	const title = size === "title2";
	const useNativeFace = fontsReady && Platform.OS !== "web";

	return (
		<Text
			style={[
				metrics[size],
				secondary ? styles.secondary : styles.primary,
				fontsReady && Platform.OS === "web" && styles.webFont,
				useNativeFace && styles.nativeFont,
				emphasized &&
					(useNativeFace
						? title
							? styles.nativeTitleEmphasis
							: styles.nativeEmphasis
						: title
							? styles.titleEmphasis
							: styles.emphasis),
			]}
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
	surface = "chip",
	style,
	...props
}: SceneActionProps) {
	return (
		<Pressable
			{...props}
			role="button"
			aria-label={label}
			aria-pressed={Platform.OS === "web" ? selected : undefined}
			aria-selected={Platform.OS === "web" ? undefined : selected}
			style={[
				styles.action,
				style?.padding === undefined && styles.actionPadding,
				selected ? styles.selected : surfaces[surface],
				style,
			]}
		/>
	);
}

function Media({ source, visible, onLoad, onError }: SceneMediaProps) {
	return (
		<Image
			source={source}
			resizeMode="cover"
			accessible={false}
			style={[styles.media, !visible && styles.hiddenMedia]}
			onLoad={onLoad}
			onError={onError}
		/>
	);
}

function Spinner() {
	return (
		<ActivityIndicator
			size="small"
			color={styles.secondary.color}
			aria-hidden
		/>
	);
}

export const nativeScene: Scene = {
	Spinner,
	Box,
	Label,
	Action,
	Media,
	Rail: ({ style, ...props }) => (
		<ScrollView
			{...props}
			horizontal
			showsHorizontalScrollIndicator={false}
			contentContainerStyle={style}
		/>
	),
	Group: SkeletonGroup,
	Block: ({ style, ...props }) => (
		<View {...props} style={[styles.block, style]} />
	),
};
