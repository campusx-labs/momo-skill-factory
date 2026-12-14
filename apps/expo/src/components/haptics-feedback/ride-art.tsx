import Svg, { Circle, Ellipse, Path, Rect } from "react-native-svg";
import { Image } from "@/components/ui/image";
import { rideVehicleAssets } from "@/constants/haptics-feedback/artwork";

/** Original generated product cutouts, bundled locally with genuine alpha. */
export function RideVehicle({
	kind = "compact",
}: {
	kind?: keyof typeof rideVehicleAssets;
}) {
	return (
		<Image
			source={rideVehicleAssets[kind]}
			contentFit="contain"
			className="h-[62px] w-[76px]"
			accessible={false}
		/>
	);
}

export function MapCar({
	muted = false,
	auto = false,
}: {
	muted?: boolean;
	auto?: boolean;
}) {
	return (
		<Svg width={30} height={52} viewBox="0 0 38 68" aria-hidden>
			<Rect
				x={3}
				y={4}
				width={32}
				height={61}
				rx={11}
				fill="#000"
				opacity={0.3}
			/>
			<Rect
				x={5}
				y={1}
				width={28}
				height={62}
				rx={10}
				fill={auto ? "#E8C83A" : muted ? "#787F85" : "#F3F4F4"}
				stroke="#313940"
				strokeWidth={1.5}
			/>
			<Path d="M9 18Q19 13 29 18L27 28H11Z" fill="#29333D" />
			<Path d="M11 46h16l2 9Q19 59 9 55Z" fill="#37414B" />
			<Rect
				x={11}
				y={29}
				width={16}
				height={16}
				rx={3}
				fill={auto ? "#238E65" : muted ? "#8F979D" : "#DFE4E7"}
			/>
			<Path d="M7 7h6M25 7h6" stroke="#FFFBE3" strokeWidth={3} />
			<Path d="M7 59h5M26 59h5" stroke="#A64B43" strokeWidth={2} />
		</Svg>
	);
}

export function DriverPortrait() {
	return (
		<Svg width={54} height={54} viewBox="0 0 64 64" aria-hidden>
			<Circle cx={32} cy={32} r={32} fill="#D5D9D6" />
			<Path d="M9 64c0-18 9-24 23-24s23 6 23 24" fill="#273E38" />
			<Path d="M26 37h12v12l-6 5-6-5" fill="#A96E4A" />
			<Ellipse cx={32} cy={27} rx={13} ry={17} fill="#BE875F" />
			<Path
				d="M19 28V18C19 4 45 4 45 20v9l-5-10c-7 3-13 1-17-1Z"
				fill="#242321"
			/>
			<Path d="M24 34q8 8 16 0l-2 7q-6 5-12 0Z" fill="#393029" />
			<Circle cx={27} cy={27} r={1.2} fill="#292522" />
			<Circle cx={37} cy={27} r={1.2} fill="#292522" />
			<Path d="m28 35 4 1 4-1" stroke="#F0C8A9" strokeWidth={1.5} fill="none" />
		</Svg>
	);
}
