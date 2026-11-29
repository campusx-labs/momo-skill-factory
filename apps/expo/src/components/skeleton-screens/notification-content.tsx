import { type ComponentRef, useRef, useState } from "react";
import { AccessibilityInfo, Platform } from "react-native";
import { ArrowLeft, Bell, Settings } from "@/components/ui/icons";
import { Sheet } from "@/components/ui/sheet";
import { Button, View } from "@/components/ui/tailwind-controls";
import { Text } from "@/components/ui/text";
import type { VideoNotificationsProps } from "./video-notifications.types";

export function NotificationSettingsButton({
	onPress,
}: {
	onPress: () => void;
}) {
	return (
		<Button
			aria-label="Open loading settings"
			className="w-11 p-0"
			onPress={onPress}
		>
			<Settings size={22} />
		</Button>
	);
}

export function NotificationEmpty() {
	return (
		<View className="min-h-[260px] flex-1 items-center justify-center gap-3 px-4 py-8">
			<Bell size={40} colorClassName="accent-label-secondary" aria-hidden />
			<Text size="headline" emphasized>
				You're all caught up
			</Text>
			<Text size="subheadline" className="text-label-secondary">
				No new notifications.
			</Text>
		</View>
	);
}

export function CompactVideoNotifications({
	onOpenSettings,
}: VideoNotificationsProps) {
	const [open, setOpen] = useState(false);
	const bell = useRef<ComponentRef<typeof Button>>(null);
	const settingsAfterClose = useRef(false);

	function openSettings() {
		settingsAfterClose.current = true;
		setOpen(false);
	}

	function afterClose() {
		if (settingsAfterClose.current) {
			settingsAfterClose.current = false;
			onOpenSettings();
			return;
		}
		const trigger = bell.current;
		if (Platform.OS === "web") trigger?.focus();
		else if (trigger)
			AccessibilityInfo.sendAccessibilityEvent(trigger, "focus");
	}

	return (
		<>
			<Button
				ref={bell}
				aria-label="Notifications"
				aria-haspopup="dialog"
				aria-expanded={open}
				className="w-11 p-0"
				onPress={() => setOpen(true)}
			>
				<Bell size={23} />
			</Button>
			<Sheet
				isOpen={open}
				onOpenChange={setOpen}
				onClosed={afterClose}
				height="85%"
				aria-label="Notifications"
				header={(closeButton) => (
					<View className="min-h-14 flex-row items-center gap-2 border-b border-separator bg-video-surface px-4">
						<Button
							ref={closeButton}
							aria-label="Close notifications"
							className="w-11 p-0"
							onPress={() => setOpen(false)}
						>
							<ArrowLeft size={22} />
						</Button>
						<Text
							size="headline"
							emphasized
							role="heading"
							aria-level={2}
							className="min-w-0 flex-1"
						>
							Notifications
						</Text>
						<NotificationSettingsButton onPress={openSettings} />
					</View>
				)}
			>
				<View className="flex-1 bg-video-surface">
					<NotificationEmpty />
				</View>
			</Sheet>
		</>
	);
}
