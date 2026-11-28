import { useCSSVariable } from "uniwind";

const navigationColorTokens = [
	"--color-surface-primary",
	"--color-surface-grouped-primary",
	"--color-surface-sidebar",
	"--color-label-primary",
	"--color-label-secondary",
	"--color-separator",
	"--color-scrim",
	"--color-accent-primary",
	"--color-accent-surface",
];

export function useNavigationColors() {
	const [
		surfacePrimary,
		surfaceGrouped,
		surfaceSidebar,
		labelPrimary,
		labelSecondary,
		separator,
		scrim,
		accent,
		accentSurface,
	] = useCSSVariable(navigationColorTokens).map((color) =>
		typeof color === "string" && color ? color : undefined,
	);

	return {
		surfacePrimary,
		surfaceGrouped,
		surfaceSidebar,
		labelPrimary,
		labelSecondary,
		separator,
		scrim,
		accent,
		accentSurface,
	};
}
