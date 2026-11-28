import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { DarkTheme, ThemeProvider } from "expo-router/react-navigation";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { type ReactNode, useState } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppFontsContext, useLoadAppFonts } from "@/hooks/use-app-fonts";
import { useNavigationColors } from "@/hooks/use-navigation-colors";

SplashScreen.preventAutoHideAsync().catch(console.warn);

/**
 * Owns shared app providers and a single query client with explicit, user-driven recovery.
 * The drawer hides the splash on first layout so failed fonts cannot prevent app startup.
 */
export function AppProviders({ children }: { children: ReactNode }) {
	const [queryClient] = useState(
		() =>
			new QueryClient({
				defaultOptions: {
					queries: {
						staleTime: Infinity,
						gcTime: Infinity,
						retry: false,
						refetchOnWindowFocus: false,
						refetchOnReconnect: false,
						refetchOnMount: false,
					},
					mutations: { retry: false, networkMode: "always" },
				},
			}),
	);

	const fontsLoaded = useLoadAppFonts();

	const colors = useNavigationColors();
	const navigationTheme = {
		...DarkTheme,
		colors: {
			...DarkTheme.colors,
			background: colors.surfacePrimary ?? DarkTheme.colors.background,
			card: colors.surfaceSidebar ?? DarkTheme.colors.card,
			text: colors.labelPrimary ?? DarkTheme.colors.text,
			border: colors.separator ?? DarkTheme.colors.border,
			primary: colors.accent ?? DarkTheme.colors.primary,
		},
	};

	return (
		<GestureHandlerRootView style={{ flex: 1 }}>
			<SafeAreaProvider>
				<ThemeProvider value={navigationTheme}>
					<StatusBar style="light" />
					<QueryClientProvider client={queryClient}>
						<AppFontsContext.Provider value={fontsLoaded}>
							{children}
						</AppFontsContext.Provider>
					</QueryClientProvider>
				</ThemeProvider>
			</SafeAreaProvider>
		</GestureHandlerRootView>
	);
}
