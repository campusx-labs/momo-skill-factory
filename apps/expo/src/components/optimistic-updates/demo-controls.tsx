import { type ReactNode, useRef } from "react";
import { View } from "react-native";
import { Button } from "@/components/ui/button";
import { Clock3, PanelLeft, X } from "@/components/ui/icons";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Text } from "@/components/ui/text";
import { ToolDrawer, ToolDrawerCloseButton } from "@/components/ui/tool-drawer";
import type { DemoMode } from "@/constants/optimistic-updates/demo";
import { useDesktopLayout } from "@/hooks/use-desktop-layout";

export function DemoControls({
	trigger,
	mode,
	onModeChange,
	latency,
	onLatencyChange,
	rejectNext,
	onRejectChange,
	controlsOpen,
	onControlsOpenChange,
	onOpenDrawer,
}: {
	trigger: ReactNode;
	mode: DemoMode;
	onModeChange: (mode: DemoMode) => void;
	latency: number;
	onLatencyChange: (value: number) => void;
	rejectNext: boolean;
	onRejectChange: (value: boolean) => void;
	controlsOpen: boolean;
	onControlsOpenChange: (open: boolean) => void;
	onOpenDrawer: () => void;
}) {
	const openDrawerAfterClose = useRef(false);
	// Desktop keeps the skill drawer visible as a rail.
	const isDesktop = useDesktopLayout();
	function handleOpenDrawerRequest() {
		openDrawerAfterClose.current = true;
		onControlsOpenChange(false);
	}

	function handleOpenChange(open: boolean) {
		if (open) openDrawerAfterClose.current = false;
		onControlsOpenChange(open);
	}

	function handleClosed() {
		if (!openDrawerAfterClose.current) return;
		openDrawerAfterClose.current = false;
		onOpenDrawer();
	}

	return (
		<ToolDrawer
			aria-label="Demo settings"
			isOpen={controlsOpen}
			onOpenChange={handleOpenChange}
			onClosed={handleClosed}
			trigger={trigger}
			header={
				<View className="flex flex-row items-center px-[12px] py-[8px] border-b-[1px] border-separator">
					<ToolDrawerCloseButton
						className="w-[44px] min-h-[0px] h-[44px] p-[0px]"
						aria-label="Close demo controls"
					>
						<X size={22} colorClassName="accent-label-primary" />
					</ToolDrawerCloseButton>
					<Text
						className="flex-1 min-w-[0px] text-center"
						size="callout"
						emphasized
						role="heading"
						aria-level={2}
						numberOfLines={1}
					>
						Like experience
					</Text>
					{isDesktop ? (
						<View className="w-[44px]" />
					) : (
						<Button
							className="w-[44px] min-h-[0px] h-[44px] p-[0px]"
							aria-label="Open drawer"
							onPress={handleOpenDrawerRequest}
						>
							<PanelLeft size={22} colorClassName="accent-label-primary" />
						</Button>
					)}
				</View>
			}
		>
			<View className="flex flex-col p-[20px] gap-[20px]">
				<View className="flex flex-col gap-[10px]">
					<Text size="subheadline" emphasized>
						Compare the experience
					</Text>
					<View
						className="bg-fill-quaternary flex flex-row p-[4px] rounded-[10px] gap-[4px]"
						role="group"
						aria-label="Optimistic update comparison"
					>
						{(["before", "after"] as const).map((value) => (
							<Button
								className={[
									"flex-[1_0_auto] min-h-[0px] h-[44px] rounded-[8px]",
									mode === value
										? "bg-label-primary hover:bg-label-primary active:bg-label-primary"
										: "bg-transparent hover:bg-fill-quaternary active:bg-fill-quaternary",
								].join(" ")}
								key={value}
								aria-pressed={mode === value}
								aria-label={value === "before" ? "Before" : "After"}
								onPress={() => onModeChange(value)}
							>
								<Text
									size="subheadline"
									emphasized
									className={
										mode === value
											? "text-surface-primary"
											: "text-label-primary"
									}
								>
									{value === "before" ? "Before" : "After"}
								</Text>
							</Button>
						))}
					</View>
					<Text
						className="text-label-secondary"
						size="footnote"
						role="status"
						aria-live="polite"
					>
						{mode === "after"
							? "Likes update immediately and roll back if the server rejects the change."
							: "Likes update after the server responds."}
					</Text>
				</View>
				<NetworkControls
					latency={latency}
					onLatencyChange={onLatencyChange}
					rejectNext={rejectNext}
					onRejectChange={onRejectChange}
				/>
			</View>
		</ToolDrawer>
	);
}

/** Controls latency and arms one server rejection; the label also activates the switch. */
function NetworkControls({
	latency,
	onLatencyChange,
	rejectNext,
	onRejectChange,
}: {
	latency: number;
	onLatencyChange: (value: number) => void;
	rejectNext: boolean;
	onRejectChange: (value: boolean) => void;
}) {
	return (
		<View className="flex flex-col gap-[12px]">
			<View className="flex flex-col">
				<View className="flex flex-row gap-[6px] items-center">
					<Clock3 size={16} colorClassName="accent-label-secondary" />
					<Text className="text-label-secondary flex-1" size="footnote">
						Simulated latency
					</Text>
					<Text className="text-label-primary" size="footnote" emphasized>
						{(latency / 1000).toFixed(1)}s
					</Text>
				</View>
				<View className="web:ml-[22px] web:mt-[-6px]">
					<Slider
						minValue={500}
						maxValue={5000}
						step={500}
						value={latency}
						onChange={onLatencyChange}
						aria-label="Simulated server latency"
						aria-valuetext={`${(latency / 1000).toFixed(1)} seconds`}
					/>
				</View>
			</View>
			<Switch
				className="pr-[4px]"
				isSelected={rejectNext}
				onChange={onRejectChange}
				aria-label="Reject next like"
				label={<Text size="subheadline">Reject next like</Text>}
			/>
		</View>
	);
}
