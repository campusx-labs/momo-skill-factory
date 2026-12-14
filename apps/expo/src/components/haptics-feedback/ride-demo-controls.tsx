import { useRef, useState } from "react";
import { Platform, View } from "react-native";
import { Button } from "@/components/ui/button";
import { RotateCcw, SlidersHorizontal, X } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import {
	ToolDrawer,
	ToolDrawerCloseButton,
	ToolDrawerTrigger,
	type ToolDrawerTriggerHandle,
} from "@/components/ui/tool-drawer";
import type { RideDemo } from "@/hooks/haptics-feedback/use-ride-demo";

export function RideDemoControls({ demo }: { demo: RideDemo }) {
	const [open, setOpen] = useState(false);
	const trigger = useRef<ToolDrawerTriggerHandle | null>(null);

	function handleReplay() {
		demo.reset();
		setOpen(false);
	}

	function handleClosed() {
		if (Platform.OS === "web") trigger.current?.focus();
	}

	return (
		<ToolDrawer
			aria-label="Ride haptics settings"
			isOpen={open}
			onOpenChange={setOpen}
			onClosed={handleClosed}
			trigger={
				<ToolDrawerTrigger
					ref={(target) => {
						trigger.current = target;
					}}
					isOpen={open}
					aria-label="Open ride haptics settings"
					className="size-11 rounded-full bg-ride-surface p-0"
				>
					<SlidersHorizontal size={20} />
				</ToolDrawerTrigger>
			}
			header={
				<View className="flex-row items-center border-b border-separator px-3 py-2">
					<ToolDrawerCloseButton
						className="size-11 p-0"
						aria-label="Close ride settings"
					>
						<X size={22} />
					</ToolDrawerCloseButton>
					<Text
						className="flex-1 text-center"
						size="callout"
						emphasized
						role="heading"
						aria-level={2}
					>
						Feel the difference
					</Text>
					<View className="w-11" />
				</View>
			}
		>
			<View className="gap-4 p-5">
				<View
					className="flex-row gap-1 rounded-[10px] bg-fill-quaternary p-1"
					role="group"
					aria-label="Compare haptic feedback"
				>
					{[false, true].map((value) => {
						const label = value ? "After" : "Before";
						const active = demo.enabled === value;
						return (
							<Button
								key={label}
								className={[
									"flex-1 rounded-lg",
									active ? "bg-label-primary" : "hover:bg-fill-quaternary",
								].join(" ")}
								aria-label={label}
								aria-pressed={active}
								onPress={() => demo.setEnabled(value)}
							>
								<Text
									size="callout"
									emphasized
									className={active ? "text-surface-primary" : undefined}
								>
									{label}
								</Text>
							</Button>
						);
					})}
				</View>
				<Text
					size="footnote"
					className="text-label-secondary"
					role="status"
					aria-live="polite"
				>
					{demo.enabled ? "Haptic feedback on." : "Haptic feedback off."}
				</Text>
				<Button
					filled
					className="min-h-12 gap-2"
					icon={<RotateCcw size={16} />}
					aria-label="Replay ride"
					onPress={handleReplay}
				>
					<Text size="callout">Replay ride</Text>
				</Button>
				{Platform.OS === "web" && (
					<Text size="caption1" className="text-label-secondary">
						Use a supported phone to feel the difference.
					</Text>
				)}
			</View>
		</ToolDrawer>
	);
}
