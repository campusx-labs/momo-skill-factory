import { useAppFonts } from "@/hooks/use-app-fonts";

export type TypographyProps = {
	size?: TypographySize;
	emphasized?: boolean;
	fontFamily?: never;
};

const typographyClasses = {
	true: "text-body",
	caption2: "text-caption-2",
	caption1: "text-caption-1",
	footnote: "text-footnote",
	subheadline: "text-subheadline",
	callout: "text-callout",
	body: "text-body",
	headline: "text-headline",
	title3: "text-title-3",
	title2: "text-title-2",
	title1: "text-title-1",
	largeTitle: "text-large-title",
} as const;

type TypographySize = keyof typeof typographyClasses;

function fallbackWeight(size: TypographySize, emphasized: boolean) {
	if (
		emphasized &&
		(size === "title1" || size === "title2" || size === "largeTitle")
	) {
		return "native:font-bold";
	}
	return emphasized || size === "headline"
		? "native:font-semibold"
		: "native:font-normal";
}

/** The fallback changes the font family while retaining the role's metrics and weight. */
export function useTypography(size: TypographySize, emphasized: boolean) {
	const fontsReady = useAppFonts();
	return [
		typographyClasses[size],
		emphasized ? "emphasized" : "",
		fontsReady ? "" : "system-typography",
		fontsReady ? "" : fallbackWeight(size, emphasized),
	].join(" ");
}
