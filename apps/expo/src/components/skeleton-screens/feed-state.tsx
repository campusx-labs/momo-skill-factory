import type { Video } from "@momo/contracts/skeleton-screens";
import { View } from "react-native";
import { Button } from "@/components/ui/button";
import { Search, VideoOff } from "@/components/ui/icons";
import { Text } from "@/components/ui/text";
import type { useVideoFeed } from "@/hooks/skeleton-screens/use-video-feed";
import type { SimulationRun } from "@/lib/skeleton-screens/simulation-run";
import { FeedCards } from "./feed-cards";
import { LoadingSpinner } from "./loading-spinner";
import type { Scene } from "./renderers/scene.types";

type Props = {
	run: SimulationRun;
	feed: ReturnType<typeof useVideoFeed>;
	scene: Scene;
	skeletons: boolean;
	offline: boolean;
	columns: number;
	onOpen: (video: Video) => void;
	onRefresh: () => void;
	onLoadMore: () => void;
	onHome: () => void;
};

export function FeedState({
	run,
	feed,
	scene,
	skeletons,
	offline,
	columns,
	onOpen,
	onRefresh,
	onLoadMore,
	onHome,
}: Props) {
	const cards = { run, scene, skeletons, columns, onOpen };

	if (!feed.data) {
		if (offline || feed.isError) {
			return (
				<FeedMessage
					state={offline ? "offline" : "error"}
					onPress={onRefresh}
				/>
			);
		}
		return skeletons ? (
			<FeedCards {...cards} />
		) : (
			<LoadingSpinner feed label="Loading videos…" />
		);
	}

	return (
		<>
			{feed.videos.length ? (
				<FeedCards {...cards} videos={feed.videos} />
			) : (
				<FeedMessage state="empty" onPress={onHome} />
			)}
			{feed.isError && (
				<View className="flex-row items-center gap-3 px-4 py-3">
					<Text size="footnote" className="flex-1 text-label-secondary">
						Couldn't {feed.isFetchNextPageError ? "load more" : "refresh"}{" "}
						videos.
					</Text>
					<Button
						disabled={offline}
						onPress={feed.isFetchNextPageError ? onLoadMore : onRefresh}
					>
						<Text size="footnote" emphasized>
							Try again
						</Text>
					</Button>
				</View>
			)}
			{feed.isFetchingNextPage &&
				(skeletons ? (
					<FeedCards {...cards} />
				) : (
					<LoadingSpinner label="Loading more videos…" />
				))}
		</>
	);
}

function FeedMessage({
	state,
	onPress,
}: {
	state: "error" | "offline" | "empty";
	onPress: () => void;
}) {
	const empty = state === "empty";
	const offline = state === "offline";
	const Icon = empty ? Search : VideoOff;
	return (
		<View
			className="min-h-[340px] items-center justify-center gap-3.5 px-6"
			testID={empty ? "feed-empty" : "feed-error"}
		>
			<Icon size={38} colorClassName="accent-label-secondary" />
			<Text size="headline" emphasized>
				{empty
					? "No videos found"
					: offline
						? "You're offline"
						: "Something went wrong"}
			</Text>
			<Text size="subheadline" className="text-center text-label-secondary">
				{empty
					? "Try a different search or explore another category."
					: offline
						? "Your feed will load when you're back online."
						: "We couldn't load your feed. Give it another try."}
			</Text>
			<Button
				className="rounded-full bg-video-chip"
				disabled={offline}
				onPress={onPress}
			>
				<Text size="subheadline" emphasized>
					{empty ? "Back to Home" : "Try again"}
				</Text>
			</Button>
		</View>
	);
}
