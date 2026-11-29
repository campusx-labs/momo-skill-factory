import { useNavigation } from "expo-router";
import { useDrawerStatus } from "expo-router/drawer";
import { DrawerActions } from "expo-router/react-navigation";
import { type ComponentRef, useEffect, useRef, useState } from "react";
import { type View as NativeView, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DemoControls } from "@/components/optimistic-updates/demo-controls";
import { InstagramProvider } from "@/components/optimistic-updates/instagram-context";
import {
	InstagramFeed,
	type InstagramView,
} from "@/components/optimistic-updates/instagram-feed";
import {
	type FooterPanel,
	InstagramPanels,
} from "@/components/optimistic-updates/instagram-panels";
import {
	Heart,
	Home,
	Menu,
	Plus,
	Search,
	SquarePlay,
} from "@/components/ui/icons";
import { Image } from "@/components/ui/image";
import { Button, View } from "@/components/ui/tailwind-controls";
import { Text } from "@/components/ui/text";
import { ToolDrawerTrigger } from "@/components/ui/tool-drawer";
import type { ToolDrawerTriggerHandle } from "@/components/ui/tool-drawer.types";
import { Tooltip } from "@/components/ui/tooltip";
import { INITIAL_LATENCY_MS } from "@/constants/optimistic-updates/demo";
import { instagramAssets } from "@/constants/optimistic-updates/instagram-assets";
import {
	type DemoMode,
	useInstagram,
} from "@/hooks/optimistic-updates/use-instagram";

import { useDesktopLayout } from "@/hooks/use-desktop-layout";

export default function OptimisticUpdatesScreen() {
	const [mode, setMode] = useState<DemoMode>("before");
	const [latency, setLatency] = useState(INITIAL_LATENCY_MS);
	const [rejectNext, setRejectNext] = useState(false);
	const [controlsOpen, setControlsOpen] = useState(false);
	const [footerPanel, setFooterPanel] = useState<FooterPanel>(null);
	const [view, setView] = useState<InstagramView>({ kind: "feed" });

	const controlsTrigger = useRef<ToolDrawerTriggerHandle>(null);
	const menuButton = useRef<ComponentRef<typeof NativeView> | null>(null);
	const drawerOpenedFromMenu = useRef(false);
	const drawerStatus = useDrawerStatus();
	const previousDrawerStatus = useRef(drawerStatus);
	const insets = useSafeAreaInsets();
	const isDesktop = useDesktopLayout();
	const navigation = useNavigation();
	const instance = useInstagram(mode);
	const isWeb = Platform.OS === "web";
	const likedCount =
		instance.data?.posts.filter((post) => post.liked).length ?? 0;
	const inLikedPosts =
		view.kind === "liked" || (view.kind === "post" && view.from === "liked");

	useEffect(() => {
		if (
			isWeb &&
			drawerStatus === "closed" &&
			previousDrawerStatus.current === "open"
		) {
			if (drawerOpenedFromMenu.current) menuButton.current?.focus();
			else controlsTrigger.current?.focus();
			drawerOpenedFromMenu.current = false;
		}
		previousDrawerStatus.current = drawerStatus;
	}, [drawerStatus, isWeb]);

	function selectMode(value: DemoMode) {
		setMode(value);
		setView({ kind: "feed" });
	}

	function handleOpenDrawer() {
		// Sheet has completed its close and restored this trigger; blur before the drawer hides the scene.
		if (isWeb) controlsTrigger.current?.blur();
		drawerOpenedFromMenu.current = false;
		navigation.dispatch(DrawerActions.openDrawer());
	}

	function handleMenuOpenDrawer() {
		drawerOpenedFromMenu.current = true;
		navigation.dispatch(DrawerActions.openDrawer());
	}

	function handleFeed() {
		setView({ kind: "feed" });
	}
	function handleLikedPosts() {
		setView({ kind: "liked" });
	}
	function handleSearch() {
		setFooterPanel("search");
	}
	function handleReels() {
		setFooterPanel("reels");
	}
	function handleCreate() {
		setFooterPanel("create");
	}
	function handleConsumeRejection() {
		setRejectNext(false);
	}
	function handleOpenPost(postId: string) {
		setView({ kind: "post", postId, from: "feed" });
	}

	const navButtonClassName = isDesktop
		? "w-full min-h-[0px] h-[48px] justify-start gap-[16px] px-[12px] rounded-lg hover:bg-fill-quaternary"
		: "flex-1 min-w-[0px] min-h-[0px] h-[54px] p-0 rounded-none";
	const homePressed = !inLikedPosts && !footerPanel && !controlsOpen;
	const actions = [
		{
			label: "Home feed",
			title: "Home",
			pressed: homePressed,
			onPress: handleFeed,
			icon: (
				<Home
					size={24}
					fillClassName={homePressed ? "accent-label-primary" : undefined}
				/>
			),
		},
		{
			label: "Search posts",
			title: "Search",
			pressed: footerPanel === "search",
			dialog: true,
			onPress: handleSearch,
			icon: <Search size={24} />,
		},
		{
			label: "Open reels",
			title: "Reels",
			pressed: footerPanel === "reels",
			dialog: true,
			onPress: handleReels,
			icon: <SquarePlay size={24} />,
		},
		{
			label: "Create post",
			title: "Create",
			pressed: footerPanel === "create",
			dialog: true,
			onPress: handleCreate,
			icon: <Plus size={24} />,
		},
		{
			label: "Open liked posts",
			title: "Liked posts",
			pressed: inLikedPosts,
			onPress: handleLikedPosts,
			icon: (
				<View className="w-[24px] h-[24px]">
					<Heart
						size={24}
						fillClassName={inLikedPosts ? "accent-label-primary" : undefined}
					/>
					{likedCount > 0 && (
						<View className="bg-status-error border-2 border-surface-primary absolute top-[-7px] right-[-8px] min-w-[20px] h-[20px] px-[2px] rounded-full items-center justify-center">
							<Text
								className="text-surface-primary"
								size="caption2"
								emphasized
								testID="nav-count"
							>
								{likedCount}
							</Text>
						</View>
					)}
				</View>
			),
		},
	];
	const instagramNavigation = (
		<View
			className={
				isDesktop
					? "w-[244px] shrink-0 border-r border-separator px-[12px] pt-[28px]"
					: "flex-row border-t border-separator items-center justify-center"
			}
			role="navigation"
			aria-label="Instagram demo"
			testID={isDesktop ? "desktop-navigation" : "mobile-navigation"}
			style={
				isDesktop
					? undefined
					: {
							paddingLeft: insets.left,
							paddingRight: insets.right,
							height: 62 + insets.bottom,
							paddingBottom: insets.bottom,
						}
			}
		>
			{isDesktop && (
				<View className="mx-[12px] mb-[28px]" testID="instagram-header">
					<InstagramWordmark className="w-[104px] h-[30px]" />
				</View>
			)}
			<View
				className={
					isDesktop ? "gap-[8px]" : "flex-row w-full max-w-[640px] items-center"
				}
			>
				{actions.map((action) => (
					<Tooltip
						key={action.label}
						delay={350}
						label={action.title}
						isDisabled={isDesktop}
					>
						<Button
							className={navButtonClassName}
							aria-label={action.label}
							aria-pressed={action.pressed}
							aria-haspopup={action.dialog ? "dialog" : undefined}
							aria-expanded={action.dialog ? action.pressed : undefined}
							onPress={action.onPress}
						>
							{action.icon}
							{isDesktop && (
								<Text size="callout" emphasized={action.pressed}>
									{action.title}
								</Text>
							)}
						</Button>
					</Tooltip>
				))}
				<DemoControls
					mode={mode}
					onModeChange={selectMode}
					latency={latency}
					onLatencyChange={setLatency}
					rejectNext={rejectNext}
					onRejectChange={setRejectNext}
					controlsOpen={controlsOpen}
					onControlsOpenChange={setControlsOpen}
					onOpenDrawer={handleOpenDrawer}
					trigger={
						<Tooltip
							delay={350}
							label="Settings"
							isDisabled={isDesktop || controlsOpen}
						>
							<ToolDrawerTrigger
								isOpen={controlsOpen}
								className={navButtonClassName}
								ref={(target) => {
									controlsTrigger.current = target;
								}}
								aria-label="Open demo controls"
							>
								<Image
									className="w-[24px] h-[24px] rounded-full"
									source={instagramAssets.coast.source}
									contentFit="cover"
									accessible={false}
								/>
								{isDesktop && (
									<Text size="callout" emphasized={controlsOpen}>
										Settings
									</Text>
								)}
							</ToolDrawerTrigger>
						</Tooltip>
					}
				/>
			</View>
		</View>
	);

	return (
		<InstagramProvider mode={mode} instanceId={instance.data?.id}>
			<View
				className="bg-surface-primary flex-1 overflow-hidden"
				style={{ paddingTop: isDesktop ? 0 : insets.top }}
			>
				<View
					className={
						isDesktop
							? "flex-row flex-1 overflow-hidden"
							: "flex-1 overflow-hidden"
					}
				>
					{isDesktop ? (
						instagramNavigation
					) : (
						<View
							className={
								isWeb
									? "flex-row h-[48px] items-center gap-[4px] border-b border-separator"
									: "flex-row h-[64px] items-center gap-[4px] border-b border-separator"
							}
							testID="instagram-header"
							style={{
								paddingLeft: Math.max(insets.left, 4),
								paddingRight: Math.max(insets.right, 16),
							}}
						>
							<Button
								ref={menuButton}
								className="w-[44px] min-h-[0px] h-[44px] p-[0px]"
								aria-label="Open skill drawer"
								onPress={handleMenuOpenDrawer}
							>
								<Menu size={23} colorClassName="accent-label-primary" />
							</Button>
							<InstagramWordmark
								className={isWeb ? "w-[104px] h-[30px]" : "w-[122px] h-[38px]"}
							/>
						</View>
					)}
					<View
						className="flex-1 min-w-0 min-h-0"
						id="likes-demo-panel"
						role="region"
						aria-label={`${mode === "before" ? "Before" : "After"} post likes`}
					>
						<InstagramFeed
							key={mode}
							mode={mode}
							view={view}
							onViewChange={setView}
							latency={latency}
							rejectNext={rejectNext}
							onConsumeRejection={handleConsumeRejection}
						/>
					</View>
					{!isDesktop && instagramNavigation}
				</View>
				<InstagramPanels
					mode={mode}
					footerPanel={footerPanel}
					onFooterPanelChange={setFooterPanel}
					onOpenPost={handleOpenPost}
				/>
			</View>
		</InstagramProvider>
	);
}

function InstagramWordmark({ className }: { className: string }) {
	return (
		<Image
			className={className}
			source={require("../../../assets/branding/instagram/instagram-wordmark.png")}
			contentFit="contain"
			tintColorClassName="accent-label-primary"
			accessibilityLabel="Instagram"
		/>
	);
}
