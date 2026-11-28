import { createContext, use, useEffect, useEffectEvent, useRef } from "react";
import {
	Modal,
	Platform,
	Pressable,
	ScrollView,
	useWindowDimensions,
	View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "./tailwind-controls";
import type {
	ToolDrawerButtonProps,
	ToolDrawerProps,
	ToolDrawerTriggerProps,
} from "./tool-drawer.types";

const ToolDrawerChange = createContext<ToolDrawerProps["onOpenChange"] | null>(
	null,
);

export function ToolDrawer({
	isOpen,
	onOpenChange,
	onClosed,
	"aria-label": label,
	trigger,
	header,
	children,
}: ToolDrawerProps) {
	const wasOpen = useRef(isOpen);
	const { height } = useWindowDimensions();
	const insets = useSafeAreaInsets();
	const isIOS = Platform.OS === "ios";
	const notifyClosed = useEffectEvent(onClosed);

	useEffect(() => {
		if (isIOS) return;
		const justClosed = wasOpen.current && !isOpen;
		wasOpen.current = isOpen;
		// RN only reports onDismiss on iOS. Android removes the unanimated
		// native modal when visible becomes false.
		if (justClosed) {
			const frame = requestAnimationFrame(() => notifyClosed());
			return () => cancelAnimationFrame(frame);
		}
	}, [isIOS, isOpen]);

	function handleClose() {
		onOpenChange(false);
	}

	return (
		<ToolDrawerChange.Provider value={onOpenChange}>
			{trigger}
			<Modal
				animationType={isIOS ? "slide" : "none"}
				transparent
				visible={isOpen}
				onRequestClose={handleClose}
				onDismiss={isIOS ? onClosed : undefined}
			>
				<View className="flex-1 justify-end">
					<Pressable
						accessible={false}
						className="absolute inset-0 bg-scrim"
						onPress={handleClose}
					/>
					<View
						aria-label={label}
						accessibilityViewIsModal
						className="w-full max-w-[480px] self-center overflow-hidden rounded-t-[16px] bg-surface-primary"
						style={{
							maxHeight: Math.max(0, height - insets.top - 12),
							paddingBottom: insets.bottom + 20,
						}}
					>
						{header}
						<ScrollView
							keyboardShouldPersistTaps="handled"
							style={{
								maxHeight: Math.max(
									0,
									height - insets.top - insets.bottom - 100,
								),
							}}
						>
							{children}
						</ScrollView>
					</View>
				</View>
			</Modal>
		</ToolDrawerChange.Provider>
	);
}

export function ToolDrawerTrigger({
	isOpen,
	...props
}: ToolDrawerTriggerProps) {
	const changeOpen = use(ToolDrawerChange);
	return (
		<Button
			{...props}
			aria-expanded={isOpen}
			aria-pressed={isOpen}
			aria-haspopup="dialog"
			onPress={() => changeOpen?.(true)}
		/>
	);
}

export function ToolDrawerCloseButton(props: ToolDrawerButtonProps) {
	const changeOpen = use(ToolDrawerChange);
	return <Button {...props} onPress={() => changeOpen?.(false)} />;
}
