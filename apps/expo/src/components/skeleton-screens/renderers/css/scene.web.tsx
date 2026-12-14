import { Asset } from "expo-asset";
import type { CSSProperties } from "react";
import { useAppActive } from "@/hooks/use-app-active";
import type {
	Scene,
	SceneActionProps,
	SceneBoxProps,
	SceneLabelProps,
	SceneMediaProps,
} from "../scene.types";
import "./scene.css";

function Box({
	children,
	surface,
	style,
	testID,
	topSeparator,
}: SceneBoxProps) {
	return (
		<div
			className="video-css-box"
			data-surface={surface}
			data-top-separator={topSeparator || undefined}
			data-testid={testID}
			style={style as CSSProperties}
		>
			{children}
		</div>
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
		<span
			className="video-css-label"
			data-size={size}
			data-emphasized={emphasized || undefined}
			data-secondary={secondary || undefined}
			role={status ? "status" : undefined}
			aria-live={status ? "polite" : undefined}
			style={
				lines
					? {
							display: "-webkit-box",
							WebkitBoxOrient: "vertical",
							WebkitLineClamp: lines,
							overflow: "hidden",
						}
					: undefined
			}
		>
			{children}
		</span>
	);
}

function Action({
	label,
	selected,
	disabled,
	onPress,
	children,
	surface = "chip",
	style,
	testID,
}: SceneActionProps) {
	return (
		<button
			type="button"
			className="video-css-box video-css-action"
			data-surface={surface}
			aria-label={label}
			aria-pressed={selected}
			disabled={disabled}
			onClick={onPress}
			data-testid={testID}
			style={style as CSSProperties}
		>
			{children}
		</button>
	);
}

function Group({ children, style, testID }: SceneBoxProps) {
	const animate = useAppActive();
	return (
		<div
			className="video-css-box video-css-group"
			aria-hidden="true"
			data-animate={animate || undefined}
			data-testid={testID}
			style={style as CSSProperties}
		>
			{children}
		</div>
	);
}

function Media({ source, visible, onLoad, onError }: SceneMediaProps) {
	return (
		<img
			src={Asset.fromModule(source).uri}
			alt=""
			className="video-css-media"
			data-pending={!visible || undefined}
			onLoad={onLoad}
			onError={onError}
		/>
	);
}

function Spinner() {
	return <span className="video-css-spinner" aria-hidden="true" />;
}

export const cssScene: Scene = {
	Spinner,
	Media,
	Box,
	Label,
	Action,
	Group,
	Rail: ({ children, style, testID }) => (
		<div
			className="video-css-box video-css-rail"
			style={style as CSSProperties}
			data-testid={testID}
		>
			{children}
		</div>
	),
	Block: ({ style, testID }) => (
		<div
			className="video-css-block"
			style={style as CSSProperties}
			data-testid={testID}
		/>
	),
};
