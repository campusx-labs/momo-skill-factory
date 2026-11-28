import type { ReactElement, Ref } from "react";

export type TooltipProps = {
	label: string;
	delay: number;
	isDisabled?: boolean;
	appearance?: "rail" | "footer" | "post";
	children: ReactElement<{
		ref?: Ref<HTMLElement>;
		"aria-describedby"?: string;
	}>;
};
