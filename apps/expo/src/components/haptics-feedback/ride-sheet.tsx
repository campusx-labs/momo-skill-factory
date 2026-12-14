import { type ComponentRef, useRef } from "react";
import { ActivityIndicator, ScrollView, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { scheduleOnRN } from "react-native-worklets";
import { Button } from "@/components/ui/button";
import {
	ArrowLeft,
	Check,
	ChevronDown,
	ChevronRight,
	ChevronUp,
	MapPin,
	ShieldCheck,
	Star,
	User,
	Users,
	Zap,
} from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import {
	driver,
	pickupPoints,
	type RideId,
	rideDestination,
	rideOptions,
} from "@/constants/haptics-feedback/ride-data";
import type { RideDemo } from "@/hooks/haptics-feedback/use-ride-demo";
import { DriverPortrait, RideVehicle } from "./ride-art";

function PrimaryButton({
	children,
	onPress,
}: {
	children: string;
	onPress: () => void;
}) {
	return (
		<Button
			className="min-h-[54px] rounded-lg bg-label-primary px-4 hover:opacity-90"
			aria-label={children}
			onPress={onPress}
		>
			<Text size="body" emphasized className="text-surface-primary">
				{children}
			</Text>
		</Button>
	);
}

export function RideSheet({
	demo,
	desktop,
	maxHeight,
	bottomInset,
	expanded,
	onExpandedChange,
}: {
	demo: RideDemo;
	desktop: boolean;
	maxHeight: number;
	bottomInset: number;
	expanded: boolean;
	onExpandedChange: (value: boolean) => void;
}) {
	const selected =
		rideOptions.find((ride) => ride.id === demo.rideId) ?? rideOptions[0];
	const pickup = pickupPoints[demo.pickupIndex];
	const arrived = demo.phase === "arrived";
	const waiting = demo.phase === "matching";
	const choosing = demo.phase === "choose";
	const selecting = choosing && !demo.adjusting;
	const list = useRef<ComponentRef<typeof ScrollView>>(null);
	const rowOffsets = useRef<Partial<Record<RideId, number>>>({});
	const handlePan = Gesture.Pan()
		.enabled(selecting && !desktop)
		.minDistance(12)
		.onEnd((event, success) => {
			if (!success) return;
			if (event.translationY < -24) scheduleOnRN(onExpandedChange, true);
			else if (event.translationY > 24) scheduleOnRN(onExpandedChange, false);
		});
	const handleTap = Gesture.Tap()
		.enabled(selecting)
		.onEnd((_event, success) => {
			if (success) scheduleOnRN(onExpandedChange, !expanded);
		});

	function scrollToSelection() {
		if (selecting && !expanded) {
			list.current?.scrollTo({
				y: rowOffsets.current[demo.rideId] ?? 0,
				animated: false,
			});
		}
	}

	return (
		<View
			className={[
				"overflow-hidden rounded-t-[22px] border-separator bg-ride-surface",
				desktop ? "rounded-b-2xl border" : "border-t",
			].join(" ")}
			style={{
				maxHeight,
				height: selecting ? maxHeight : undefined,
				paddingBottom: bottomInset,
			}}
		>
			{!desktop && (
				<GestureDetector gesture={Gesture.Race(handlePan, handleTap)}>
					<View
						collapsable={false}
						className="h-7 w-full items-center justify-center"
						aria-hidden
					>
						<View className="h-1 w-[38px] rounded bg-ride-muted opacity-40" />
					</View>
				</GestureDetector>
			)}
			{selecting && (
				<View
					className={[
						"flex-row items-center gap-[10px] border-b border-separator px-5 pb-3",
						desktop ? "pt-5" : "pt-0.5",
					].join(" ")}
				>
					<View className="flex-1 gap-1">
						<Text size="title3" emphasized>
							Choose your ride
						</Text>
						<Text size="footnote" className="text-label-secondary">
							To {rideDestination}
						</Text>
					</View>
					{!desktop && (
						<Button
							className="size-11 p-0"
							aria-label={
								expanded ? "Collapse ride options" : "Expand ride options"
							}
							aria-expanded={expanded}
							onPress={() => onExpandedChange(!expanded)}
						>
							{expanded ? <ChevronDown size={20} /> : <ChevronUp size={20} />}
						</Button>
					)}
				</View>
			)}
			<ScrollView
				ref={list}
				onContentSizeChange={scrollToSelection}
				onLayout={scrollToSelection}
				showsVerticalScrollIndicator={false}
				className={selecting ? "flex-1" : "grow-0 shrink"}
				contentContainerClassName={
					selecting ? "gap-1 px-4 py-[10px]" : "gap-[18px] p-5"
				}
			>
				{selecting ? (
					<View className="gap-1" role="group" aria-label="Ride options">
						{rideOptions.map((ride) => {
							const active = ride.id === demo.rideId;
							return (
								<View
									key={ride.id}
									onLayout={(event) => {
										rowOffsets.current[ride.id] = event.nativeEvent.layout.y;
									}}
								>
									<Button
										className={[
											"min-h-[88px] items-start justify-start gap-2 rounded-xl border-[3px] px-2 py-[10px] hover:bg-ride-selected active:scale-[0.985]",
											active ? "border-label-primary" : "border-transparent",
										].join(" ")}
										aria-label={`${ride.name}, ${ride.capacity} seats, ${ride.eta} away, ${ride.price}`}
										aria-pressed={active}
										onPress={() => demo.selectRide(ride.id)}
									>
										<RideVehicle kind={ride.kind} />
										<View className="min-w-0 flex-1 items-start gap-1">
											<View className="w-full flex-row flex-wrap items-center gap-1.5">
												<Text size="body" emphasized>
													{ride.name}
												</Text>
												<View className="flex-row items-center gap-[3px]">
													<Users
														size={11}
														colorClassName="accent-label-secondary"
													/>
													<Text
														size="caption1"
														className="text-label-secondary"
													>
														{ride.capacity}
													</Text>
												</View>
											</View>
											<Text size="footnote" className="text-label-secondary">
												14:05 · {ride.eta}
											</Text>
											{ride.id === "auto" && !expanded && !desktop ? (
												<View className="flex-row items-center gap-[3px] rounded-[3px] bg-ride-badge px-[5px] py-0.5">
													<Zap size={11} fillClassName="accent-label-primary" />
													<Text size="caption1" emphasized>
														Faster
													</Text>
												</View>
											) : (
												(expanded || desktop) && (
													<Text
														size="caption1"
														className="text-label-secondary"
													>
														{ride.description}
													</Text>
												)
											)}
										</View>
										<Text size="callout" className="text-right">
											{ride.price}
										</Text>
									</Button>
								</View>
							);
						})}
					</View>
				) : choosing ? (
					<>
						<View className="flex-row items-center gap-3">
							<Button
								className="size-11 p-0"
								aria-label="Back to ride options"
								onPress={() => demo.setAdjusting(false)}
							>
								<ArrowLeft size={22} />
							</Button>
							<Text size="title2" emphasized>
								Set your pickup
							</Text>
						</View>
						<Text size="callout" className="text-label-secondary">
							Drag the pin and release near an entrance. It will snap into
							place.
						</Text>
						<View className="flex-row gap-2">
							{pickupPoints.map((point, index) => {
								const active = demo.pickupIndex === index;
								return (
									<Button
										key={point.label}
										className={[
											"min-h-12 flex-1 rounded-lg border bg-ride-selected px-[10px]",
											active ? "border-label-primary" : "border-separator",
										].join(" ")}
										aria-label={`Set pickup to ${point.shortLabel}`}
										aria-pressed={active}
										onPress={() => {
											if (!active) demo.commitPickup(index);
										}}
									>
										<Text size="footnote" emphasized>
											{point.shortLabel}
										</Text>
									</Button>
								);
							})}
						</View>
						<PrimaryButton onPress={() => demo.setAdjusting(false)}>
							Confirm pickup
						</PrimaryButton>
					</>
				) : (
					<>
						<View className="flex-row items-center gap-3">
							<View className="flex-1 gap-[5px]">
								<Text size="title2" emphasized aria-live="polite">
									{waiting
										? "Finding your driver"
										: arrived
											? "Your driver is here"
											: `Pickup in ${demo.minutesAway || "less than 1"} min`}
								</Text>
								<Text size="footnote" className="text-label-secondary">
									{waiting
										? "Connecting you with a nearby ride"
										: arrived
											? "Meet your driver at the pickup spot"
											: "Your driver is on the way"}
								</Text>
							</View>
							{waiting ? (
								<ActivityIndicator colorClassName="accent-label-primary" />
							) : (
								arrived && (
									<View className="size-[42px] items-center justify-center rounded-full bg-ride-accent">
										<Check size={24} colorClassName="accent-surface-primary" />
									</View>
								)
							)}
						</View>
						<View className="gap-[5px] rounded-lg border border-separator p-[14px]">
							<Text size="caption1" className="text-label-secondary">
								Ride details
							</Text>
							<Text size="callout" emphasized>
								Meet at your pickup spot
							</Text>
							<Text size="footnote" className="text-label-secondary">
								{pickup.label}
							</Text>
						</View>
						{waiting ? (
							<View className="flex-row items-center gap-3">
								<RideVehicle kind={selected.kind} />
								<View className="gap-1">
									<Text size="headline" emphasized>
										{selected.name} · {selected.price}
									</Text>
									<Text size="footnote" className="text-label-secondary">
										Matching with a nearby driver
									</Text>
								</View>
							</View>
						) : (
							<>
								<View className="flex-row items-center gap-[10px]">
									<DriverPortrait />
									<RideVehicle kind={selected.kind} />
									<View className="flex-1 items-end gap-[5px]">
										<Text size="headline" emphasized>
											{driver.plate}
										</Text>
										<Text
											size="caption1"
											className="text-right text-label-secondary"
										>
											{selected.vehicle}
										</Text>
									</View>
								</View>
								<View className="flex-row items-center gap-[5px]">
									<Text size="callout" emphasized>
										{driver.name}
									</Text>
									<Star size={12} fillClassName="accent-label-primary" />
									<Text size="footnote" className="text-label-secondary">
										{driver.rating}
									</Text>
								</View>
								<View className="border-t border-separator" />
								<View className="flex-row items-center gap-2">
									<ShieldCheck
										size={17}
										colorClassName="accent-label-secondary"
									/>
									<Text size="caption1" className="text-label-secondary">
										Check the number plate before you get in
									</Text>
								</View>
							</>
						)}
						{arrived ? (
							<PrimaryButton onPress={demo.reset}>
								Try another ride
							</PrimaryButton>
						) : (
							<Button aria-label="Cancel simulated ride" onPress={demo.reset}>
								<Text size="footnote" className="text-label-secondary">
									Cancel ride
								</Text>
							</Button>
						)}
					</>
				)}
			</ScrollView>
			{selecting && (
				<View className="shrink-0 gap-[10px] border-t border-separator bg-ride-surface px-5 pb-4 pt-[10px]">
					<View className="min-h-11 flex-row items-center gap-[10px]">
						<View className="size-[38px] items-center justify-center rounded-lg bg-ride-selected">
							<User size={20} />
						</View>
						<View className="flex-1 gap-0.5">
							<Text size="callout" emphasized>
								Personal
							</Text>
							<Text size="caption1" className="text-label-secondary">
								Cash
							</Text>
						</View>
						<Button
							className="gap-2 px-1.5"
							aria-label="Adjust pickup location"
							onPress={() => demo.setAdjusting(true)}
						>
							<MapPin size={18} />
							<Text size="footnote">Pickup</Text>
							<ChevronRight size={17} />
						</Button>
					</View>
					<PrimaryButton onPress={demo.requestRide}>
						{`Choose ${selected.name}`}
					</PrimaryButton>
				</View>
			)}
		</View>
	);
}
