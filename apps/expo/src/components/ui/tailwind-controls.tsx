import type { AriaAttributes, ComponentProps, ReactNode } from "react";
import { View as NativeView, Pressable } from "react-native";

export { ScrollView } from "react-native";

type ButtonProps = Omit<ComponentProps<typeof Pressable>, "children"> &
	Pick<AriaAttributes, "aria-current" | "aria-haspopup"> & {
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
	...props
}: ButtonProps) {
	return (
		<Pressable
			{...props}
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
