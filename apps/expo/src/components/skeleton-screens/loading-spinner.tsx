import { ActivityIndicator, Platform } from "react-native";
import { View } from "@/components/ui/tailwind-controls";
import { Text } from "@/components/ui/text";

export function LoadingSpinner({
	label,
	feed = false,
	announce = true,
}: {
	label?: string;
	feed?: boolean;
	announce?: boolean;
}) {
	return (
		<View
			className={
				feed
					? "min-h-[340px] items-center justify-center gap-3.5"
					: "items-center justify-center gap-2 py-6"
			}
			testID={feed ? "feed-spinner" : undefined}
		>
			<LoadingIndicator size={feed ? "large" : "small"} />
			{label && (
				<Text
					size="footnote"
					className="text-label-secondary"
					role={announce ? "status" : undefined}
					aria-live={announce ? "polite" : undefined}
				>
					{label}
				</Text>
			)}
		</View>
	);
}

export function LoadingIndicator({
	size = "small",
}: {
	size?: "small" | "large";
}) {
	return Platform.OS === "web" ? (
		<ActivityIndicator
			size={size}
			className="web:text-label-secondary"
			color="currentColor"
			aria-hidden
		/>
	) : (
		<ActivityIndicator
			size={size}
			colorClassName="accent-label-secondary"
			aria-hidden
		/>
	);
}
