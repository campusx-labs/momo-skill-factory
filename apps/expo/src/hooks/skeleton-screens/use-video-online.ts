import { useSyncExternalStore } from "react";
import { Platform } from "react-native";

function readOnline() {
	return (
		Platform.OS !== "web" ||
		typeof navigator === "undefined" ||
		navigator.onLine
	);
}

function subscribe(update: () => void) {
	if (Platform.OS !== "web" || typeof window === "undefined") return () => {};
	window.addEventListener("online", update);
	window.addEventListener("offline", update);
	return () => {
		window.removeEventListener("online", update);
		window.removeEventListener("offline", update);
	};
}

/** Detects a browser that was already offline before the query provider mounted. */
export function useVideoOnline() {
	return useSyncExternalStore(subscribe, readOnline, () => true);
}
