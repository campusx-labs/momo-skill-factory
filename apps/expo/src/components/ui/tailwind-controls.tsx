import type { AriaAttributes, ComponentProps, ReactNode } from "react";
import { View as NativeView, Platform, Pressable } from "react-native";

export { ScrollView } from "react-native";

type ButtonProps = Omit<ComponentProps<typeof Pressable>, "children"> &
	Pick<AriaAttributes, "aria-current" | "aria-haspopup"> & {
		"aria-pressed"?: boolean;
		filled?: boolean;
		icon?: ReactNode;
		children?: ReactNode;
	};

export function Button({
	filled = false,
	className = "",
	children,
	icon,
	role = "button",
	"aria-pressed": pressed,
	...props
}: ButtonProps) {
	return (
		<Pressable
			aria-selected={Platform.OS === "web" ? undefined : pressed}
			{...props}
			aria-pressed={Platform.OS === "web" ? pressed : undefined}
			role={role}
			className={[
				"app-button",
				filled
					? "bg-control-background hover:bg-control-hover active:bg-control-press"
					: "",
				className,
			].join(" ")}
		>
			{icon}
			{children}
		</Pressable>
	);
}

/** Core View supplies relative positioning to absolute children. */
export function View(props: ComponentProps<typeof NativeView>) {
	return <NativeView {...props} />;
}
