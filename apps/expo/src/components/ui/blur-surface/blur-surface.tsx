import { BlurView } from "expo-blur";
import {
	type ComponentRef,
	type ReactNode,
	type RefObject,
	useEffect,
	useState,
} from "react";
import {
	AccessibilityInfo,
	Platform,
	StyleSheet,
	View,
	type ViewProps,
} from "react-native";

const darkTint = Platform.OS === "web" ? "dark" : "systemMaterialDark";

interface BlurSurfaceProps extends ViewProps {
	children: ReactNode;
	blurTarget?: RefObject<ComponentRef<typeof View> | null>;
}

/**
 * Uses blur where supported, with a solid material for reduced transparency or older Android.
 * Android blur samples the supplied target; preference listeners are removed on unmount.
 */
export function BlurSurface({
	children,
	blurTarget,
	className = "",
	...props
}: BlurSurfaceProps) {
	const [useSolidMaterial, setUseSolidMaterial] = useState(true);

	useEffect(() => {
		if (Platform.OS === "web") {
			const preference = window.matchMedia(
				"(prefers-reduced-transparency: reduce)",
			);
			const supportsBlur =
				typeof CSS !== "undefined" &&
				(CSS.supports("backdrop-filter", "blur(1px)") ||
					CSS.supports("-webkit-backdrop-filter", "blur(1px)"));
			function updatePreference() {
				setUseSolidMaterial(preference.matches || !supportsBlur);
			}
			updatePreference();
			preference.addEventListener("change", updatePreference);
			return () => preference.removeEventListener("change", updatePreference);
		}

		if (Platform.OS === "ios") {
			let active = true;
			AccessibilityInfo.isReduceTransparencyEnabled()
				.then((enabled) => {
					if (active) setUseSolidMaterial(enabled);
				})
				.catch(() => {
					if (active) setUseSolidMaterial(true);
				});
			const subscription = AccessibilityInfo.addEventListener(
				"reduceTransparencyChanged",
				setUseSolidMaterial,
			);
			return () => {
				active = false;
				subscription.remove();
			};
		}

		setUseSolidMaterial(
			Platform.OS !== "android" || Number(Platform.Version) < 31,
		);
	}, []);

	return (
		<View
			{...props}
			className={[
				"flex flex-col flex-1 relative overflow-hidden border border-separator web:transition-[width] web:duration-150 web:ease-[cubic-bezier(0.25,0.1,0.25,1)]",
				useSolidMaterial ? "bg-surface-sidebar" : "bg-transparent",
				className,
			].join(" ")}
		>
			{!useSolidMaterial && (
				<>
					<BlurView
						pointerEvents="none"
						blurTarget={blurTarget}
						blurMethod={
							Platform.OS === "android" && blurTarget
								? "dimezisBlurViewSdk31Plus"
								: "none"
						}
						intensity={Platform.select({ android: 80, ios: 60, default: 48 })}
						blurReductionFactor={3}
						tint={darkTint}
						style={StyleSheet.absoluteFill}
					/>
					<View className="pointer-events-none absolute inset-0 bg-accent-primary opacity-[0.03]" />
				</>
			)}
			{children}
		</View>
	);
}
