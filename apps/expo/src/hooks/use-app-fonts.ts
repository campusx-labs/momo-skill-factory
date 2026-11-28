import { useFonts } from "expo-font";
import { createContext, useContext } from "react";

export const AppFontsContext = createContext(false);

const nativeFonts = {
	Inter: require("../../assets/fonts/Inter-Regular.otf"),
	InterRegular: require("../../assets/fonts/Inter-Regular.otf"),
	InterMedium: require("../../assets/fonts/Inter-Medium.otf"),
	InterSemiBold: require("../../assets/fonts/Inter-SemiBold.otf"),
	InterBold: require("../../assets/fonts/Inter-Bold.otf"),
	InterExtraBold: require("../../assets/fonts/Inter-ExtraBold.otf"),
	InterItalic: require("../../assets/fonts/Inter-Italic.otf"),
	InterMediumItalic: require("../../assets/fonts/Inter-MediumItalic.otf"),
	InterSemiBoldItalic: require("../../assets/fonts/Inter-SemiBoldItalic.otf"),
	InterBoldItalic: require("../../assets/fonts/Inter-BoldItalic.otf"),
	InterExtraBoldItalic: require("../../assets/fonts/Inter-ExtraBoldItalic.otf"),
};

/** Loads regular and italic native faces for weights 400–800 used by typography; failures retain system fallback. */
export function useLoadAppFonts() {
	const [loaded] = useFonts(nativeFonts);
	return loaded;
}

/** Reports readiness to shared text components; false selects the matching system-font tokens. */
export function useAppFonts() {
	return useContext(AppFontsContext);
}
