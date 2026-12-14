import { type ComponentRef, useRef } from "react";
import type { View as NativeView } from "react-native";
import { Button } from "@/components/ui/button";
import { Menu } from "@/components/ui/icon";
import { useDesktopLayout } from "@/hooks/use-desktop-layout";
import { useDrawerOpener } from "@/hooks/use-drawer-opener";

/**
 * Opens the skill drawer from a compact demo header. Desktop keeps the drawer
 * visible as a rail, so the button renders nothing there.
 */
export function DrawerMenuButton({
	"aria-label": label = "Open skill drawer",
}: {
	"aria-label"?: string;
} = {}) {
	const isDesktop = useDesktopLayout();
	const button = useRef<ComponentRef<typeof NativeView>>(null);
	const openDrawer = useDrawerOpener();

	if (isDesktop) return null;

	return (
		<Button
			ref={button}
			className="w-[44px] min-h-[0px] h-[44px] p-[0px]"
			aria-label={label}
			onPress={() => openDrawer(() => button.current)}
		>
			<Menu size={23} />
		</Button>
	);
}
