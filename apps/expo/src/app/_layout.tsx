import "../styles/global.css";
import "../styles/heroui-styles";
import { Slot } from "expo-router";
import { AppProviders } from "@/components/common/app-providers";

export { ErrorBoundary } from "expo-router";

export default function RootLayout() {
	return (
		<AppProviders>
			<Slot />
		</AppProviders>
	);
}
