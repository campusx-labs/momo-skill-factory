import { Input, type InputProps } from "../input";

export type TextAreaProps = Omit<InputProps, "multiline">;

export function TextArea({ className = "", ...props }: TextAreaProps) {
	return (
		<Input
			{...props}
			multiline
			className={[
				"border py-[13px] web:focus:outline-0 web:resize",
				className,
			].join(" ")}
		/>
	);
}
