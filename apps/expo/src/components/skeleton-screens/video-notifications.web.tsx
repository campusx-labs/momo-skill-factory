import { useEffect, useState } from "react";
import { useWindowDimensions } from "react-native";
import { Bell, X } from "@/components/ui/icons";
import { Popover } from "@/components/ui/popover";
import { Button, View } from "@/components/ui/tailwind-controls";
import { Text } from "@/components/ui/text";
import {
	CompactVideoNotifications,
	NotificationEmpty,
	NotificationSettingsButton,
} from "./notification-content";
import type { VideoNotificationsProps } from "./video-notifications.types";

export function VideoNotifications(props: VideoNotificationsProps) {
	const { width } = useWindowDimensions();
	return width >= 768 ? (
		<WideVideoNotifications {...props} />
	) : (
		<CompactVideoNotifications {...props} />
	);
}

function WideVideoNotifications({ onOpenSettings }: VideoNotificationsProps) {
	const [open, setOpen] = useState(false);
	const [settingsPending, setSettingsPending] = useState(false);

	// Give the popover's focus scope time to release before opening the settings drawer.
	useEffect(() => {
		if (!settingsPending) return;
		const frame = requestAnimationFrame(() => {
			setSettingsPending(false);
			onOpenSettings();
		});
		return () => cancelAnimationFrame(frame);
	}, [settingsPending, onOpenSettings]);

	function openSettings() {
		setOpen(false);
		setSettingsPending(true);
	}

	function closeNotifications() {
		setOpen(false);
	}

	return (
		<Popover
			isOpen={open}
			onOpenChange={setOpen}
			aria-label="Notifications"
			trigger={<Bell size={23} />}
			triggerClassName="app-button w-11 p-0"
			className="z-50 w-[480px] max-w-[calc(100vw-24px)] overflow-y-auto rounded-xl border border-separator bg-video-surface shadow-xl"
		>
			<View className="min-h-14 flex-row items-center border-b border-separator px-4">
				<Text
					size="headline"
					emphasized
					role="heading"
					aria-level={2}
					className="flex-1"
				>
					Notifications
				</Text>
				<Button
					aria-label="Close notifications"
					className="w-11 p-0"
					onPress={closeNotifications}
				>
					<X size={22} />
				</Button>
				<NotificationSettingsButton onPress={openSettings} />
			</View>
			<NotificationEmpty />
		</Popover>
	);
}
