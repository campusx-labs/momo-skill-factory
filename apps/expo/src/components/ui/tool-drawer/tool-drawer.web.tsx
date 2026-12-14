import { Drawer } from "@heroui/react";
import { useEffectEvent, useLayoutEffect, useRef } from "react";
import { useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type {
	ToolDrawerButtonProps,
	ToolDrawerProps,
	ToolDrawerTriggerProps,
} from "./tool-drawer.types";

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
	const backdrop = useRef<HTMLDivElement>(null);
	const { height } = useWindowDimensions();
	const insets = useSafeAreaInsets();
	const notifyClosed = useEffectEvent(onClosed);

	useLayoutEffect(() => {
		const justClosed = wasOpen.current && !isOpen;
		wasOpen.current = isOpen;
		if (!justClosed) return;

		let overlay = backdrop.current;
		let panel = overlay?.querySelector<HTMLElement>(".app-tool-drawer-content");
		let frame = 0;
		let timeout: ReturnType<typeof setTimeout> | undefined;

		function releaseCompletionSources() {
			panel?.removeEventListener("animationend", handleAnimationEnd);
			panel = null;
			clearTimeout(timeout);
			timeout = undefined;
		}

		// The content event can precede the scrim fade. Wait for React Aria
		// to remove the portal and release its focus scope before handing off.
		function finishAfterRemoval() {
			if (overlay?.isConnected) {
				frame = requestAnimationFrame(finishAfterRemoval);
				return;
			}
			overlay = null;
			frame = requestAnimationFrame(() => notifyClosed());
		}
		function beginFinishing() {
			if (frame) return;
			releaseCompletionSources();
			frame = requestAnimationFrame(finishAfterRemoval);
		}
		function handleAnimationEnd(event: AnimationEvent) {
			if (
				event.target === panel &&
				event.animationName === "app-tool-drawer-exit" &&
				panel?.hasAttribute("data-exiting")
			) {
				beginFinishing();
			}
		}

		panel?.addEventListener("animationend", handleAnimationEnd);
		const duration = overlay
			? Number.parseFloat(
					getComputedStyle(overlay).getPropertyValue(
						"--app-tool-drawer-exit-ms",
					),
				)
			: 0;
		// Also finish when reduced motion or portal removal suppresses animationend.
		timeout = setTimeout(beginFinishing, (duration || 0) + 50);
		return () => {
			releaseCompletionSources();
			cancelAnimationFrame(frame);
		};
	}, [isOpen]);

	return (
		<Drawer isOpen={isOpen} onOpenChange={onOpenChange}>
			{trigger}
			<Drawer.Backdrop ref={backdrop} className="app-tool-drawer-backdrop">
				<Drawer.Content placement="bottom" className="app-tool-drawer-content">
					<Drawer.Dialog
						aria-label={label}
						className="app-tool-drawer-dialog"
						style={{
							touchAction: "auto",
							maxHeight: Math.max(0, height - insets.top - 12),
							paddingBottom: insets.bottom + 20,
						}}
					>
						<Drawer.Header className="app-tool-drawer-header">
							{header}
						</Drawer.Header>
						<Drawer.Body
							className="app-tool-drawer-body"
							style={{
								maxHeight: Math.max(
									0,
									height - insets.top - insets.bottom - 100,
								),
							}}
						>
							{children}
						</Drawer.Body>
					</Drawer.Dialog>
				</Drawer.Content>
			</Drawer.Backdrop>
		</Drawer>
	);
}

export function ToolDrawerTrigger({
	className,
	isOpen,
	...props
}: ToolDrawerTriggerProps) {
	return (
		<Drawer.Trigger
			{...props}
			aria-expanded={isOpen}
			aria-pressed={isOpen}
			aria-haspopup="dialog"
			className={["app-button app-tool-drawer-trigger", className].join(" ")}
			// React Aria stops mousedown even though it handles presses through pointer
			// events. RN Web needs the matching mousedown for its document-level responder.
			render={(buttonProps) => (
				<button {...buttonProps} onMouseDown={undefined} />
			)}
		/>
	);
}

export function ToolDrawerCloseButton(props: ToolDrawerButtonProps) {
	return (
		<Drawer.CloseTrigger
			{...props}
			autoFocus
			className={["app-button app-tool-drawer-close", props.className].join(
				" ",
			)}
			render={(buttonProps) => (
				<button {...buttonProps} onMouseDown={undefined} />
			)}
		/>
	);
}
