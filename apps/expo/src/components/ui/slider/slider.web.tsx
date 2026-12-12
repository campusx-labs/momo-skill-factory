import { Slider as HeroSlider } from "@heroui/react";
import { type KeyboardEvent, useId } from "react";
import type { SliderProps } from "./slider.types";

export function Slider({ "aria-valuetext": valueText, ...props }: SliderProps) {
	// Chrome exposes the range's numeric value separately from this description.
	const valueDescription = useId();

	function handleLargeStep(event: KeyboardEvent<HTMLDivElement>) {
		if (props.isDisabled) return;

		let direction: number;
		switch (event.key) {
			case "PageUp":
				direction = 1;
				break;
			case "PageDown":
				direction = -1;
				break;
			case "ArrowUp":
			case "ArrowDown":
				if (!event.shiftKey) return;
				direction = event.key === "ArrowUp" ? 1 : -1;
				break;
			case "ArrowLeft":
			case "ArrowRight": {
				if (!event.shiftKey) return;
				const isRtl = getComputedStyle(event.currentTarget).direction === "rtl";
				direction = (event.key === "ArrowLeft") === isRtl ? 1 : -1;
				break;
			}
			default:
				return;
		}

		// The original slider used ten steps for page keys and Shift+Arrow.
		event.preventDefault();
		event.stopPropagation();
		const nextValue = Math.max(
			props.minValue,
			Math.min(props.maxValue, props.value + direction * props.step * 10),
		);
		if (nextValue !== props.value) props.onChange(nextValue);
	}

	return (
		<HeroSlider
			{...props}
			className="app-slider"
			render={(elementProps) => (
				<div {...elementProps} onKeyDownCapture={handleLargeStep} />
			)}
			onChange={(value) => {
				if (typeof value === "number") props.onChange(value);
			}}
		>
			<HeroSlider.Track>
				<HeroSlider.Fill />
				<HeroSlider.Thumb
					aria-describedby={valueText ? valueDescription : undefined}
				/>
			</HeroSlider.Track>
			{valueText && (
				<span id={valueDescription} hidden>
					{valueText}
				</span>
			)}
		</HeroSlider>
	);
}
