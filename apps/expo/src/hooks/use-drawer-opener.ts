import { useNavigation } from "expo-router";
import { useDrawerStatus } from "expo-router/drawer";
import { DrawerActions } from "expo-router/react-navigation";
import { useEffect, useRef } from "react";
import { Platform } from "react-native";

type DrawerFocusTarget = { focus: () => void; blur: () => void };

/**
 * Opens the skill drawer and, on web, returns keyboard focus to the control that
 * opened it once the drawer closes. Each caller tracks only the drawers it opened.
 */
export function useDrawerOpener() {
	const navigation = useNavigation();
	const drawerStatus = useDrawerStatus();
	const previousStatus = useRef(drawerStatus);
	const returnTarget = useRef<(() => DrawerFocusTarget | null) | null>(null);

	useEffect(() => {
		if (drawerStatus === "closed" && previousStatus.current === "open") {
			const target = returnTarget.current;
			returnTarget.current = null;
			// Skip when the drawer closed because the user navigated to another demo.
			if (Platform.OS === "web" && navigation.isFocused()) target?.()?.focus();
		}
		previousStatus.current = drawerStatus;
	}, [drawerStatus, navigation]);

	return (getReturnTarget?: () => DrawerFocusTarget | null) => {
		returnTarget.current = getReturnTarget ?? null;
		// The drawer hides this screen from assistive technology; release focus first.
		if (Platform.OS === "web") getReturnTarget?.()?.blur();
		navigation.dispatch(DrawerActions.openDrawer());
	};
}
