import { type FontFamilyDefinition, useFonts } from "expo-font";
import { createContext, useContext, useEffect, useState } from "react";

export const AppFontsContext = createContext(false);

const webFonts: FontFamilyDefinition[] = [
	{
		fontFamily: "Inter",
		fontDefinitions: [
			{ path: require("../../assets/fonts/Inter-Regular.otf"), weight: 400 },
			{ path: require("../../assets/fonts/Inter-Medium.otf"), weight: 500 },
			{ path: require("../../assets/fonts/Inter-SemiBold.otf"), weight: 600 },
			{ path: require("../../assets/fonts/Inter-Bold.otf"), weight: 700 },
			{ path: require("../../assets/fonts/Inter-ExtraBold.otf"), weight: 800 },
		],
	},
];

/** Keep the system fallback until Expo Font has loaded the vendored Inter faces. */
export function useLoadAppFonts() {
	const [registered] = useFonts(webFonts);
	const [loaded, setLoaded] = useState(false);

	useEffect(() => {
		if (!registered || !document.fonts) return;
		let active = true;
		Promise.all(
			webFonts[0].fontDefinitions.map(({ weight }) =>
				document.fonts.load(`${weight} 16px Inter`),
			),
		)
			.then((faces) => {
				if (active && faces.every((matches) => matches.length > 0)) {
					setLoaded(true);
				}
			})
			.catch(() => {
				// Keep the system face if a browser fails to load an Inter face.
			});
		return () => {
			active = false;
		};
	}, [registered]);

	return loaded;
}

export function useAppFonts() {
	return useContext(AppFontsContext);
}
