import type {
	Channel,
	Video,
	VideoCategory,
} from "@momo/contracts/skeleton-screens";
import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import { type ComponentRef, useRef, useState } from "react";
import { Platform, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, ScrollView, View } from "@/components/ui/tailwind-controls";
import { Text } from "@/components/ui/text";
import type { ToolDrawerTriggerHandle } from "@/components/ui/tool-drawer.types";
import {
	defaultLoadingSettings,
	type LoadingSettings,
} from "@/constants/skeleton-screens/demo";
import { videoKeys } from "@/constants/skeleton-screens/query-keys";
import { useVideoFeed } from "@/hooks/skeleton-screens/use-video-feed";
import { useVideoOnline } from "@/hooks/skeleton-screens/use-video-online";
import { useDrawerOpener } from "@/hooks/use-drawer-opener";
import { createSimulationRun } from "@/lib/skeleton-screens/simulation-run";
import { DemoControls } from "./demo-controls";
import { FeedState } from "./feed-state";
import { scenes } from "./renderers/scenes";
import { ChannelProfile } from "./sections/channel-profile";
import { ShortsShelf } from "./sections/shorts-shelf";
import { SubscriptionChannels } from "./sections/subscription-channels";
import {
	CategoryRail,
	VideoHeader,
	VideoNavigation,
	type VideoTab,
} from "./video-navigation";
import { VideoDetailsSheet } from "./video-sheets";

type Profile = Pick<Channel, "id" | "name">;

export default function SkeletonScreensScreen() {
	const [settings, setSettings] = useState(defaultLoadingSettings);
	const [run, setRun] = useState(createSimulationRun);
	const [tab, setTab] = useState<VideoTab>("home");
	const [category, setCategory] = useState<VideoCategory>("All");
	const [profile, setProfile] = useState<Profile | null>(null);
	const [channel, setChannel] = useState("");
	const [search, setSearch] = useState("");
	const [draft, setDraft] = useState("");
	const [searchOpen, setSearchOpen] = useState(false);
	const [settingsOpen, setSettingsOpen] = useState(false);
	const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);

	const openSkillDrawer = useDrawerOpener();
	const settingsTrigger = useRef<ToolDrawerTriggerHandle | null>(null);
	const client = useQueryClient();
	const insets = useSafeAreaInsets();
	const { width } = useWindowDimensions();
	const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
	const online = useVideoOnline();
	const feedVisible = tab !== "shorts";
	const subscriptions = tab === "subscriptions" && !profile;
	const feed = useVideoFeed(
		{ category, search, subscriptions, channel },
		settings,
		run,
		feedVisible && online,
	);
	const sectionFetching = useIsFetching({
		queryKey: videoKeys.sections(run.id),
	});
	const scene = scenes[settings.setup];
	const skeletons = settings.mode === "after";
	const options = { settings, run, online };
	const offline = !online || feed.fetchStatus === "paused";
	const initial = !feed.data && feed.isFetching;
	const refreshing = feed.data && feed.isFetching && !feed.isFetchingNextPage;
	const columns = width >= 1440 ? 3 : width >= 720 ? 2 : 1;
	const showShorts =
		tab === "shorts" || (tab === "home" && !search && category === "All");

	const status = offline
		? "You're offline. Reconnect to load videos."
		: initial
			? "Loading videos…"
			: feed.isError
				? feed.data
					? "Couldn't update videos. Your feed is still available."
					: "Couldn't load videos."
				: refreshing
					? "Updating your feed…"
					: feed.isFetchingNextPage
						? "Loading more videos…"
						: feed.data
							? `${feed.videos.length} ${feed.videos.length === 1 ? "video" : "videos"} ready`
							: "";

	function scrollToTop() {
		scroll.current?.scrollTo({ y: 0, animated: false });
	}

	function updateSetting<Key extends keyof LoadingSettings>(
		key: Key,
		value: LoadingSettings[Key],
	) {
		setSettings((current) => ({ ...current, [key]: value }));
	}

	function openDrawerFromSettings() {
		// The settings sheet has closed; return focus to its trigger afterwards.
		openSkillDrawer(() => settingsTrigger.current);
	}

	function replay() {
		setSettingsOpen(false);
		scrollToTop();
		setRun((previous) => createSimulationRun(previous));
	}

	function clearSearch() {
		setSearch("");
		setDraft("");
		setSearchOpen(false);
		scrollToTop();
	}

	function navigate(next: VideoTab) {
		setTab(next);
		setProfile(null);
		setChannel("");
		setCategory("All");
		clearSearch();
	}

	function showHome() {
		if (
			tab === "home" &&
			category === "All" &&
			!search &&
			feed.data &&
			!feed.videos.length &&
			!offline
		) {
			void feed.refetch({ cancelRefetch: false });
		}
		navigate("home");
	}

	function openProfile(item: Profile) {
		navigate("subscriptions");
		setProfile(item);
		setChannel(item.name);
	}

	function openVideo(video: Video) {
		setSelectedVideo(video);
	}

	function openVideoChannel(video: Video) {
		setSelectedVideo(null);
		openProfile({ id: video.id.replace(/^short-/, ""), name: video.channel });
	}

	function changeCategory(next: VideoCategory) {
		scrollToTop();
		setCategory(next);
	}

	function submitSearch() {
		setProfile(null);
		setTab("home");
		setChannel("");
		setSearch(draft.trim());
		scrollToTop();
	}

	function refresh() {
		if (offline) return;
		if (feedVisible) void feed.refetch({ cancelRefetch: false });
		void client.refetchQueries(
			{ queryKey: videoKeys.sections(run.id), type: "active" },
			{ cancelRefetch: false },
		);
	}

	function loadMore() {
		if (!offline && !feed.isFetching)
			void feed.fetchNextPage({ cancelRefetch: false });
	}

	const heading =
		profile?.name ??
		(search
			? `Results for “${search}”`
			: subscriptions
				? "Your subscriptions"
				: tab === "shorts"
					? "Shorts"
					: "For you");

	return (
		<View
			className="flex-1 overflow-hidden bg-video-surface"
			style={{ paddingTop: insets.top }}
			testID="youtube-page"
		>
			<VideoHeader
				searchOpen={searchOpen}
				draft={draft}
				refreshing={
					offline || (feedVisible ? feed.isFetching : sectionFetching > 0)
				}
				onDraftChange={setDraft}
				onSearch={() => setSearchOpen(true)}
				onSubmit={submitSearch}
				onCloseSearch={clearSearch}
				onRefresh={refresh}
				onOpenSettings={() => setSettingsOpen(true)}
			/>
			{feedVisible && !profile && (
				<CategoryRail
					category={category}
					onCategory={changeCategory}
					onExplore={showHome}
				/>
			)}
			<View className="min-h-8 flex-row items-center justify-between gap-2 px-4 web:lg:px-6">
				<Text size="caption1" emphasized numberOfLines={2}>
					{heading}
				</Text>
				<Text
					size="caption1"
					className="min-w-0 flex-1 text-right text-label-secondary"
					role="status"
					aria-live="polite"
					accessibilityLiveRegion={Platform.OS !== "web" ? "polite" : undefined}
					numberOfLines={2}
					testID="feed-status"
				>
					{feedVisible ? status : ""}
				</Text>
			</View>
			<ScrollView
				ref={scroll}
				className="flex-1"
				showsVerticalScrollIndicator={false}
				keyboardShouldPersistTaps="handled"
				contentContainerClassName="grow pb-5"
				testID="video-feed-scroll"
			>
				<View
					key={run.id}
					className={
						columns > 1
							? "w-full max-w-[1800px] self-center px-4 pt-2"
							: "w-full max-w-[1800px] self-center pt-2"
					}
					testID="video-feed"
					aria-busy={feedVisible && feed.isFetching}
				>
					{subscriptions && (
						<SubscriptionChannels
							options={options}
							scene={scene}
							skeletons={skeletons}
							selected={channel}
							onSelect={setChannel}
							onProfile={openProfile}
						/>
					)}
					{profile && (
						<ChannelProfile
							id={profile.id}
							options={options}
							scene={scene}
							skeletons={skeletons}
							onBack={() => navigate("subscriptions")}
						/>
					)}
					{feedVisible && (
						<FeedState
							run={run}
							feed={feed}
							skeletons={skeletons}
							scene={scene}
							offline={offline}
							columns={columns}
							onOpen={openVideo}
							onRefresh={refresh}
							onLoadMore={loadMore}
							onHome={showHome}
						/>
					)}
					{showShorts && (
						<ShortsShelf
							options={options}
							scene={scene}
							skeletons={skeletons}
							onOpen={openVideo}
						/>
					)}
					{feedVisible && feed.hasNextPage && (
						<Button
							aria-label="Load more videos"
							className="my-3 self-center rounded-full bg-video-chip px-6"
							disabled={offline || feed.isFetching}
							onPress={loadMore}
						>
							<Text size="subheadline" emphasized>
								{feed.isFetchingNextPage ? "Loading more…" : "Show more"}
							</Text>
						</Button>
					)}
				</View>
			</ScrollView>
			<DemoControls
				open={settingsOpen}
				onOpenChange={setSettingsOpen}
				settings={settings}
				onChange={updateSetting}
				onReplay={replay}
				onOpenDrawer={openDrawerFromSettings}
				trigger={
					<VideoNavigation
						tab={
							tab === "home" && (settingsOpen || searchOpen) ? undefined : tab
						}
						settingsOpen={settingsOpen}
						settingsTriggerRef={(target) => {
							settingsTrigger.current = target;
						}}
						onNavigate={(next) =>
							next === "home" ? showHome() : navigate(next)
						}
					/>
				}
			/>
			<VideoDetailsSheet
				video={selectedVideo}
				onClose={() => setSelectedVideo(null)}
				onChannel={openVideoChannel}
				options={options}
				scene={scene}
				skeletons={skeletons}
			/>
		</View>
	);
}
