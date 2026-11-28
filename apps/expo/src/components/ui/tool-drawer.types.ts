import type { ReactNode } from "react";

export type ToolDrawerProps = {
	isOpen: boolean;
	onOpenChange: (isOpen: boolean) => void;
	onClosed: () => void;
	"aria-label": string;
	trigger: ReactNode;
	header: ReactNode;
	children: ReactNode;
};

export type ToolDrawerTriggerHandle = {
	focus: () => void;
	blur: () => void;
};

export type ToolDrawerButtonProps = {
	"aria-label": string;
	className?: string;
	children: ReactNode;
};

export type ToolDrawerTriggerProps = ToolDrawerButtonProps & {
	isOpen: boolean;
	ref?: (target: ToolDrawerTriggerHandle | null) => void;
};
