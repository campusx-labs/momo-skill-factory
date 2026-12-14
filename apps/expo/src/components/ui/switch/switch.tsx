import { Switch as NativeSwitch, Pressable, View } from "react-native";
import type { SwitchProps } from "./switch.types";

export function Switch({
	className,
	label,
	isDisabled,
	isSelected,
	onChange,
	...aria
}: SwitchProps) {
	return (
		<View
			className={["min-h-[44px] flex-row items-center gap-2", className].join(
				" ",
			)}
		>
			{label && (
				<Pressable
					accessible={false}
					disabled={isDisabled}
					className="min-h-[44px] flex-1 justify-center"
					onPress={() => onChange(!isSelected)}
				>
					{label}
				</Pressable>
			)}
			<NativeSwitch
				{...aria}
				className="min-h-[44px] min-w-[44px]"
				value={isSelected}
				disabled={isDisabled}
				onValueChange={onChange}
				thumbColorClassName="accent-label-primary"
				trackColorOnClassName="accent-accent-primary"
				trackColorOffClassName="accent-separator"
			/>
		</View>
	);
}
