import type { ComponentRef, ReactNode, RefObject } from "react";
import type { View } from "react-native";

export type SheetGestureProps = {
	isOpen: boolean;
	panel: RefObject<ComponentRef<typeof View> | null>;
	onDrag: (offset: number) => void;
	onRelease: (velocity: number | null) => void;
	onRequestClose: () => void;
	header: ReactNode;
	children: ReactNode;
};

export const SHEET_DRAG_SLOP = 10;

export function shouldDismissSheet(
	offset: number,
	height: number,
	velocity: number,
) {
	"worklet";
	const snapDistance = Math.round(height);
	// The original sheet projects with px/ms and keeps the open snap on a tie.
	return offset + snapDistance * velocity * 0.2 > snapDistance / 2;
}
