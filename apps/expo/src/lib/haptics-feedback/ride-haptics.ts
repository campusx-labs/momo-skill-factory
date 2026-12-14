import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

export type RideCue = "selection" | "snap" | "assigned" | "arrival";

/** Native presets keep device preferences/fallbacks in the platform's hands. */
export async function playRideHaptic(cue: RideCue) {
	try {
		if (Platform.OS === "android") {
			const effect =
				cue === "selection"
					? Number(Platform.Version) >= 34
						? Haptics.AndroidHaptics.Segment_Tick
						: Haptics.AndroidHaptics.Clock_Tick
					: cue === "snap"
						? Haptics.AndroidHaptics.Gesture_End
						: Haptics.AndroidHaptics.Confirm;
			await Haptics.performAndroidHapticsAsync(effect);
		} else if (Platform.OS === "ios") {
			if (cue === "selection") await Haptics.selectionAsync();
			else if (cue === "snap")
				await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
			else
				await Haptics.notificationAsync(
					Haptics.NotificationFeedbackType.Success,
				);
		}
	} catch {
		// Feedback is optional; a suppressed or failed cue never changes the ride.
	}
}
