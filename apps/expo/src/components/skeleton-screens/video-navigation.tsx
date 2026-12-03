import type { VideoCategory } from "@momo/contracts/skeleton-screens";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DrawerMenuButton } from "@/components/common/drawer-menu-button";
import { Button } from "@/components/ui/button";
import {
	Compass,
	Home,
	ListVideo,
	Play,
	RefreshCw,
	Search,
	Settings2,
	X,
} from "@/components/ui/icons";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { ToolDrawerTrigger } from "@/components/ui/tool-drawer";
import type { ToolDrawerTriggerHandle } from "@/components/ui/tool-drawer.types";
import { categories } from "@/constants/skeleton-screens/demo";
import { useDesktopLayout } from "@/hooks/use-desktop-layout";

import { VideoNotifications } from "./video-notifications";

export type VideoTab = "home" | "shorts" | "subscriptions";

const iconButton = "w-11 p-0";
const tabs = [
	{ id: "home", label: "Home", Icon: Home },
	{ id: "shorts", label: "Shorts", Icon: Play },
	{ id: "subscriptions", label: "Subscriptions", Icon: ListVideo },
] as const;

export function VideoHeader({
	searchOpen,
	draft,
	refreshing,
	onDraftChange,
	onSearch,
	onSubmit,
	onCloseSearch,
	onRefresh,
	onOpenSettings,
}: {
	searchOpen: boolean;
	draft: string;
	refreshing: boolean;
	onDraftChange: (value: string) => void;
	onSearch: () => void;
	onSubmit: () => void;
	onCloseSearch: () => void;
	onRefresh: () => void;
	onOpenSettings: () => void;
}) {
	const desktop = useDesktopLayout();
	const insets = useSafeAreaInsets();

	return (
		<View
			className="h-16 flex-row items-center gap-2"
			style={{
				paddingLeft: Math.max(insets.left, desktop ? 24 : 12),
				paddingRight: Math.max(insets.right, desktop ? 24 : 12),
			}}
		>
			<DrawerMenuButton />
			{searchOpen ? (
				<>
					<Input
						autoFocus
						className="h-11 min-w-0 flex-1 rounded-full border-0 bg-video-chip"
						placeholder="Search videos"
						placeholderTextColorClassName="accent-label-secondary"
						aria-label="Search video titles and channels"
						value={draft}
						onChangeText={onDraftChange}
						onSubmitEditing={onSubmit}
						onEscape={onCloseSearch}
						returnKeyType="search"
						maxLength={120}
					/>
					<Button
						aria-label="Submit video search"
						onPress={onSubmit}
						className={iconButton}
					>
						<Search size={22} />
					</Button>
					<Button
						aria-label="Close video search"
						onPress={onCloseSearch}
						className={iconButton}
					>
						<X size={22} />
					</Button>
				</>
			) : (
				<>
					<View className="min-w-0 flex-1 flex-row items-center gap-1">
						<View className="h-[23px] w-8 items-center justify-center rounded-[7px] bg-video-brand">
							<Play size={16} fillClassName="accent-label-primary" />
						</View>
						<Text
							size="title2"
							emphasized
							numberOfLines={1}
							className="tracking-[-1px]"
						>
							YouTube
						</Text>
					</View>
					<Button
						aria-label="Refresh videos"
						disabled={refreshing}
						onPress={onRefresh}
						className={iconButton}
					>
						<RefreshCw size={21} />
					</Button>
					<VideoNotifications onOpenSettings={onOpenSettings} />
					<Button
						aria-label="Search videos"
						onPress={onSearch}
						className={iconButton}
					>
						<Search size={23} />
					</Button>
				</>
			)}
		</View>
	);
}

export function CategoryRail({
	category,
	onCategory,
	onExplore,
}: {
	category: VideoCategory;
	onCategory: (value: VideoCategory) => void;
	onExplore: () => void;
}) {
	return (
		<View className="h-[52px]">
			<ScrollView
				horizontal
				showsHorizontalScrollIndicator={false}
				contentContainerClassName="items-center gap-2 px-4"
			>
				<Button
					aria-label="Explore all videos"
					onPress={onExplore}
					className="h-[34px] min-h-0 w-11 rounded-lg bg-video-chip p-0"
				>
					<Compass size={21} />
				</Button>
				<View className="mx-1 h-7 w-px bg-separator" />
				{categories.map((value) => (
					<Button
						key={value}
						aria-label={`Category ${value}`}
						aria-pressed={category === value}
						onPress={() => onCategory(value)}
						className={
							category === value
								? "h-[34px] min-h-0 rounded-lg bg-label-primary px-3.5"
								: "h-[34px] min-h-0 rounded-lg bg-video-chip px-3.5"
						}
					>
						<Text
							size="subheadline"
							emphasized
							className={category === value ? "text-video-surface" : undefined}
						>
							{value}
						</Text>
					</Button>
				))}
			</ScrollView>
		</View>
	);
}

export function VideoNavigation({
	tab,
	settingsOpen,
	settingsTriggerRef,
	onNavigate,
}: {
	tab: VideoTab | undefined;
	settingsOpen: boolean;
	settingsTriggerRef: (target: ToolDrawerTriggerHandle | null) => void;
	onNavigate: (tab: VideoTab) => void;
}) {
	const insets = useSafeAreaInsets();

	return (
		<View
			className="items-center justify-center border-t border-separator bg-video-surface"
			style={{ minHeight: 66 + insets.bottom, paddingBottom: insets.bottom }}
		>
			<View
				className="w-full max-w-[600px] flex-row"
				role="navigation"
				aria-label="Video navigation"
				testID="youtube-navigation"
			>
				{tabs.map(({ id, label, Icon }) => (
					<Button
						key={id}
						aria-label={label}
						aria-pressed={tab === id}
						className="h-[62px] min-w-0 flex-1 flex-col gap-1 p-0"
						onPress={() => onNavigate(id)}
					>
						<Icon
							size={23}
							colorClassName={
								tab === id ? "accent-label-primary" : "accent-label-secondary"
							}
						/>
						<Text
							size="caption2"
							numberOfLines={1}
							className={tab === id ? undefined : "text-label-secondary"}
						>
							{label}
						</Text>
					</Button>
				))}
				<ToolDrawerTrigger
					ref={settingsTriggerRef}
					isOpen={settingsOpen}
					aria-label="Open loading settings"
					className="h-[62px] min-w-0 flex-1 flex-col gap-1 p-0"
				>
					<Settings2
						size={23}
						colorClassName={
							settingsOpen ? "accent-label-primary" : "accent-label-secondary"
						}
					/>
					<Text
						size="caption2"
						className={settingsOpen ? undefined : "text-label-secondary"}
					>
						You
					</Text>
				</ToolDrawerTrigger>
			</View>
		</View>
	);
}
