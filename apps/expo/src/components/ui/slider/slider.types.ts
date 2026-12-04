import type { AriaAttributes } from "react";

export type SliderProps = Pick<
	AriaAttributes,
	"aria-label" | "aria-labelledby" | "aria-valuetext"
> & {
	value: number;
	onChange: (value: number) => void;
	minValue: number;
	maxValue: number;
	step: number;
	isDisabled?: boolean;
};
