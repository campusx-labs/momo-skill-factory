export type RidePhase = "choose" | "matching" | "approaching" | "arrived";
export type MapPoint = { x: number; y: number };

export const rideOptions = [
	{
		id: "auto",
		name: "Auto",
		capacity: 3,
		eta: "2 min",
		price: "₹156.33",
		description: "Pay directly to driver, cash/UPI only",
		kind: "auto",
		vehicle: "Green & yellow Bajaj Auto",
	},
	{
		id: "auto-priority",
		name: "Auto Priority",
		capacity: 3,
		eta: "3 min",
		price: "₹164.70",
		description: "Priority matching, faster pickup",
		kind: "auto",
		vehicle: "Green & yellow Bajaj Auto",
	},
	{
		id: "go",
		name: "Uber Go AC",
		capacity: 4,
		eta: "2 min",
		price: "₹220.37",
		description: "Affordable compact AC rides",
		kind: "compact",
		vehicle: "White sedan",
	},
	{
		id: "xl",
		name: "UberXL",
		capacity: 6,
		eta: "6 min",
		price: "₹341.03",
		description: "Affordable rides for groups up to 6",
		kind: "xl",
		vehicle: "White 6-seat SUV",
	},
] as const;
export type RideId = (typeof rideOptions)[number]["id"];

// Fictional local map coordinates; no location or ride service is contacted.
export const rideDestination = "Third Wave Coffee";

/** Rotate the street plan once; artwork, routes, and gestures share these coordinates. */
export function mapPoint(u: number, v: number): MapPoint {
	const angle = (-32 * Math.PI) / 180;
	return {
		x: 600 + (u - 600) * Math.cos(angle) - (v - 600) * Math.sin(angle),
		y: 600 + (u - 600) * Math.sin(angle) + (v - 600) * Math.cos(angle),
	};
}
export const pickupPoints = [
	{
		...mapPoint(630, 620),
		label: "12th Main · East entrance",
		shortLabel: "East entrance",
	},
	{
		...mapPoint(480, 620),
		label: "12th Main · West entrance",
		shortLabel: "West entrance",
	},
];
export const destinationPoint = mapPoint(330, 470);
export function tripRoute(index: number): MapPoint[] {
	return [
		pickupPoints[index],
		mapPoint(index === 0 ? 630 : 480, 770),
		mapPoint(330, 770),
		destinationPoint,
	];
}
export const driver = {
	name: "Arjun",
	rating: "4.93",
	plate: "KA 03 MN 4821",
};
export const approachDuration = 10000;
export const matchingDuration = 1600;

export function routeToPickup(index: number): MapPoint[] {
	return [mapPoint(330, 320), mapPoint(330, 620), pickupPoints[index]];
}
