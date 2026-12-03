import type { ComponentRef, ReactNode, RefObject } from "react";
import type { ScrollViewProps, View } from "react-native";

export type SheetProps = {
	isOpen: boolean;
	onOpenChange: (isOpen: boolean) => void;
	onClosed?: () => void;
	height: "fit" | "85%";
	"aria-label": string;
	testID?: string;
	header: (
		closeButton: RefObject<ComponentRef<typeof View> | null>,
	) => ReactNode;
	children: ReactNode;
};

export type SheetScrollViewProps = ScrollViewProps & { className?: string };

export type SheetGestureProps = {
	isOpen: boolean;
	panel: RefObject<ComponentRef<typeof View> | null>;
	onDrag: (offset: number) => void;
	onRelease: (velocity: number | null) => void;
	onRequestClose: () => void;
	header: ReactNode;
	children: ReactNode;
};
