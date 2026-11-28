import { createContext, use } from "react";
import { ScrollView, View } from "react-native";
import {
	GestureDetector,
	GestureStateManager,
	type NativeGesture,
	type PanGestureConfig,
	useNativeGesture,
	usePanGesture,
} from "react-native-gesture-handler";
import { type SharedValue, useSharedValue } from "react-native-reanimated";
import type { SheetScrollViewProps } from "./sheet.types";
import {
	SHEET_DRAG_SLOP,
	type SheetGestureProps,
} from "./sheet-gestures.types";

const ScrollGesture = createContext<{
	offset: SharedValue<number>;
	gesture: NativeGesture;
} | null>(null);

export function SheetScrollView(props: SheetScrollViewProps) {
	const scroll = use(ScrollGesture);
	if (!scroll) return <ScrollView {...props} />;

	return (
		<GestureDetector gesture={scroll.gesture}>
			<ScrollView
				{...props}
				bounces={false}
				overScrollMode="never"
				scrollEventThrottle={16}
				onScroll={(event) => {
					scroll.offset.set(event.nativeEvent.contentOffset.y);
					props.onScroll?.(event);
				}}
			/>
		</GestureDetector>
	);
}

export function SheetGestures({
	isOpen,
	onDrag,
	onRelease,
	header,
	children,
}: SheetGestureProps) {
	const scrollOffset = useSharedValue(0);
	const scrollGesture = useNativeGesture();
	const start = useSharedValue({ x: 0, y: 0 });
	const dragging = useSharedValue(false);
	const hasTranslation = useSharedValue(false);

	const updateDrag: NonNullable<PanGestureConfig["onUpdate"]> = (event) => {
		"worklet";
		if (event.translationY !== 0) hasTranslation.set(true);
		onDrag(Math.max(0, event.translationY));
	};
	const endDrag: NonNullable<PanGestureConfig["onDeactivate"]> = (event) => {
		"worklet";
		// RNGH rebases translation on activation but can retain its velocity.
		const velocity = hasTranslation.get() ? event.velocityY / 1000 : 0;
		hasTranslation.set(false);
		dragging.set(false);
		onRelease(event.canceled ? null : velocity);
	};

	const headerPan = usePanGesture({
		enabled: isOpen,
		maxPointers: 1,
		onUpdate: updateDrag,
		onDeactivate: endDrag,
		activeOffsetY: SHEET_DRAG_SLOP,
		failOffsetX: [-SHEET_DRAG_SLOP, SHEET_DRAG_SLOP],
		failOffsetY: -SHEET_DRAG_SLOP,
	});
	const bodyPan = usePanGesture({
		enabled: isOpen,
		maxPointers: 1,
		onActivate: () => {
			"worklet";
			dragging.set(true);
		},
		onUpdate: updateDrag,
		onDeactivate: endDrag,
		manualActivation: true,
		block: scrollGesture,
		onTouchesDown: (event) => {
			"worklet";
			const touch = event.allTouches[0];
			if (!touch || scrollOffset.get() > 0 || event.numberOfTouches !== 1) {
				GestureStateManager.fail(event.handlerTag);
				return;
			}
			start.set({ x: touch.absoluteX, y: touch.absoluteY });
		},
		onTouchesMove: (event) => {
			"worklet";
			if (dragging.get()) return;
			const touch = event.allTouches[0];
			if (!touch) return;
			const dx = Math.abs(touch.absoluteX - start.get().x);
			const dy = touch.absoluteY - start.get().y;
			if (dx > SHEET_DRAG_SLOP || dy < -SHEET_DRAG_SLOP) {
				GestureStateManager.fail(event.handlerTag);
			} else if (dy > SHEET_DRAG_SLOP) {
				GestureStateManager.activate(event.handlerTag);
			}
		},
	});

	return (
		<>
			<GestureDetector gesture={headerPan}>
				<View collapsable={false}>{header}</View>
			</GestureDetector>
			<ScrollGesture.Provider
				value={{ offset: scrollOffset, gesture: scrollGesture }}
			>
				<GestureDetector gesture={bodyPan}>{children}</GestureDetector>
			</ScrollGesture.Provider>
		</>
	);
}
