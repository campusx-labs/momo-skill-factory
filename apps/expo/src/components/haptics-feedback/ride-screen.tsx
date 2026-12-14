import { useState } from "react";
import { useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DrawerMenuButton } from "@/components/common/drawer-menu-button";
import { Navigation } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { useRideDemo } from "@/hooks/haptics-feedback/use-ride-demo";
import { useDesktopLayout } from "@/hooks/use-desktop-layout";
import { RideDemoControls } from "./ride-demo-controls";
import { RideMap } from "./ride-map";
import { RideSheet } from "./ride-sheet";

export default function RideScreen() {
	const [expanded, setExpanded] = useState(false);
	const demo = useRideDemo();
	const desktop = useDesktopLayout();
	const insets = useSafeAreaInsets();
	const { height } = useWindowDimensions();
	const panelHeight = desktop
		? Math.max(280, height - 140)
		: Math.max(
				230,
				expanded && demo.phase === "choose" && !demo.adjusting
					? height - insets.top - 100
					: height * 0.64,
			);
	const sheet = (
		<RideSheet
			demo={demo}
			desktop={desktop}
			maxHeight={panelHeight}
			bottomInset={desktop ? 0 : insets.bottom}
			expanded={expanded}
			onExpandedChange={setExpanded}
		/>
	);

	return (
		<View
			className="flex-1 bg-ride-map"
			style={{ paddingTop: desktop ? 0 : insets.top }}
		>
			<View className="relative flex-1 overflow-hidden">
				<RideMap
					key={demo.runId}
					phase={demo.phase}
					pickupIndex={demo.pickupIndex}
					adjusting={demo.adjusting}
					rideId={demo.rideId}
					minutesAway={demo.minutesAway}
					desktop={desktop}
					onPickup={demo.commitPickup}
				/>
				<View
					className={[
						"absolute top-[18px] flex-row items-center gap-3",
						desktop ? "inset-x-7" : "inset-x-4",
					].join(" ")}
					pointerEvents="box-none"
				>
					{!desktop && (
						<View className="rounded-full bg-ride-surface">
							<DrawerMenuButton aria-label="Open demo navigation" />
						</View>
					)}
					<View className="flex-1" pointerEvents="none" />
					<RideDemoControls demo={demo} />
				</View>
				{demo.adjusting && (
					<View
						className="absolute top-20 flex-row items-center self-center gap-2 rounded-[20px] bg-ride-surface px-[14px] py-[10px]"
						pointerEvents="none"
					>
						<Navigation size={14} />
						<Text size="footnote">Drag the pin to set your pickup</Text>
					</View>
				)}
				{desktop && (
					<View className="absolute left-7 top-[88px] w-[380px]">{sheet}</View>
				)}
			</View>
			{!desktop && sheet}
		</View>
	);
}
