import {
	type ComponentRef,
	useEffect,
	useEffectEvent,
	useRef,
	useState,
} from "react";
import {
	AccessibilityInfo,
	type LayoutChangeEvent,
	Modal,
	Platform,
	Pressable,
	View,
} from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, {
	cancelAnimation,
	Easing,
	ReduceMotion,
	useAnimatedStyle,
	useReducedMotion,
	useSharedValue,
	withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { useCSSVariable } from "uniwind";
import type { SheetProps } from "./sheet.types";
import { SheetGestures } from "./sheet-gestures";
import { shouldDismissSheet } from "./sheet-gestures.types";

export { SheetScrollView } from "./sheet-gestures";

const MOTION_MS = 150;
const SHEET_EASING = Easing.bezier(0.25, 0.1, 0.25, 1);
const SCRIM_ALPHA = 0.48;

/** Reads `--scrim-alpha`, keeping the default scrim when the token is missing or invalid. */
function toScrimAlpha(value: string | number | undefined) {
	const alpha =
		typeof value === "string" && value.trim() ? Number(value) : value;
	return typeof alpha === "number" && alpha >= 0 && alpha <= 1
		? alpha
		: SCRIM_ALPHA;
}

function useSheetReducedMotion() {
	const initialPreference = useReducedMotion();
	const query = "(prefers-reduced-motion: reduce)";
	const [reduced, setReduced] = useState(() =>
		Platform.OS === "web" && typeof window !== "undefined"
			? window.matchMedia(query).matches
			: initialPreference,
	);

	useEffect(() => {
		if (Platform.OS === "web") {
			const media = window.matchMedia(query);
			function handleChange(event: MediaQueryListEvent) {
				setReduced(event.matches);
			}
			media.addEventListener("change", handleChange);
			return () => media.removeEventListener("change", handleChange);
		}
		const subscription = AccessibilityInfo.addEventListener(
			"reduceMotionChanged",
			setReduced,
		);
		return () => subscription.remove();
	}, []);

	return reduced;
}

export function Sheet({ onClosed, ...props }: SheetProps) {
	const [presentation, setPresentation] = useState<
		"absent" | "present" | "dismissing"
	>(props.isOpen ? "present" : "absent");
	const exitCompleted = useRef(false);
	const notifyClosed = useEffectEvent(() => onClosed?.());
	const isIOS = Platform.OS === "ios";

	if (props.isOpen && presentation === "absent") setPresentation("present");

	useEffect(() => {
		if (isIOS) return;
		if (props.isOpen) exitCompleted.current = false;
		if (props.isOpen || presentation !== "absent" || !exitCompleted.current)
			return;
		// Wait for the modal and its focus scope to unmount before handing off.
		const frame = requestAnimationFrame(() => {
			exitCompleted.current = false;
			notifyClosed();
		});
		return () => cancelAnimationFrame(frame);
	}, [isIOS, props.isOpen, presentation]);

	function finishExit() {
		exitCompleted.current = true;
		setPresentation(isIOS ? "dismissing" : "absent");
	}

	function finishNativeDismissal() {
		if (presentation !== "dismissing" || !exitCompleted.current) return;
		exitCompleted.current = false;
		// A reopen during UIKit dismissal waits for this presentation to finish.
		setPresentation(props.isOpen ? "present" : "absent");
		if (!props.isOpen) onClosed?.();
	}

	return props.isOpen || presentation !== "absent" ? (
		<SheetContent
			{...props}
			isOpen={props.isOpen && presentation !== "dismissing"}
			isVisible={presentation !== "dismissing"}
			onExit={finishExit}
			onDismiss={isIOS ? finishNativeDismissal : undefined}
		/>
	) : null;
}

function SheetContent({
	isOpen,
	isVisible,
	onOpenChange,
	onExit,
	onDismiss,
	height,
	"aria-label": label,
	testID,
	header,
	children,
}: Omit<SheetProps, "onClosed"> & {
	isVisible: boolean;
	onExit: () => void;
	onDismiss?: () => void;
}) {
	const [measured, setMeasured] = useState(false);
	const closeButton = useRef<ComponentRef<typeof View>>(null);
	const panel = useRef<ComponentRef<typeof Animated.View>>(null);
	const pendingExit = useRef<(() => void) | null>(null);
	const insets = useSafeAreaInsets();
	const reducedMotion = useSheetReducedMotion();
	const travel = useSharedValue(0);
	const progress = useSharedValue(1);
	const dragOffset = useSharedValue(0);
	const scrimOpacity = useSharedValue(0);
	const isWeb = Platform.OS === "web";
	const isTall = height === "85%";
	const duration = reducedMotion ? 0 : MOTION_MS;
	const scrimAlpha = toScrimAlpha(useCSSVariable("--scrim-alpha"));
	const fadeOpaqueScrim = isWeb && !isTall;
	const scrimMaxOpacity = fadeOpaqueScrim ? scrimAlpha : 1;

	const panelMotion = useAnimatedStyle(() => ({
		opacity: travel.get() > 0 ? 1 : 0,
		transform: [
			{ translateY: Math.max(progress.get() * travel.get(), dragOffset.get()) },
		],
	}));
	// Chrome matches the fit panel's legacy blend when the black scrim fades as a layer.
	const scrimMotion = useAnimatedStyle(() => ({
		opacity: scrimOpacity.get() * scrimMaxOpacity,
	}));
	const finishExit = useEffectEvent(onExit);

	useEffect(() => {
		if (!isVisible) return;
		// withTiming's completion is primary. The deadline also covers backgrounded
		// web tabs and a runtime that skips completion for zero-duration animation.
		const config = {
			duration,
			easing: SHEET_EASING,
			reduceMotion: ReduceMotion.Never,
		};
		let timeout: ReturnType<typeof setTimeout> | undefined;
		function complete() {
			if (pendingExit.current !== complete) return;
			pendingExit.current = null;
			clearTimeout(timeout);
			finishExit();
		}

		if (isOpen) {
			dragOffset.set(0);
			if (measured) {
				progress.set(withTiming(0, config));
				scrimOpacity.set(withTiming(1, config));
			}
		} else {
			pendingExit.current = complete;
			// Pick up a drag from its release position before beginning the slide.
			const fraction = Math.min(1, dragOffset.get() / (travel.get() || 1));
			if (fraction > progress.get()) progress.set(fraction);
			dragOffset.set(0);
			progress.set(withTiming(1, config));
			scrimOpacity.set(
				withTiming(0, config, (finished) => {
					if (finished) scheduleOnRN(complete);
				}),
			);
			timeout = setTimeout(complete, duration + 50);
		}

		return () => {
			pendingExit.current = null;
			clearTimeout(timeout);
			cancelAnimation(progress);
			cancelAnimation(scrimOpacity);
			cancelAnimation(dragOffset);
		};
	}, [
		isOpen,
		isVisible,
		measured,
		duration,
		progress,
		dragOffset,
		scrimOpacity,
		travel,
	]);

	function requestClose() {
		if (isOpen) onOpenChange(false);
	}

	function handleLayout(event: LayoutChangeEvent) {
		const panelHeight = event.nativeEvent.layout.height;
		if (panelHeight > 0) {
			travel.set(panelHeight);
			setMeasured(true);
		}
	}

	function focusCloseButton() {
		const target = closeButton.current;
		if (!target) return;
		if (isWeb) {
			(target as unknown as HTMLElement).focus({ preventScroll: true });
		} else {
			AccessibilityInfo.sendAccessibilityEvent(target, "focus");
		}
	}

	function handleDrag(offset: number) {
		"worklet";
		dragOffset.set(Math.min(travel.get(), offset));
	}

	function handleRelease(velocity: number | null) {
		"worklet";
		const height = travel.get();
		const offset = Math.max(progress.get() * height, dragOffset.get());
		if (velocity !== null && shouldDismissSheet(offset, height, velocity)) {
			scheduleOnRN(requestClose);
		} else {
			dragOffset.set(
				withTiming(0, {
					duration,
					easing: SHEET_EASING,
					reduceMotion: ReduceMotion.Never,
				}),
			);
		}
	}

	return (
		<Modal
			visible={isVisible}
			transparent
			animationType="none"
			statusBarTranslucent
			navigationBarTranslucent
			aria-label={label}
			onShow={focusCloseButton}
			onDismiss={onDismiss}
			onRequestClose={isWeb ? undefined : requestClose}
		>
			<GestureHandlerRootView style={{ flex: 1 }}>
				<Animated.View
					className={
						fadeOpaqueScrim
							? "absolute inset-0 bg-black"
							: "absolute inset-0 bg-scrim"
					}
					style={scrimMotion}
				>
					<Pressable
						accessible={false}
						className="flex-1"
						onPress={requestClose}
						tabIndex={-1}
					/>
				</Animated.View>
				<Animated.View
					ref={panel}
					data-app-sheet={isWeb ? "" : undefined}
					className={[
						"absolute bottom-0 max-h-full w-full self-center overflow-hidden rounded-t-lg web:lg:max-w-[480px]",
						isTall
							? "h-[85%] bg-surface-primary web:app-sheet-tall"
							: "gap-4 bg-fill-quaternary px-4 pt-4",
					].join(" ")}
					accessibilityViewIsModal
					accessibilityLabel={isWeb ? undefined : label}
					onLayout={handleLayout}
					style={[panelMotion, { paddingBottom: insets.bottom + 16 }]}
					testID={testID}
				>
					<SheetGestures
						isOpen={isOpen}
						panel={panel}
						onDrag={handleDrag}
						onRelease={handleRelease}
						onRequestClose={requestClose}
						header={header(closeButton)}
					>
						<View
							collapsable={false}
							className={isTall ? "min-h-0 flex-1" : "min-h-0 shrink gap-4"}
						>
							{children}
						</View>
					</SheetGestures>
				</Animated.View>
			</GestureHandlerRootView>
		</Modal>
	);
}
