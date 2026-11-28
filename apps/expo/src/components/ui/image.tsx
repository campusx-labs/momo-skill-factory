import { Image as ExpoImage } from "expo-image";
import type { ComponentPropsWithRef } from "react";
import { StyleSheet, View, type ViewProps } from "react-native";
import { withUniwind } from "uniwind";

const styles = StyleSheet.create({
	fill: { ...StyleSheet.absoluteFill, width: "100%", height: "100%" },
});

const ImageContent = withUniwind(ExpoImage, {
	tintColor: {
		fromClassName: "tintColorClassName",
		styleProperty: "accentColor",
	},
});
export type ImageProps = Omit<
	ComponentPropsWithRef<typeof ImageContent>,
	"style"
> &
	Pick<ViewProps, "className" | "style">;

/** The host owns layout and clipping. The image fills the host. */
export function Image({ className = "", style, ...props }: ImageProps) {
	return (
		<View
			className={["relative overflow-hidden", className].join(" ")}
			style={style}
		>
			<ImageContent {...props} style={styles.fill} />
		</View>
	);
}
