import { useEffect, useState } from "react";
import { Animated, Platform, View, type ViewProps } from "react-native";
import { useAppActive } from "@/hooks/use-app-active";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

/** One core animation and accessibility boundary for a group of decorative blocks. */
export function SkeletonGroup({ style, ...props }: ViewProps) {
	const [opacity] = useState(() => new Animated.Value(1));
	const active = useAppActive();
	const reducedMotion = useReducedMotion();

	useEffect(() => {
		if (!active || reducedMotion) return;
		const useNativeDriver = Platform.OS !== "web";
		const pulse = Animated.loop(
			Animated.sequence(
				[0.45, 1].map((toValue) =>
					Animated.timing(opacity, {
						toValue,
						duration: 850,
						useNativeDriver,
						isInteraction: false,
					}),
				),
			),
		);
		pulse.start();
		return () => {
			pulse.stop();
			opacity.setValue(1);
		};
	}, [active, opacity, reducedMotion]);

	return (
		<Animated.View
			{...props}
			style={[style, { opacity }]}
			aria-hidden
			accessibilityElementsHidden
			importantForAccessibility="no-hide-descendants"
			pointerEvents="none"
		/>
	);
}

export function SkeletonBlock({ className = "", ...props }: ViewProps) {
	return <View {...props} className={`rounded bg-skeleton ${className}`} />;
}
