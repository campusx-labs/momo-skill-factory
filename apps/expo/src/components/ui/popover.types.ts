import type { ReactNode } from "react";

export type PopoverProps = {
	isOpen: boolean;
	onOpenChange: (isOpen: boolean) => void;
	"aria-label": string;
	trigger: ReactNode;
	triggerClassName: string;
	className: string;
	children: ReactNode;
};
