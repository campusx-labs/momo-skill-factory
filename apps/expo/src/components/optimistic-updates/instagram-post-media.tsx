import type { Post } from "@momo/contracts/optimistic-updates";
import {
	type ComponentRef,
	useEffect,
	useEffectEvent,
	useRef,
	useState,
} from "react";
import {
	type LayoutChangeEvent,
	type NativeScrollEvent,
	type NativeSyntheticEvent,
	Platform,
	ScrollView,
} from "react-native";
import Animated, {
	cancelAnimation,
	ReduceMotion,
	useAnimatedStyle,
	useReducedMotion,
	useSharedValue,
	withDelay,
	withSequence,
	withTiming,
} from "react-native-reanimated";
import { ChevronLeft, ChevronRight, Heart } from "@/components/ui/icons";
import { Image } from "@/components/ui/image";
import { Button, View } from "@/components/ui/tailwind-controls";
import { Text } from "@/components/ui/text";
import { instagramAssets } from "@/constants/optimistic-updates/instagram-assets";

const DOUBLE_TAP_MS = 300;
const TAP_SLOP = 10;
const DOUBLE_TAP_SLOP = 32;

/** Lets the browser scroll and handles pointer clicks before the accessible open button. */
function useMediaTap(
	onOpen: (() => void) | undefined,
	onDoubleTap: () => void,
) {
	const surface = useRef<ComponentRef<typeof View>>(null);
	const open = useEffectEvent(() => onOpen?.());
	const doubleTap = useEffectEvent(onDoubleTap);

	useEffect(() => {
		if (Platform.OS !== "web" || !surface.current) return;
		// React Native Web exposes its DOM node through the View ref.
		const element = surface.current as unknown as HTMLElement;
		let press: { id: number; x: number; y: number; type: string } | undefined;
		let firstTap: { x: number; y: number; type: string } | undefined;
		let openTimer: ReturnType<typeof setTimeout> | undefined;

		function cancelTap() {
			press = undefined;
			firstTap = undefined;
			clearTimeout(openTimer);
			document.removeEventListener("scroll", handleAncestorScroll, true);
		}

		function handleAncestorScroll(event: Event) {
			if (event.target instanceof Node && event.target.contains(element))
				cancelTap();
		}

		function handlePointerDown(event: PointerEvent) {
			if (!event.isPrimary || event.button !== 0) {
				cancelTap();
				return;
			}
			press = {
				id: event.pointerId,
				x: event.clientX,
				y: event.clientY,
				type: event.pointerType,
			};
		}

		function handlePointerMove(event: PointerEvent) {
			if (press?.id !== event.pointerId) return;
			if (
				Math.hypot(event.clientX - press.x, event.clientY - press.y) > TAP_SLOP
			)
				cancelTap();
		}

		function handleClick(event: MouseEvent) {
			// Keyboard and assistive activation go straight to the open button.
			if (event.detail === 0) return;
			event.stopPropagation();
			const tap = press;
			press = undefined;
			if (!tap) return;
			if (
				firstTap?.type === tap.type &&
				Math.hypot(tap.x - firstTap.x, tap.y - firstTap.y) <= DOUBLE_TAP_SLOP
			) {
				cancelTap();
				doubleTap();
				return;
			}
			clearTimeout(openTimer);
			firstTap = tap;
			document.addEventListener("scroll", handleAncestorScroll, true);
			openTimer = setTimeout(() => {
				cancelTap();
				open();
			}, DOUBLE_TAP_MS);
		}

		element.addEventListener("pointerdown", handlePointerDown);
		element.addEventListener("pointermove", handlePointerMove);
		element.addEventListener("pointercancel", cancelTap);
		element.addEventListener("scroll", cancelTap, true);
		element.addEventListener("click", handleClick, true);
		return () => {
			cancelTap();
			element.removeEventListener("pointerdown", handlePointerDown);
			element.removeEventListener("pointermove", handlePointerMove);
			element.removeEventListener("pointercancel", cancelTap);
			element.removeEventListener("scroll", cancelTap, true);
			element.removeEventListener("click", handleClick, true);
		};
	}, []);

	return surface;
}

/** Renders bundled media and realigns the current slide when its measured width changes. */
export function PostMedia({
	post,
	onOpen,
	onLike,
	likesBlocked,
}: {
	post: Post;
	onOpen?: () => void;
	onLike: () => boolean;
	likesBlocked: boolean;
}) {
	const [width, setWidth] = useState(0);
	const [activeSlide, setActiveSlide] = useState(0);
	const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
	const isWeb = Platform.OS === "web";
	const artwork = instagramAssets[post.artworkId];
	const aspectRatio = artwork.aspectRatio ?? 4 / 5;
	const slides = (artwork.slides ?? [artwork.source]).map((source, index) => ({
		source,
		label: post.slideLabels?.[index] ?? `${post.location}: ${post.caption}`,
	}));
	const isCarousel = slides.length > 1;
	const reduceMotion = useReducedMotion();
	const opacity = useSharedValue(0);
	const scale = useSharedValue(1);
	const popStyle = useAnimatedStyle(() => ({
		opacity: opacity.value,
		transform: [{ scale: scale.value }],
	}));
	const surface = useMediaTap(onOpen, handleDoubleTap);
	const alignSlide = useEffectEvent(() => {
		scroll.current?.scrollTo({ x: activeSlide * width, animated: false });
	});

	useEffect(() => {
		if (width) alignSlide();
	}, [width]);
	useEffect(
		() => () => {
			cancelAnimation(opacity);
			cancelAnimation(scale);
		},
		[opacity, scale],
	);

	function handleDoubleTap() {
		if (likesBlocked || (!post.liked && !onLike())) return;
		cancelAnimation(scale);
		cancelAnimation(opacity);
		opacity.value = 1;
		if (reduceMotion) {
			scale.value = 1;
			opacity.value = withDelay(
				650,
				withTiming(0, { duration: 0, reduceMotion: ReduceMotion.Never }),
				ReduceMotion.Never,
			);
			return;
		}
		scale.value = 0;
		scale.value = withSequence(
			withTiming(1.1, { duration: 220 }),
			withTiming(1, { duration: 140 }),
		);
		opacity.value = withDelay(450, withTiming(0, { duration: 350 }));
	}

	function selectSlide(index: number) {
		scroll.current?.scrollTo({ x: index * width, animated: !reduceMotion });
	}

	function handleLayout(event: LayoutChangeEvent) {
		setWidth(event.nativeEvent.layout.width);
	}

	function handleScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
		const { contentOffset, layoutMeasurement } = event.nativeEvent;
		if (layoutMeasurement.width > 0)
			setActiveSlide(
				Math.max(
					0,
					Math.min(
						slides.length - 1,
						Math.round(contentOffset.x / layoutMeasurement.width),
					),
				),
			);
	}

	function renderSlide(slide: (typeof slides)[number], index: number) {
		const image = (
			<Image
				className="w-full"
				source={slide.source}
				contentFit={isCarousel ? "contain" : "cover"}
				accessibilityLabel={slide.label}
				style={
					isCarousel ? { width, height: width / aspectRatio } : { aspectRatio }
				}
			/>
		);
		return onOpen && (!isCarousel || isWeb) ? (
			<Button
				key={slide.source}
				className="min-h-0 h-auto p-0 border-0 rounded-none post-media-trigger"
				style={
					isCarousel
						? { width, height: width / aspectRatio }
						: { width: "100%" }
				}
				aria-label={`Open post ${post.id}`}
				tabIndex={index === activeSlide ? 0 : -1}
				aria-hidden={isCarousel && index !== activeSlide ? true : undefined}
				onPress={onOpen}
			>
				{image}
			</Button>
		) : (
			<View key={slide.source}>{image}</View>
		);
	}

	return (
		<View className="w-full min-w-0">
			<View
				className="w-full"
				onLayout={isCarousel ? handleLayout : undefined}
				style={{ aspectRatio, backgroundColor: artwork.color }}
			>
				<View ref={surface} className="w-full h-full web:touch-manipulation">
					{isCarousel
						? width > 0 && (
								<ScrollView
									ref={scroll}
									className="web:touch-manipulation"
									horizontal
									pagingEnabled
									showsHorizontalScrollIndicator={false}
									scrollEventThrottle={16}
									onScroll={handleScroll}
									style={{ width, height: width / aspectRatio }}
								>
									{slides.map(renderSlide)}
								</ScrollView>
							)
						: renderSlide(slides[0], 0)}
				</View>
				{isWeb && (
					<View
						pointerEvents="none"
						aria-hidden
						className="absolute inset-0 items-center justify-center"
					>
						<Animated.View style={popStyle}>
							<View className="web:drop-shadow-[0_2px_10px_var(--color-post-media-overlay)]">
								<Heart size={96} fillClassName="accent-label-primary" />
							</View>
						</Animated.View>
					</View>
				)}
				{isCarousel && (
					<View
						className="bg-post-media-overlay absolute top-[12px] right-[12px] px-[8px] py-[4px] rounded-[8px]"
						pointerEvents="none"
						role="status"
						aria-live="polite"
						testID={`slide-count-${post.id}`}
					>
						<Text size="caption1">
							{activeSlide + 1}/{slides.length}
						</Text>
					</View>
				)}
				{isCarousel && isWeb && activeSlide > 0 && (
					<CarouselArrow
						direction="previous"
						onPress={() => selectSlide(activeSlide - 1)}
					/>
				)}
				{isCarousel && isWeb && activeSlide < slides.length - 1 && (
					<CarouselArrow
						direction="next"
						onPress={() => selectSlide(activeSlide + 1)}
					/>
				)}
			</View>
			{isCarousel &&
				(isWeb ? (
					<View
						className="h-[16px] flex-row items-center justify-center gap-[5px]"
						aria-hidden
					>
						{slides.map((slide, index) => (
							<CarouselDot key={slide.source} active={index === activeSlide} />
						))}
					</View>
				) : (
					<View className="h-[44px] flex-row items-center justify-between px-[8px]">
						<Button
							className="w-[44px] p-0"
							aria-label="Previous slide"
							disabled={activeSlide === 0}
							onPress={() => selectSlide(activeSlide - 1)}
						>
							<ChevronLeft size={20} />
						</Button>
						<View className="flex-row items-center">
							{slides.map((slide, index) => (
								<Button
									key={slide.source}
									className="w-[44px] p-0"
									aria-label={`Slide ${index + 1} of ${slides.length}`}
									aria-pressed={index === activeSlide}
									onPress={() => selectSlide(index)}
								>
									<CarouselDot active={index === activeSlide} />
								</Button>
							))}
						</View>
						<Button
							className="w-[44px] p-0"
							aria-label="Next slide"
							disabled={activeSlide === slides.length - 1}
							onPress={() => selectSlide(activeSlide + 1)}
						>
							<ChevronRight size={20} />
						</Button>
					</View>
				))}
		</View>
	);
}

function CarouselArrow({
	direction,
	onPress,
}: {
	direction: "previous" | "next";
	onPress: () => void;
}) {
	const previous = direction === "previous";
	const Icon = previous ? ChevronLeft : ChevronRight;
	return (
		<Button
			className={`absolute top-1/2 mt-[-22px] w-[44px] h-[44px] p-0 rounded-full web:focus-visible:shadow-[0_0_0_6px_var(--color-post-media-overlay)] ${previous ? "left-[4px]" : "right-[4px]"}`}
			aria-label={previous ? "Previous slide" : "Next slide"}
			onPress={onPress}
		>
			<View className="bg-post-media-overlay size-[30px] rounded-full items-center justify-center">
				<Icon size={18} />
			</View>
		</Button>
	);
}

function CarouselDot({ active }: { active: boolean }) {
	return (
		<View
			className={`size-[6px] rounded-full ${active ? "bg-post-accent" : "bg-separator"}`}
		/>
	);
}
