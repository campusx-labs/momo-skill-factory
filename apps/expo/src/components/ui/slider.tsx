import { View } from "react-native";
import type { SliderProps } from "./slider.types";
import { Button } from "./tailwind-controls";
import { Text } from "./text";

export function Slider({
	value,
	onChange,
	minValue,
	maxValue,
	step,
	isDisabled = false,
	"aria-valuetext": valueText,
	...aria
}: SliderProps) {
	function adjust(direction: number) {
		onChange(Math.max(minValue, Math.min(maxValue, value + direction * step)));
	}

	return (
		<View
			{...aria}
			accessible
			accessibilityRole="adjustable"
			accessibilityState={{ disabled: isDisabled }}
			accessibilityValue={{
				min: minValue,
				max: maxValue,
				now: value,
				text: valueText,
			}}
			accessibilityActions={
				isDisabled ? undefined : [{ name: "decrement" }, { name: "increment" }]
			}
			onAccessibilityAction={
				isDisabled
					? undefined
					: (event) =>
							adjust(event.nativeEvent.actionName === "increment" ? 1 : -1)
			}
			className="min-h-[44px] flex-row items-center justify-between"
		>
			<Button
				accessible={false}
				filled
				disabled={isDisabled || value <= minValue}
				onPress={() => adjust(-1)}
			>
				<Text>−</Text>
			</Button>
			<Text>{valueText ?? value}</Text>
			<Button
				accessible={false}
				filled
				disabled={isDisabled || value >= maxValue}
				onPress={() => adjust(1)}
			>
				<Text>+</Text>
			</Button>
		</View>
	);
}
