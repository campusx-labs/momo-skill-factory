import type { UseQueryResult } from "@tanstack/react-query";
import type { ReactNode } from "react";
import type { SectionOptions } from "@/hooks/skeleton-screens/use-video-section";
import type { Scene } from "../renderers/scene.types";

export type SectionProps = {
	options: SectionOptions;
	scene: Scene;
	skeletons: boolean;
};

type Props = {
	query: UseQueryResult<unknown>;
	scene: Scene;
	skeletons: boolean;
	online: boolean;
	label: string;
	empty?: boolean;
	children: ReactNode;
};

/** Section feedback stays local and a failed refresh preserves the previous result. */
export function SectionState({
	query,
	scene: { Box, Label, Action, Group, Spinner },
	skeletons,
	online,
	label,
	empty,
	children,
}: Props) {
	const name = label.toLowerCase();
	const offline = !online || query.fetchStatus === "paused";
	const initial = query.data === undefined;
	const pending = initial && query.isPending && !offline;
	const status = offline
		? initial
			? `You're offline. ${label} will load when connected.`
			: `You're offline. ${label} will refresh when connected.`
		: pending
			? `Loading ${name}…`
			: query.isFetching
				? `Updating ${name}…`
				: query.isError
					? initial
						? `Couldn't load ${name}.`
						: `Couldn't refresh ${name}. Previous result is still available.`
					: "";

	if (pending && !skeletons) {
		return (
			<Box
				style={{
					alignItems: "center",
					justifyContent: "center",
					padding: 24,
					gap: 8,
				}}
			>
				<Spinner />
				<Label size="footnote" secondary status>
					{status}
				</Label>
			</Box>
		);
	}

	return (
		<Box style={{ gap: 8 }}>
			<Box style={{ minHeight: 18 }}>
				<Label size="footnote" secondary status>
					{status}
				</Label>
			</Box>
			{query.isError && !query.isFetching && (
				<Action
					label={`Retry ${label}`}
					disabled={offline}
					onPress={() => void query.refetch()}
				>
					<Label emphasized>Try again</Label>
				</Action>
			)}
			{pending ? (
				<Group>{children}</Group>
			) : (
				!initial &&
				(empty ? <Label secondary>No {name} to show.</Label> : children)
			)}
		</Box>
	);
}
