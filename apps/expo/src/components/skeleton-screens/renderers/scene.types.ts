import type { ComponentType, ReactNode } from "react";
import type { ViewStyle } from "react-native";

/** Geometry used by both React Native styles and CSS inline layout. */
type SceneStyle = Pick<
	ViewStyle,
	| "alignItems"
	| "aspectRatio"
	| "borderWidth"
	| "position"
	| "borderRadius"
	| "flex"
	| "flexBasis"
	| "flexDirection"
	| "flexGrow"
	| "flexShrink"
	| "flexWrap"
	| "gap"
	| "height"
	| "justifyContent"
	| "maxWidth"
	| "minHeight"
	| "minWidth"
	| "overflow"
	| "padding"
	| "paddingBottom"
	| "paddingLeft"
	| "paddingRight"
	| "paddingTop"
	| "width"
	| "top"
	| "right"
	| "bottom"
>;

type BoxProps = {
	children?: ReactNode;
	style?: SceneStyle;
	testID?: string;
};

export type Surface = "chip" | "skeleton" | "media-overlay";

export type SceneBoxProps = BoxProps & {
	surface?: Surface;
	topSeparator?: boolean;
};

export type SceneLabelProps = {
	children?: ReactNode;
	size?: "caption1" | "footnote" | "subheadline" | "title2";
	emphasized?: boolean;
	secondary?: boolean;
	lines?: number;
	status?: boolean;
};

export type SceneActionProps = SceneBoxProps & {
	label: string;
	onPress?: () => void;
	selected?: boolean;
	disabled?: boolean;
};

export type SceneMediaProps = {
	source: number;
	visible: boolean;
	onLoad: () => void;
	onError: () => void;
};

export type Scene = {
	Media: ComponentType<SceneMediaProps>;
	MediaFailureIcon?: ComponentType;
	Spinner?: ComponentType;
	Box: ComponentType<SceneBoxProps>;
	Rail: ComponentType<BoxProps>;
	Label: ComponentType<SceneLabelProps>;
	Action: ComponentType<SceneActionProps>;
	Group: ComponentType<BoxProps>;
	Block: ComponentType<BoxProps>;
};
