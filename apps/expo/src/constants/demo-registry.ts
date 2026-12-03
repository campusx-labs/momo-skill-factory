import { Instagram, Youtube } from "@/components/common/demo-brand-logos";

export const demos = [
	{
		slug: "optimistic-updates",
		routeName: "optimistic-updates/index",
		title: "Optimistic Updates",
		skill: "optimistic-updates",
		number: "01",
		icon: Instagram,
	},
	{
		slug: "skeleton-screens",
		routeName: "skeleton-screens/index",
		title: "Skeleton Screens",
		skill: "skeleton-screens",
		number: "02",
		icon: Youtube,
	},
] as const;
