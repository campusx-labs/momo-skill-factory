import Constants from "expo-constants";
import { Platform } from "react-native";

const DEFAULT_API_PORT = "8080";

/**
 * Uses EXPO_PUBLIC_API_URL first, then the web/Expo development host on the default API port.
 * Without a development host, falls back to Android's emulator bridge or localhost on iOS.
 * Physical devices require an API address and bind configuration reachable from that device.
 */
export function getApiUrl() {
	const configured = process.env.EXPO_PUBLIC_API_URL;
	if (configured) return configured.replace(/\/$/, "");
	if (Platform.OS === "web") {
		const address = new URL(window.location.origin);
		address.port = DEFAULT_API_PORT;
		return address.origin;
	}
	const hostUri = Constants.expoConfig?.hostUri;
	if (hostUri) {
		const address = new URL(`http://${hostUri}`);
		address.port = DEFAULT_API_PORT;
		return address.origin;
	}
	return Platform.OS === "android"
		? `http://10.0.2.2:${DEFAULT_API_PORT}`
		: `http://localhost:${DEFAULT_API_PORT}`;
}
