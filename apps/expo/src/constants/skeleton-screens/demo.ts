import type {
	ImageScenario,
	VideoCategory,
	VideoLatency,
	VideoOutcome,
} from "@momo/contracts/skeleton-screens";

export type FeedMode = "before" | "after";
export type FeedSetup = "uniwind" | "native" | "css";
export type SectionTarget =
	| "all"
	| "channels"
	| "shorts"
	| "profile"
	| "details"
	| "comments";

export type LoadingSettings = {
	mode: FeedMode;
	setup: FeedSetup;
	latency: VideoLatency;
	images: ImageScenario;
	outcome: VideoOutcome;
	sectionTarget: SectionTarget;
	sectionLatency: VideoLatency;
	sectionOutcome: VideoOutcome;
};

export const defaultLoadingSettings: LoadingSettings = {
	mode: "after",
	setup: "uniwind",
	latency: 1200,
	images: "mixed",
	outcome: "success",
	sectionTarget: "all",
	sectionLatency: 3000,
	sectionOutcome: "success",
};

export const categories = [
	"All",
	"Gaming",
	"Tech",
	"Learning",
	"Entertainment",
	"Music",
	"Nature",
	"Travel",
] as const satisfies readonly VideoCategory[];

export const feedModes = [
	{ value: "before", label: "Before" },
	{ value: "after", label: "After" },
] as const;

export const setups = [
	{
		value: "uniwind",
		label: "Uniwind",
		description: "Shared Uniwind components and design tokens.",
	},
	{
		value: "css",
		label: "React + CSS",
		description: "HTML and CSS placeholders with a plain React feed.",
	},
	{
		value: "native",
		label: "React Native",
		description: "Built-in native components. No skeleton library.",
	},
] as const;

export const speeds = [
	{ value: 0, label: "Fast" },
	{ value: 1200, label: "Typical" },
	{ value: 3000, label: "Slow" },
] as const;

export const imageScenarios = [
	{ value: "fast", label: "Fast" },
	{ value: "slow", label: "Slow" },
	{ value: "mixed", label: "Mixed speeds" },
	{ value: "failure", label: "Some fail" },
] as const;

export const outcomes = [
	{ value: "success", label: "Loaded" },
	{ value: "error", label: "Error" },
	{ value: "empty", label: "Empty" },
] as const;

export const sectionTargets = [
	{ value: "all", label: "All sections" },
	{ value: "channels", label: "Channels" },
	{ value: "shorts", label: "Shorts" },
	{ value: "profile", label: "Profile" },
	{ value: "details", label: "Details" },
	{ value: "comments", label: "Comments" },
] as const;
