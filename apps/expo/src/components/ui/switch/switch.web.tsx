import { Switch as HeroSwitch } from "@heroui/react";
import type { SwitchProps } from "./switch.types";

export function Switch({ className, label, ...props }: SwitchProps) {
	return (
		<HeroSwitch {...props} className={["app-switch", className].join(" ")}>
			<HeroSwitch.Content
				className="app-switch-content"
				// Let RN Web's document responder see mousedown alongside the pointer press.
				render={(labelProps) => (
					// biome-ignore lint/a11y/noLabelWithoutControl: HeroUI supplies the nested checkbox in children.
					<label {...labelProps} onMouseDown={undefined} />
				)}
			>
				{label}
				<HeroSwitch.Control>
					<HeroSwitch.Thumb />
				</HeroSwitch.Control>
			</HeroSwitch.Content>
		</HeroSwitch>
	);
}
