import { useMemo } from "react";
import Svg, {
	Circle,
	G,
	Path,
	Polyline,
	Rect,
	Text as SvgText,
} from "react-native-svg";
import { useCSSVariable } from "uniwind";
import {
	destinationPoint,
	type MapPoint,
	mapPoint,
} from "@/constants/haptics-feedback/ride-data";

export type MapViewport = {
	x: number;
	y: number;
	width: number;
	height: number;
};
const streets = Array.from({ length: 15 }, (_, i) => -420 + i * 150);
// Individual footprints and courtyards, rather than a stretched checkerboard.
const buildings = streets.flatMap((u, column) =>
	streets.flatMap((v, row) => {
		if ((u === 780 && v === 470) || (u === 180 && v === 770)) return [];
		return Array.from({ length: 9 }, (_, i) => ({
			x: u + 14 + (i % 3) * 41 + ((row + i) % 3) * 2,
			y: v + 15 + Math.floor(i / 3) * 40,
			width: 26 + ((column + i + 15) % 3) * 4,
			height: 24 + ((row + i + 15) % 3) * 4,
		}));
	}),
);
const places = [
	{ ...mapPoint(765, 540), text: "Indiranagar Park", icon: "park" },
	{ ...mapPoint(230, 685), text: "Café Nine", icon: "cafe" },
	{ ...mapPoint(800, 830), text: "Community Hall", icon: "place" },
	{ ...mapPoint(430, 870), text: "Metro Station", icon: "metro" },
	{ ...mapPoint(820, 220), text: "INDIRANAGAR", icon: "district" },
];

/** Original offline cartography. All geometry shares the interaction's world space. */
export function RideMapArtwork({
	viewport,
	scale,
	route,
	adjusting,
	pickups,
	showLabels,
}: {
	viewport: MapViewport;
	scale: number;
	route: MapPoint[];
	adjusting: boolean;
	pickups: MapPoint[];
	showLabels: boolean;
}) {
	const [
		map,
		park,
		block,
		mapDetail,
		roadEdge,
		road,
		mapLabel,
		routeColor,
		location,
	] = useCSSVariable([
		"--color-ride-map",
		"--color-ride-park",
		"--color-ride-block",
		"--color-ride-map-detail",
		"--color-ride-road-edge",
		"--color-ride-road",
		"--color-ride-map-label",
		"--color-ride-route",
		"--color-ride-location",
	]).map((color) => (typeof color === "string" ? color : undefined));
	const visibleBuildings = useMemo(
		() =>
			buildings.filter((building) => {
				const point = mapPoint(
					building.x + building.width / 2,
					building.y + building.height / 2,
				);
				return (
					point.x >= viewport.x - 60 &&
					point.x <= viewport.x + viewport.width + 60 &&
					point.y >= viewport.y - 60 &&
					point.y <= viewport.y + viewport.height + 60
				);
			}),
		[viewport.x, viewport.y, viewport.width, viewport.height],
	);
	const line = route.map((point) => `${point.x},${point.y}`).join(" ");
	return (
		<Svg
			width="100%"
			height="100%"
			viewBox={`${viewport.x} ${viewport.y} ${viewport.width} ${viewport.height}`}
			preserveAspectRatio="xMidYMid meet"
			aria-hidden
		>
			<Rect x={-1500} y={-1500} width={4200} height={4200} fill={map} />
			<G transform="rotate(-32 600 600)">
				<Rect x={792} y={482} width={126} height={126} fill={park} />
				<Rect x={192} y={782} width={126} height={126} fill={park} />
				<Path
					d="M803 495 890 590M805 586l94-83M205 795v94h98"
					stroke="#F4F8EB"
					strokeWidth={3}
					fill="none"
				/>
				{visibleBuildings.map((building) => (
					<Rect
						key={`${building.x}:${building.y}`}
						{...building}
						fill={block}
						stroke={mapDetail}
						strokeWidth={0.8}
					/>
				))}
				{streets.map((n) => (
					<G key={n}>
						<Path
							d={`M${n} -1100V2300M-1100 ${n}H2300`}
							fill="none"
							stroke={roadEdge}
							strokeWidth={11}
						/>
						<Path
							d={`M${n} -1100V2300M-1100 ${n}H2300`}
							fill="none"
							stroke={road}
							strokeWidth={7}
						/>
					</G>
				))}
				<Path
					d="M-400 320H1800M630 -600V2000"
					stroke={roadEdge}
					strokeWidth={23}
					fill="none"
				/>
				<Path
					d="M-400 320H1800M630 -600V2000"
					stroke={road}
					strokeWidth={17}
					fill="none"
				/>
				<Path
					d="M-350 1060Q140 1060 400 1010T1600 1040"
					stroke={roadEdge}
					strokeWidth={27}
					fill="none"
				/>
				<Path
					d="M-350 1060Q140 1060 400 1010T1600 1040"
					stroke={road}
					strokeWidth={20}
					fill="none"
				/>
			</G>
			{showLabels &&
				places.map((place) => (
					<G
						key={place.text}
						transform={`translate(${place.x} ${place.y}) scale(${1 / scale})`}
					>
						{place.icon !== "district" && (
							<>
								<Circle
									cx={0}
									cy={-14}
									r={8}
									fill={place.icon === "park" ? "#6E975A" : "#899C9F"}
									stroke="white"
									strokeWidth={1.5}
								/>
								<SvgText
									x={0}
									y={-11}
									textAnchor="middle"
									fontSize={9}
									fill="white"
									fontFamily="sans-serif"
									fontWeight="700"
								>
									{place.icon === "park"
										? "♧"
										: place.icon === "metro"
											? "M"
											: place.icon === "cafe"
												? "•"
												: "⌂"}
								</SvgText>
							</>
						)}
						<SvgText
							x={0}
							y={6}
							textAnchor="middle"
							fontFamily="sans-serif"
							fontSize={place.icon === "district" ? 11 : 12}
							letterSpacing={place.icon === "district" ? 1.8 : 0}
							stroke="white"
							strokeWidth={3}
							strokeLinejoin="round"
							fill="white"
						>
							{place.text}
						</SvgText>
						<SvgText
							x={0}
							y={6}
							textAnchor="middle"
							fontFamily="sans-serif"
							fontSize={place.icon === "district" ? 11 : 12}
							letterSpacing={place.icon === "district" ? 1.8 : 0}
							fill={mapLabel}
						>
							{place.text}
						</SvgText>
					</G>
				))}
			{showLabels &&
				[
					{ u: 770, v: 620, text: "12th Main Rd" },
					{ u: 490, v: 320, text: "100 Feet Road" },
					{ u: 345, v: 925, text: "CMH Road" },
				].map((street) => {
					const p = mapPoint(street.u, street.v);
					return (
						<SvgText
							key={street.text}
							x={p.x}
							y={p.y - 5 / scale}
							transform={`rotate(-32 ${p.x} ${p.y})`}
							fontSize={10 / scale}
							textAnchor="middle"
							fontFamily="sans-serif"
							fill={mapLabel}
						>
							{street.text}
						</SvgText>
					);
				})}
			{!adjusting && (
				<>
					<Polyline
						points={line}
						stroke="white"
						strokeWidth={7 / scale}
						fill="none"
						strokeLinejoin="round"
						strokeLinecap="round"
					/>
					<Polyline
						points={line}
						stroke={routeColor}
						strokeWidth={3.5 / scale}
						fill="none"
						strokeLinejoin="round"
						strokeLinecap="round"
					/>
				</>
			)}
			{!adjusting && (
				<Rect
					x={destinationPoint.x - 4 / scale}
					y={destinationPoint.y - 4 / scale}
					width={8 / scale}
					height={8 / scale}
					fill={routeColor}
					stroke="white"
					strokeWidth={1.5 / scale}
				/>
			)}
			{adjusting &&
				pickups.map((point) => (
					<G key={point.x}>
						<Circle
							cx={point.x}
							cy={point.y}
							r={18 / scale}
							fill={location}
							opacity={0.15}
						/>
						<Circle
							cx={point.x}
							cy={point.y}
							r={7 / scale}
							fill="white"
							stroke={location}
							strokeWidth={2 / scale}
						/>
					</G>
				))}
		</Svg>
	);
}
