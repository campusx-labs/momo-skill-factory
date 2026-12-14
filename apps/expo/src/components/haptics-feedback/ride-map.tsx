import { useEffect, useMemo, useState } from "react";
import { View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
	cancelAnimation,
	Easing,
	useAnimatedStyle,
	useSharedValue,
	withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { useCSSVariable } from "uniwind";
import { Text } from "@/components/ui/text";
import {
	approachDuration,
	destinationPoint,
	mapPoint,
	pickupPoints,
	type RideId,
	type RidePhase,
	rideDestination,
	routeToPickup,
	tripRoute,
} from "@/constants/haptics-feedback/ride-data";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { MapCar } from "./ride-art";
import { RideMapArtwork } from "./ride-map-artwork";

export function RideMap({
	phase,
	pickupIndex,
	adjusting,
	rideId,
	minutesAway,
	desktop,
	onPickup,
}: {
	phase: RidePhase;
	pickupIndex: number;
	adjusting: boolean;
	rideId: RideId;
	minutesAway: number;
	desktop: boolean;
	onPickup: (index: number) => void;
}) {
	const [size, setSize] = useState({ width: 1, height: 1 });
	const locationColor = useCSSVariable("--color-ride-location");
	const location =
		typeof locationColor === "string" ? locationColor : undefined;
	const reduced = useReducedMotion();
	// Uniform scale prevents the street plan and vehicle headings from stretching.
	const scale = Math.max(size.width / 1000, size.height / 1000);
	const offsetX = size.width / 2 - (desktop ? 365 : 600) * scale;
	const offsetY = size.height / 2 - 650 * scale;
	const viewport = {
		x: -offsetX / scale,
		y: -offsetY / scale,
		width: size.width / scale,
		height: size.height / scale,
	};
	const progress = useSharedValue(0);
	const pinX = useSharedValue(pickupPoints[pickupIndex].x);
	const pinY = useSharedValue(pickupPoints[pickupIndex].y);
	const origin = useSharedValue({ x: 0, y: 0 });
	// Keep route geometry stable for the animated car's worklet.
	const route = useMemo(() => routeToPickup(pickupIndex), [pickupIndex]);
	const segments = useMemo(() => {
		let total = 0;
		const parts = route.slice(1).map((to, i) => {
			const from = route[i];
			const length = Math.hypot(to.x - from.x, to.y - from.y);
			const start = total;
			total += length;
			return { from, to, length, start };
		});
		return { parts, total };
	}, [route]);
	useEffect(() => {
		cancelAnimation(progress);
		if (phase === "approaching" && !reduced)
			progress.set(
				withTiming(1, { duration: approachDuration, easing: Easing.linear }),
			);
		else progress.set(phase === "arrived" ? 1 : 0);
		return () => cancelAnimation(progress);
	}, [phase, progress, reduced]);
	useEffect(() => {
		pinX.set(pickupPoints[pickupIndex].x);
		pinY.set(pickupPoints[pickupIndex].y);
	}, [pickupIndex, pinX, pinY]);
	const carStyle = useAnimatedStyle(() => {
		const distance = progress.get() * segments.total;
		let x = route[0].x,
			y = route[0].y,
			angle = 0;
		for (const part of segments.parts) {
			if (part.length === 0) continue;
			const t = Math.max(0, Math.min(1, (distance - part.start) / part.length));
			x = part.from.x + (part.to.x - part.from.x) * t;
			y = part.from.y + (part.to.y - part.from.y) * t;
			angle =
				(Math.atan2(part.to.x - part.from.x, -(part.to.y - part.from.y)) *
					180) /
				Math.PI;
			if (distance <= part.start + part.length) break;
		}
		return {
			transform: [
				{ translateX: x * scale + offsetX - 15 },
				{ translateY: y * scale + offsetY - 26 },
				{ rotate: `${angle}deg` },
			],
		};
	});
	const pinStyle = useAnimatedStyle(() => ({
		transform: [
			{ translateX: pinX.get() * scale + offsetX - 22 },
			{ translateY: pinY.get() * scale + offsetY - 22 },
		],
	}));
	const pan = Gesture.Pan()
		.enabled(adjusting)
		.minDistance(5)
		.onBegin(() => origin.set({ x: pinX.get(), y: pinY.get() }))
		.onUpdate((event) => {
			pinX.set(
				Math.max(
					viewport.x + 24 / scale,
					Math.min(
						viewport.x + viewport.width - 24 / scale,
						origin.get().x + event.translationX / scale,
					),
				),
			);
			pinY.set(
				Math.max(
					viewport.y + 24 / scale,
					Math.min(
						viewport.y + viewport.height - 24 / scale,
						origin.get().y + event.translationY / scale,
					),
				),
			);
		})
		.onEnd((_event, success) => {
			if (!success) return;
			let index = 0,
				distance = Number.POSITIVE_INFINITY;
			for (let i = 0; i < pickupPoints.length; i++) {
				const point = pickupPoints[i];
				const d = Math.hypot(point.x - pinX.get(), point.y - pinY.get());
				if (d < distance) {
					distance = d;
					index = i;
				}
			}
			pinX.set(pickupPoints[index].x);
			pinY.set(pickupPoints[index].y);
			scheduleOnRN(onPickup, index);
		})
		.onFinalize((_event, success) => {
			if (!success) {
				pinX.set(pickupPoints[pickupIndex].x);
				pinY.set(pickupPoints[pickupIndex].y);
			}
		});
	const active = phase === "approaching" || phase === "arrived";
	const pickup = pickupPoints[pickupIndex];
	const pickupScreen = {
		x: pickup.x * scale + offsetX,
		y: pickup.y * scale + offsetY,
	};
	const destinationScreen = {
		x: destinationPoint.x * scale + offsetX,
		y: destinationPoint.y * scale + offsetY,
	};
	return (
		<View
			className="min-h-20 flex-1 overflow-hidden bg-ride-map"
			onLayout={(event) => setSize(event.nativeEvent.layout)}
		>
			{size.width > 1 && (
				<View className="absolute inset-0" pointerEvents="none">
					<RideMapArtwork
						viewport={viewport}
						scale={scale}
						route={active ? route : tripRoute(pickupIndex)}
						adjusting={adjusting}
						pickups={pickupPoints}
						showLabels={size.height > 180}
					/>
				</View>
			)}
			{!active &&
				[mapPoint(330, 400), mapPoint(780, 770)].map((point, index) => (
					<View
						key={point.x}
						className="absolute"
						style={{
							left: point.x * scale + offsetX - 15,
							top: point.y * scale + offsetY - 26,
							transform: [{ rotate: index === 0 ? "148deg" : "58deg" }],
						}}
						pointerEvents="none"
					>
						<MapCar muted auto={rideId.startsWith("auto")} />
					</View>
				))}
			{active && (
				<Animated.View
					className="absolute left-0 top-0"
					style={carStyle}
					pointerEvents="none"
				>
					<MapCar auto={rideId.startsWith("auto")} />
				</Animated.View>
			)}
			<GestureDetector gesture={pan}>
				<Animated.View
					className="absolute left-0 top-0"
					style={pinStyle}
					accessibilityLabel={
						adjusting
							? "Drag pickup marker; entrance buttons are also available below"
							: "Your pickup location"
					}
				>
					<Svg width={44} height={44} viewBox="0 0 44 44" aria-hidden>
						<Circle cx={22} cy={22} r={21} fill={location} opacity={0.18} />
						<Path d="m23 2 7 12-8-2-8 2Z" fill={location} />
						<Circle
							cx={22}
							cy={22}
							r={11}
							fill="#15191C"
							stroke="white"
							strokeWidth={2}
						/>
						<Circle cx={22} cy={22} r={3.5} fill="white" />
					</Svg>
				</Animated.View>
			</GestureDetector>
			{!adjusting && size.height > 200 && (
				<>
					<View
						className="absolute rounded border border-ride-map-detail bg-white px-3 py-[9px]"
						pointerEvents="none"
						style={{
							left: Math.max(
								12,
								Math.min(size.width - 152, pickupScreen.x + 18),
							),
							top: Math.max(
								76,
								Math.min(size.height - 72, pickupScreen.y - 30),
							),
						}}
					>
						<Text size="footnote" className="text-surface-primary" emphasized>
							{active
								? phase === "arrived"
									? "Driver arrived"
									: minutesAway > 0
										? `Pickup in ${minutesAway} min`
										: "Arriving now"
								: pickup.shortLabel}
						</Text>
					</View>
					{!active && (
						<View
							className="absolute rounded border border-ride-map-detail bg-white px-[10px] py-2"
							pointerEvents="none"
							style={{
								left: Math.max(
									12,
									Math.min(size.width - 166, destinationScreen.x - 90),
								),
								top: Math.max(
									76,
									Math.min(size.height - 60, destinationScreen.y - 43),
								),
							}}
						>
							<Text size="footnote" className="text-surface-primary" emphasized>
								{rideDestination}
							</Text>
						</View>
					)}
				</>
			)}
		</View>
	);
}
