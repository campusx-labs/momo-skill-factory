import { useEffect, useEffectEvent } from "react";
import { ScrollView } from "react-native";
import type { SheetScrollViewProps } from "./sheet.types";
import {
	SHEET_DRAG_SLOP,
	type SheetGestureProps,
} from "./sheet-gestures.types";

const activeSheets: HTMLElement[] = [];
let unlockedOverflow = "";

export function SheetScrollView({ className, ...props }: SheetScrollViewProps) {
	return (
		<ScrollView
			{...props}
			className={["overscroll-contain web:scheme-dark", className].join(" ")}
		/>
	);
}

/** The browser owns upward scrolling and pinching until a downward drag is claimed. */
export function SheetGestures({
	isOpen,
	panel,
	onDrag,
	onRelease,
	onRequestClose,
	header,
	children,
}: SheetGestureProps) {
	const drag = useEffectEvent(onDrag);
	const release = useEffectEvent(onRelease);
	const close = useEffectEvent(onRequestClose);

	useEffect(() => {
		const element = panel.current as unknown as HTMLElement | null;
		if (!element) return;
		const root = document.documentElement;
		if (activeSheets.length === 0) {
			unlockedOverflow = root.style.overflow;
			root.style.overflow = "hidden";
		}
		activeSheets.push(element);

		function handleTab(event: KeyboardEvent) {
			if (
				event.key !== "Tab" ||
				event.defaultPrevented ||
				!element ||
				activeSheets.at(-1) !== element
			)
				return;
			const stops = [
				...element.querySelectorAll<HTMLElement>(
					"button, a[href], input, textarea, select, [tabindex]",
				),
			].filter(
				(node) =>
					node.tabIndex >= 0 &&
					!node.matches(':disabled, [aria-disabled="true"]') &&
					node.getClientRects().length,
			);
			const first = stops[0];
			const last = stops.at(-1);
			const active = document.activeElement;
			if (!first || !last) return;
			if (
				!element.contains(active) ||
				active === (event.shiftKey ? first : last)
			) {
				event.preventDefault();
				(event.shiftKey ? last : first).focus();
			}
		}

		function handleEscape(event: KeyboardEvent) {
			if (
				event.key !== "Escape" ||
				activeSheets.at(-1) !== element ||
				event.defaultPrevented ||
				event.isComposing ||
				event.keyCode === 229
			)
				return;
			event.preventDefault();
			close();
		}

		document.addEventListener("keydown", handleTab, true);
		document.addEventListener("keydown", handleEscape);
		return () => {
			document.removeEventListener("keydown", handleTab, true);
			document.removeEventListener("keydown", handleEscape);
			activeSheets.splice(activeSheets.indexOf(element), 1);
			if (activeSheets.length === 0) root.style.overflow = unlockedOverflow;
		};
	}, [panel]);

	useEffect(() => {
		// RN Web gives View refs their underlying DOM node.
		const element = panel.current as unknown as HTMLElement;
		if (!isOpen || !element) return;

		let start: Touch | undefined;
		let originY: number | undefined;
		let lastY = 0;
		let lastMoveTime = 0;
		let velocity = 0;

		function handleStart(event: TouchEvent) {
			const target = event.target;
			if (event.touches.length !== 1 || !(target instanceof Element)) {
				cancelDrag();
				return;
			}
			// A scrolled body keeps its gesture. The header is outside that scrollport.
			for (let ancestor = target; ancestor !== element; ) {
				if (ancestor.scrollTop > 0) return;
				if (!ancestor.parentElement) return;
				ancestor = ancestor.parentElement;
			}
			start = event.touches[0];
			lastY = start.clientY;
			// PanResponder starts its move history at zero, even after touchstart.
			// The first move uses its page timestamp, then moves use sample deltas.
			lastMoveTime = 0;
		}

		function handleMove(event: TouchEvent) {
			const touch = event.touches[0];
			if (!start || !touch || !event.cancelable) return;
			const dx = Math.abs(touch.clientX - start.clientX);
			const dy = touch.clientY - start.clientY;
			if (
				originY === undefined &&
				(dx > SHEET_DRAG_SLOP || dy < -SHEET_DRAG_SLOP)
			) {
				start = undefined;
				return;
			}
			const elapsed = event.timeStamp - lastMoveTime;
			if (elapsed > 0) {
				velocity = (touch.clientY - lastY) / elapsed;
				lastY = touch.clientY;
				lastMoveTime = event.timeStamp;
			}
			if (originY === undefined && dy <= SHEET_DRAG_SLOP) return;
			event.preventDefault();
			// Like PanResponder, zero translation at the move that grants the drag.
			originY ??= touch.clientY;
			drag(Math.max(0, touch.clientY - originY));
		}

		function finishDrag(releaseVelocity: number | null) {
			if (originY !== undefined) release(releaseVelocity);
			start = undefined;
			originY = undefined;
			velocity = 0;
		}

		function handleEnd() {
			finishDrag(velocity);
		}

		function cancelDrag() {
			finishDrag(null);
		}

		element.addEventListener("touchstart", handleStart, { passive: true });
		element.addEventListener("touchmove", handleMove, { passive: false });
		element.addEventListener("touchend", handleEnd);
		element.addEventListener("touchcancel", cancelDrag);
		return () => {
			element.removeEventListener("touchstart", handleStart);
			element.removeEventListener("touchmove", handleMove);
			element.removeEventListener("touchend", handleEnd);
			element.removeEventListener("touchcancel", cancelDrag);
		};
	}, [isOpen, panel]);

	return (
		<>
			{header}
			{children}
		</>
	);
}
