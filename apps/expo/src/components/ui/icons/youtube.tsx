import { Path } from "react-native-svg";
import { Icon, type IconProps } from "./icon";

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
