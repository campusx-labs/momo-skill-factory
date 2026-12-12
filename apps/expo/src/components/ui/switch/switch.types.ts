import type { AriaAttributes, ReactNode } from "react";

export type SwitchProps = Pick<
	AriaAttributes,
	"aria-label" | "aria-labelledby" | "aria-describedby"
> & {
	isSelected: boolean;
	onChange: (isSelected: boolean) => void;
	isDisabled?: boolean;
	className?: string;
	label?: ReactNode;
};
