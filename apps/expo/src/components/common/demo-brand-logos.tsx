import { Line, Path, Rect } from "react-native-svg";
import { Icon, type IconProps } from "@/components/ui/icon";

/** Lucide's instagram icon from lucide-static 0.577.0; later releases dropped brand icons. */
export function Instagram(props: IconProps) {
	return (
		<Icon {...props}>
			<Rect
				width="20"
				height="20"
				x="2"
				y="2"
				rx="5"
				ry="5"
				stroke="currentColor"
			/>
			<Path
				d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"
				stroke="currentColor"
			/>
			<Line x1="17.5" x2="17.51" y1="6.5" y2="6.5" stroke="currentColor" />
		</Icon>
	);
}

/** Lucide's youtube icon from lucide-static 0.577.0. */
export function Youtube(props: IconProps) {
	return (
		<Icon {...props}>
			<Path
				d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"
				stroke="currentColor"
			/>
			<Path d="m10 15 5-3-5-3z" stroke="currentColor" />
		</Icon>
	);
}

/** Uber wordmark from Simple Icons: github.com/simple-icons/simple-icons/blob/develop/icons/uber.svg */
export function Uber({ size = 24, ...props }: IconProps) {
	return (
		<Icon
			{...props}
			width={Math.min(size * 1.4, 28)}
			height={size}
			viewBox="0 7.9 24 8.2"
		>
			<Path
				fill="currentColor"
				stroke="none"
				d="M0 7.97v4.958c0 1.867 1.302 3.101 3 3.101.826 0 1.562-.316 2.094-.87v.736H6.27V7.97H5.082v4.888c0 1.257-.85 2.106-1.947 2.106-1.11 0-1.946-.827-1.946-2.106V7.971H0zm7.44 0v7.925h1.13v-.725c.521.532 1.257.86 2.06.86a3.006 3.006 0 0 0 3.034-3.01 3.01 3.01 0 0 0-3.033-3.024 2.86 2.86 0 0 0-2.049.861V7.971H7.439zm9.869 2.038c-1.687 0-2.965 1.37-2.965 3 0 1.72 1.334 3.01 3.066 3.01 1.053 0 1.913-.463 2.49-1.233l-.826-.611c-.43.577-.996.847-1.664.847-.973 0-1.753-.7-1.912-1.64h4.697v-.373c0-1.72-1.222-3-2.886-3zm6.295.068c-.634 0-1.098.294-1.381.758v-.713h-1.131v5.774h1.142V12.61c0-.894.544-1.47 1.291-1.47H24v-1.065h-.396zm-6.319.928c.85 0 1.564.588 1.756 1.47H15.52c.203-.882.916-1.47 1.765-1.47zm-6.732.012c1.086 0 1.98.883 1.98 2.004a1.993 1.993 0 0 1-1.98 2.001A1.989 1.989 0 0 1 8.56 13.02a1.99 1.99 0 0 1 1.992-2.004z"
			/>
		</Icon>
	);
}
