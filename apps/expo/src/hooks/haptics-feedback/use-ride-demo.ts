import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, Platform } from "react-native";
import {
	approachDuration,
	matchingDuration,
	pickupPoints,
	type RideId,
	type RidePhase,
} from "@/constants/haptics-feedback/ride-data";
import {
	playRideHaptic,
	type RideCue,
} from "@/lib/haptics-feedback/ride-haptics";

/** One owner for simulated completion, cue cadence, replay, and cancellation. */
export function useRideDemo() {
	const [phase, setPhase] = useState<RidePhase>("choose");
	const phaseRef = useRef<RidePhase>("choose");
	const [rideId, setRideId] = useState<RideId>("auto");
	const rideRef = useRef<RideId>("auto");
	const [pickupIndex, setPickupIndex] = useState(0);
	const [adjusting, setAdjusting] = useState(false);
	const [minutesAway, setMinutesAway] = useState(2);
	const [enabled, setEnabled] = useState(true);
	const enabledRef = useRef(true);
	const run = useRef(0);
	const [runId, setRunId] = useState(0);
	const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

	const clear = useCallback(() => {
		run.current += 1;
		for (const timer of timers.current) clearTimeout(timer);
		timers.current = [];
	}, []);
	const transition = useCallback((next: RidePhase) => {
		phaseRef.current = next;
		setPhase(next);
	}, []);
	const playCue = useCallback((type: RideCue) => {
		if (enabledRef.current) void playRideHaptic(type);
	}, []);
	const reset = useCallback(() => {
		clear();
		setRunId(run.current);
		transition("choose");
		setAdjusting(false);
		setMinutesAway(2);
	}, [clear, transition]);

	// Keep the focus cleanup stable so re-renders do not cancel the ride.
	useFocusEffect(useCallback(() => reset, [reset]));
	useEffect(() => {
		const subscription = AppState.addEventListener("change", (state) => {
			if (state !== "active") reset();
		});
		function onVisibility() {
			if (document.hidden) reset();
		}
		if (Platform.OS === "web")
			document.addEventListener("visibilitychange", onVisibility);
		return () => {
			subscription.remove();
			if (Platform.OS === "web")
				document.removeEventListener("visibilitychange", onVisibility);
			clear();
		};
	}, [clear, reset]);

	function begin() {
		if (phaseRef.current !== "choose") return;
		clear();
		const generation = run.current;
		setRunId(generation);
		setAdjusting(false);
		setMinutesAway(2);
		transition("matching");
		timers.current.push(
			setTimeout(() => {
				if (run.current !== generation) return;
				transition("approaching");
				playCue("assigned");
			}, matchingDuration),
		);
		for (const [delay, minutes] of [
			[4000, 1],
			[8000, 0],
		]) {
			timers.current.push(
				setTimeout(() => {
					if (run.current === generation) setMinutesAway(minutes);
				}, matchingDuration + delay),
			);
		}
		timers.current.push(
			setTimeout(() => {
				if (run.current !== generation) return;
				transition("arrived");
				playCue("arrival");
			}, matchingDuration + approachDuration),
		);
	}

	return {
		phase,
		minutesAway,
		rideId,
		pickupIndex,
		adjusting,
		enabled,
		runId,
		setEnabled(value: boolean) {
			enabledRef.current = value;
			setEnabled(value);
		},
		selectRide(id: RideId) {
			if (phaseRef.current !== "choose" || id === rideRef.current) return;
			rideRef.current = id;
			setRideId(id);
			playCue("selection");
		},
		setAdjusting(value: boolean) {
			if (phaseRef.current === "choose") setAdjusting(value);
		},
		commitPickup(index: number) {
			if (phaseRef.current !== "choose" || !pickupPoints[index]) return;
			setPickupIndex(index);
			playCue("snap");
		},
		requestRide() {
			begin();
		},
		reset,
	};
}

export type RideDemo = ReturnType<typeof useRideDemo>;
