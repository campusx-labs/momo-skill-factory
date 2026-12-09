import { type ReactNode, useRef } from "react";
import { Platform } from "react-native";
import { PanelLeft, X } from "@/components/ui/icons";
import { Button, View } from "@/components/ui/tailwind-controls";
import { Text } from "@/components/ui/text";
import { ToolDrawer, ToolDrawerCloseButton } from "@/components/ui/tool-drawer";
import {
	feedModes,
	imageScenarios,
	type LoadingSettings,
	outcomes,
	sectionTargets,
	setups,
	speeds,
} from "@/constants/skeleton-screens/demo";
import { useDesktopLayout } from "@/hooks/use-desktop-layout";

type Props = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	settings: LoadingSettings;
	onChange: <Key extends keyof LoadingSettings>(
		key: Key,
		value: LoadingSettings[Key],
	) => void;
	onReplay: () => void;
	onOpenDrawer: () => void;
	trigger: ReactNode;
};

export function DemoControls({
	open,
	onOpenChange,
	settings,
	onChange,
	onReplay,
	onOpenDrawer,
	trigger,
}: Props) {
	const openDrawerAfterClose = useRef(false);
	// Desktop keeps the skill drawer visible as a rail.
	const isDesktop = useDesktopLayout();

	function handleOpenChange(next: boolean) {
		if (next) openDrawerAfterClose.current = false;
		onOpenChange(next);
	}

	function handleDrawerRequest() {
		openDrawerAfterClose.current = true;
		onOpenChange(false);
	}

	function handleClosed() {
		if (!openDrawerAfterClose.current) return;
		openDrawerAfterClose.current = false;
		onOpenDrawer();
	}

	return (
		<ToolDrawer
			aria-label="Loading settings"
			isOpen={open}
			onOpenChange={handleOpenChange}
			onClosed={handleClosed}
			trigger={trigger}
			header={
				<View className="flex-row items-center border-b border-separator px-3 py-2">
					<ToolDrawerCloseButton
						aria-label="Close loading settings"
						className="w-11 p-0"
					>
						<X size={22} />
					</ToolDrawerCloseButton>
					<Text
						size="callout"
						emphasized
						role="heading"
						aria-level={2}
						className="flex-1 text-center"
					>
						Loading experience
					</Text>
					{isDesktop ? (
						<View className="w-11" />
					) : (
						<Button
							aria-label="Open drawer"
							onPress={handleDrawerRequest}
							className="w-11 p-0"
						>
							<PanelLeft size={22} />
						</Button>
					)}
				</View>
			}
		>
			<View className="gap-5 p-5">
				<View className="gap-2">
					<ChoiceGroup
						label="Compare the experience"
						options={feedModes}
						value={settings.mode}
						onChange={(value) => onChange("mode", value)}
						stretch
					/>
					<Text size="footnote" className="text-label-secondary">
						{settings.mode === "before"
							? "A spinner while you wait. The same videos, the same loading time."
							: "See the shape of your feed while videos load."}
					</Text>
				</View>
				<View className="gap-2">
					<ChoiceGroup
						label="Application setup"
						options={setups.filter(
							({ value }) => Platform.OS === "web" || value !== "css",
						)}
						value={settings.setup}
						onChange={(value) => onChange("setup", value)}
					/>
					<Text size="footnote" className="text-label-secondary">
						{setups.find(({ value }) => value === settings.setup)?.description}
						{settings.setup === "native" && Platform.OS === "web"
							? " Web preview."
							: ""}
					</Text>
					{Platform.OS !== "web" && (
						<Text size="caption1" className="text-label-secondary">
							React + CSS is available in the browser.
						</Text>
					)}
				</View>
				<ChoiceGroup
					label="Videos and description speed"
					options={speeds}
					value={settings.latency}
					onChange={(value) => onChange("latency", value)}
					stretch
				/>
				<View className="gap-2">
					<ChoiceGroup
						label="Image loading"
						options={imageScenarios}
						value={settings.images}
						onChange={(value) => onChange("images", value)}
					/>
					<Text size="footnote" className="text-label-secondary">
						Images finish independently of titles. Mixed speeds reveal them as
						each thumbnail becomes available.
					</Text>
				</View>
				<ChoiceGroup
					label="Feed response"
					options={outcomes}
					value={settings.outcome}
					onChange={(value) => onChange("outcome", value)}
					stretch
				/>
				<View className="gap-3">
					<Text size="subheadline" emphasized>
						Other sections
					</Text>
					<Text size="footnote" className="text-label-secondary">
						Channels, Shorts, profiles, descriptions, and comments load
						independently of the video feed.
					</Text>
					<ChoiceGroup
						label="Section speed"
						options={speeds}
						value={settings.sectionLatency}
						onChange={(value) => onChange("sectionLatency", value)}
						stretch
					/>
					<ChoiceGroup
						label="Section response"
						options={outcomes}
						value={settings.sectionOutcome}
						onChange={(value) => onChange("sectionOutcome", value)}
						stretch
					/>
					<ChoiceGroup
						label="Apply response to"
						options={sectionTargets}
						value={settings.sectionTarget}
						onChange={(value) => onChange("sectionTarget", value)}
					/>
				</View>
				<Button
					className="rounded-full bg-label-primary"
					onPress={onReplay}
					aria-label="Replay first load"
				>
					<Text size="subheadline" emphasized className="text-video-surface">
						Replay first load
					</Text>
				</Button>
				<Text size="footnote" className="text-label-secondary">
					Choose your settings, then replay the first load. Error and empty
					responses apply once per section per replay. Thumbnails use bundled
					demo artwork.
				</Text>
			</View>
		</ToolDrawer>
	);
}

function ChoiceGroup<T extends string | number>({
	label,
	options,
	value,
	onChange,
	stretch = false,
}: {
	label: string;
	options: readonly { value: T; label: string }[];
	value: T;
	onChange: (value: T) => void;
	stretch?: boolean;
}) {
	return (
		<View className="gap-2" role="group" aria-label={label}>
			<Text size="subheadline" emphasized>
				{label}
			</Text>
			<View className="flex-row flex-wrap gap-2">
				{options.map((option) => (
					<Button
						key={option.value}
						onPress={() => onChange(option.value)}
						aria-pressed={value === option.value}
						aria-label={`${label}: ${option.label}`}
						className={[
							"rounded-lg px-3",
							stretch ? "flex-1" : "",
							value === option.value
								? "bg-video-selected border-label-primary"
								: "bg-video-chip",
						].join(" ")}
					>
						<Text size="footnote" emphasized={value === option.value}>
							{option.label}
						</Text>
					</Button>
				))}
			</View>
		</View>
	);
}
