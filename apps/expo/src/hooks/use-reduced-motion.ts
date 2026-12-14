import { useEffect, useState } from "react";
import { AccessibilityInfo, Platform } from "react-native";

/** Updates mounted skeletons when the system preference changes. Reanimated reads only the startup value. */
export function useReducedMotion() {
	const [reduced, setReduced] = useState(true);

	useEffect(() => {
		if (Platform.OS === "web") {
			const media = window.matchMedia("(prefers-reduced-motion: reduce)");
			function update() {
				setReduced(media.matches);
			}
			update();
			media.addEventListener("change", update);
			return () => media.removeEventListener("change", update);
		}

		let current = true;
		let changed = false;
		const subscription = AccessibilityInfo.addEventListener(
			"reduceMotionChanged",
			(value) => {
				changed = true;
				setReduced(value);
			},
		);
		void AccessibilityInfo.isReduceMotionEnabled().then(
			(value) => {
				if (current && !changed) setReduced(value);
			},
			() => {
				if (current && !changed) setReduced(true);
			},
		);
		return () => {
			current = false;
			subscription.remove();
		};
	}, []);

	return reduced;
}
