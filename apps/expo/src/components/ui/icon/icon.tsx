import type { LucideIcon } from "lucide-react-native";
import type { ComponentProps } from "react";
import { Svg } from "react-native-svg";
import { withUniwind } from "uniwind";

const ICON_CLASS_PROPS = {
	color: { fromClassName: "colorClassName", styleProperty: "accentColor" },
	fill: { fromClassName: "fillClassName", styleProperty: "accentColor" },
} as const;

const IconSvg = withUniwind(Svg, ICON_CLASS_PROPS);

export type IconProps = ComponentProps<typeof IconSvg> & {
	size?: number;
};

/** Themes a Lucide icon with Uniwind accent classes for its stroke and fill. */
export function fromLucide(LucideComponent: LucideIcon) {
	const StyledIcon = withUniwind(LucideComponent, ICON_CLASS_PROPS);

	return function AppIcon({
		colorClassName = "accent-label-primary",
		fillClassName = "accent-transparent",
		...props
	}: IconProps) {
		return (
			<StyledIcon
				colorClassName={colorClassName}
				fillClassName={fillClassName}
				{...props}
			/>
		);
	};
}

/** Draws an icon with Lucide's grid and stroke defaults. */
export function Icon({
	size = 24,
	colorClassName = "accent-label-primary",
	fillClassName = "accent-transparent",
	...props
}: IconProps) {
	return (
		<IconSvg
			width={size}
			height={size}
			viewBox="0 0 24 24"
			stroke="currentColor"
			strokeWidth={2}
			strokeLinecap="round"
			strokeLinejoin="round"
			colorClassName={colorClassName}
			fillClassName={fillClassName}
			{...props}
		/>
	);
}
