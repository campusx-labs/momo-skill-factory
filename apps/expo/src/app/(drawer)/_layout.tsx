import { BlurTargetView } from "expo-blur";
import {
	Drawer,
	type DrawerContentComponentProps,
	useDrawerStatus,
} from "expo-router/drawer";
import { DrawerActions } from "expo-router/react-navigation";
import * as SplashScreen from "expo-splash-screen";
import {
	type ComponentRef,
	createRef,
	type RefObject,
	useEffect,
	useRef,
	useState,
} from "react";
import { type View as NativeView, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BrandLogo } from "@/components/common/brand-logo";
import { BlurSurface } from "@/components/ui/blur-surface";
import { PanelLeftClose } from "@/components/ui/icons";
import { Button, ScrollView, View } from "@/components/ui/tailwind-controls";
import { Text } from "@/components/ui/text";
import { Tooltip } from "@/components/ui/tooltip";
import { demos } from "@/constants/demo-registry";
import { useDesktopLayout } from "@/hooks/use-desktop-layout";
import { useNavigationColors } from "@/hooks/use-navigation-colors";

function AppDrawerContent({
	blurTarget,
	isDesktop,
	...props
}: DrawerContentComponentProps & {
	blurTarget?: RefObject<ComponentRef<typeof NativeView> | null>;
	isDesktop: boolean;
}) {
	const [isPeeking, setIsPeeking] = useState(false);

	const drawerStatus = useDrawerStatus();
	const closeButton = useRef<ComponentRef<typeof NativeView> | null>(null);
	const insets = useSafeAreaInsets();
	const closeTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
	const pointerInside = useRef(false);
	const isWeb = Platform.OS === "web";
	const isExpanded = !isDesktop || isPeeking;

	useEffect(
		() => () => {
			if (closeTimeout.current) clearTimeout(closeTimeout.current);
		},
		[],
	);

	useEffect(() => {
		if (isWeb && !isDesktop && drawerStatus === "open")
			closeButton.current?.focus();
	}, [drawerStatus, isDesktop, isWeb]);

	function handleExpand() {
		if (!isDesktop) return;
		if (closeTimeout.current) clearTimeout(closeTimeout.current);
		setIsPeeking(true);
	}

	function handleCollapse() {
		if (!isDesktop || pointerInside.current) return;
		if (closeTimeout.current) clearTimeout(closeTimeout.current);
		closeTimeout.current = setTimeout(() => {
			setIsPeeking(false);
			closeTimeout.current = null;
		}, 300);
	}

	function handlePointerEnter() {
		pointerInside.current = true;
		handleExpand();
	}

	function handlePointerLeave() {
		pointerInside.current = false;
		handleCollapse();
	}

	function handleClose() {
		props.navigation.dispatch(DrawerActions.closeDrawer());
	}

	function handleNavigate(routeName: (typeof demos)[number]["routeName"]) {
		props.navigation.navigate(routeName);
		if (!isDesktop) handleClose();
	}

	function renderReel(reel: (typeof demos)[number]) {
		const isActive =
			props.state.routes[props.state.index].name === reel.routeName;
		return (
			<Tooltip
				key={reel.slug}
				delay={400}
				label={reel.title}
				appearance="rail"
				isDisabled={isExpanded}
			>
				<Button
					className={[
						"w-full min-h-[44px] p-[0px] rounded-[8px] justify-start gap-[0px] web:transition-all web:duration-75 web:ease-[ease] hover:opacity-85 active:opacity-85",
						isActive
							? "bg-accent-primary hover:bg-accent-primary active:bg-accent-primary"
							: "bg-transparent hover:bg-fill-quaternary active:bg-fill-quaternary",
						isDesktop
							? "hover:scale-[1.04] active:scale-100"
							: "hover:scale-[1.04] active:scale-[1.04]",
					].join(" ")}
					role="button"
					aria-label={reel.title}
					aria-current={isActive ? "page" : undefined}
					onPress={() => handleNavigate(reel.routeName)}
				>
					<View className="flex flex-row flex-1 min-w-[0px] items-center pr-[12px] web:transition-all web:duration-100 web:ease-[ease]">
						<View className="flex flex-col w-[44px] h-[44px] items-center justify-center shrink-[0]">
							<reel.icon
								size={isDesktop ? 18 : 20}
								colorClassName={
									isActive ? "accent-surface-primary" : "accent-label-primary"
								}
							/>
						</View>
						{isExpanded && (
							<Text
								className={
									isActive
										? "shrink-[1] text-surface-primary"
										: "shrink-[1] text-label-primary"
								}
								size="subheadline"
								emphasized={isActive}
								numberOfLines={1}
							>
								{reel.title}
							</Text>
						)}
					</View>
				</Button>
			</Tooltip>
		);
	}

	return (
		<BlurSurface
			blurTarget={blurTarget}
			className={
				isDesktop ? (isExpanded ? "w-[240px] z-[1]" : "w-16 z-[1]") : "w-full"
			}
			style={{
				borderRadius: isWeb ? 16 : 0,
				borderTopRightRadius: isWeb ? 16 : 20,
				borderBottomRightRadius: isWeb ? 16 : 20,
				boxShadow: isWeb
					? "0 4px 18px color-mix(in srgb, var(--color-surface-primary) 7%, transparent)"
					: undefined,
				paddingTop: isDesktop ? 12 : insets.top + 12,
				paddingBottom: isDesktop ? 12 : insets.bottom,
			}}
			onPointerEnter={handlePointerEnter}
			onPointerLeave={handlePointerLeave}
			onFocus={handleExpand}
			onBlur={handleCollapse}
		>
			{/* Remove React Native Web's identity transform to preserve paint over the blur. */}
			<ScrollView
				className="web:transform-none!"
				showsVerticalScrollIndicator={false}
				contentContainerStyle={{
					paddingHorizontal: 10,
					paddingBottom: insets.bottom + 24,
					flexGrow: 1,
				}}
			>
				<View className="flex flex-col gap-drawer-gap">
					<View
						className={[
							"flex flex-row min-h-[52px] items-center",
							isDesktop ? "justify-center" : "justify-between",
						].join(" ")}
					>
						<BrandLogo desktop={isDesktop} />
						{!isDesktop && (
							<Button
								className="w-[44px] min-h-[0px] h-[44px] p-[0px]"
								role="button"
								ref={closeButton}
								aria-label="Close drawer"
								onPress={handleClose}
							>
								<PanelLeftClose
									size={20}
									colorClassName="accent-label-primary"
								/>
							</Button>
						)}
					</View>
					<View className="flex flex-col gap-drawer-item-gap">
						{demos.map(renderReel)}
					</View>
				</View>
			</ScrollView>
		</BlurSurface>
	);
}

export default function DrawerLayout() {
	const isDesktop = useDesktopLayout();
	const colors = useNavigationColors();
	const blurTargets = useRef(
		new Map<string, RefObject<ComponentRef<typeof NativeView> | null>>(),
	);
	const splashHidden = useRef(false);

	/** Releases the splash once the destination shell is laid out, even if custom fonts fail. */
	function handleFirstLayout() {
		if (splashHidden.current) return;
		splashHidden.current = true;
		SplashScreen.hideAsync().catch(console.warn);
	}

	/** Keeps each Android drawer backdrop attached to its own stable screen capture target. */
	function getBlurTarget(routeKey: string) {
		const existingTarget = blurTargets.current.get(routeKey);
		if (existingTarget) return existingTarget;
		const target = createRef<ComponentRef<typeof NativeView>>();
		blurTargets.current.set(routeKey, target);
		return target;
	}

	return (
		<View
			className="bg-surface-grouped-primary flex flex-col flex-1"
			onLayout={handleFirstLayout}
		>
			<Drawer
				drawerContent={(props) => (
					<AppDrawerContent
						{...props}
						isDesktop={isDesktop}
						blurTarget={
							Platform.OS === "android"
								? getBlurTarget(props.state.routes[props.state.index].key)
								: undefined
						}
					/>
				)}
				screenLayout={({ route, children }) =>
					Platform.OS === "android" ? (
						<BlurTargetView ref={getBlurTarget(route.key)} style={{ flex: 1 }}>
							{children}
						</BlurTargetView>
					) : (
						children
					)
				}
				screenOptions={{
					drawerType: isDesktop ? "permanent" : "front",
					swipeEnabled: !isDesktop,
					overlayColor: colors.scrim,
					drawerStyle: {
						width: isDesktop ? 64 : 304,
						margin: Platform.OS === "web" ? 6 : 0,
						marginLeft: isDesktop ? 6 : 0,
						borderRadius: Platform.OS === "web" ? 16 : 0,
						borderTopRightRadius: Platform.OS === "web" ? 16 : 20,
						borderBottomRightRadius: Platform.OS === "web" ? 16 : 20,
						backgroundColor: "transparent",
						borderRightWidth: 0,
						shadowOpacity: 0,
						elevation: 0,
						overflow: isDesktop ? "visible" : "hidden",
					},
					sceneStyle: {
						backgroundColor: colors.surfaceGrouped,
						marginTop: isDesktop ? 6 : 0,
						marginRight: isDesktop ? 6 : 0,
						marginBottom: isDesktop ? 6 : 0,
						borderRadius: isDesktop ? 16 : 0,
						borderWidth: isDesktop ? 1 : 0,
						borderColor: colors.separator,
						shadowColor: colors.surfacePrimary,
						shadowOpacity: isDesktop ? 0.05 : 0,
						shadowRadius: isDesktop ? 16 : 0,
						shadowOffset: { width: 0, height: isDesktop ? 4 : 0 },
						overflow: "hidden",
					},
					headerShown: false,
					drawerActiveTintColor: colors.accent,
					drawerActiveBackgroundColor: colors.accentSurface,
					drawerInactiveTintColor: colors.labelSecondary,
					drawerItemStyle: { borderRadius: 8, minHeight: 48 },
				}}
			>
				{demos.map((reel) => (
					<Drawer.Screen
						key={reel.slug}
						name={reel.routeName}
						options={{
							title: reel.title,
							drawerLabel: `${reel.number}  ${reel.title}`,
							drawerIcon: function ReelIcon({ focused, size }) {
								return (
									<reel.icon
										colorClassName={
											focused
												? "accent-accent-primary"
												: "accent-label-secondary"
										}
										size={size}
									/>
								);
							},
						}}
					/>
				))}
			</Drawer>
		</View>
	);
}
