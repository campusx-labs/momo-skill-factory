import { type ComponentRef, useRef } from "react";
import type { View as NativeView } from "react-native";
import { Menu } from "@/components/ui/icons";
import { Button } from "@/components/ui/tailwind-controls";
import { useDesktopLayout } from "@/hooks/use-desktop-layout";
import { useDrawerOpener } from "@/hooks/use-drawer-opener";

/**
 * Opens the skill drawer from a compact demo header. Desktop keeps the drawer
 * visible as a rail, so the button renders nothing there.
 */
export function DrawerMenuButton() {
	const isDesktop = useDesktopLayout();
	const button = useRef<ComponentRef<typeof NativeView>>(null);
	const openDrawer = useDrawerOpener();

	if (isDesktop) return null;

	return (
		<Button
			ref={button}
			className="w-[44px] min-h-[0px] h-[44px] p-[0px]"
			aria-label="Open skill drawer"
			onPress={() => openDrawer(() => button.current)}
		>
			<Menu size={23} />
		</Button>
	);
}
