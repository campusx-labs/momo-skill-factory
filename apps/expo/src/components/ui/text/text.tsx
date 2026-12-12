import type { ComponentPropsWithRef } from "react";
import { Text as NativeText } from "react-native";
import { type TypographyProps, useTypography } from "./typography";

export type TextProps = ComponentPropsWithRef<typeof NativeText> &
	TypographyProps;

export function Text({
	size = "body",
	emphasized = false,
	selectable,
	className = "",
	...props
}: TextProps) {
	const typography = useTypography(size, emphasized);
	return (
		<NativeText
			{...props}
			selectable={selectable}
			className={[
				typography,
				selectable ? "web:select-text web:app-selection" : "",
				className,
			].join(" ")}
		/>
	);
}
