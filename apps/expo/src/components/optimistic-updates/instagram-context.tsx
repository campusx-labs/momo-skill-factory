import { createContext, type ReactNode, useContext, useState } from "react";
import {
	type DemoMode,
	useLikeChange,
} from "@/hooks/optimistic-updates/use-instagram";

export type LikeOptions = {
	mode: DemoMode;
	latency: number;
	rejectNext: boolean;
	onConsumeRejection: () => void;
};
type PostInteractions = {
	bookmarked: boolean;
	reposted: boolean;
	comments: { id: string; text: string }[];
	draft: string;
};
type InteractionBucket = {
	instanceId: string;
	posts: Record<string, PostInteractions>;
};
const emptyInteractions: PostInteractions = {
	bookmarked: false,
	reposted: false,
	comments: [],
	draft: "",
};
const LikesContext = createContext<ReturnType<typeof useLikeChange> | null>(
	null,
);
const InteractionsContext = createContext<{
	posts: Record<string, PostInteractions>;
	update: (
		postId: string,
		change: (previous: PostInteractions) => PostInteractions,
	) => void;
} | null>(null);

/** Retains post interactions across views, with one bounded bucket per Before/After instance. */
export function InstagramProvider({
	mode,
	instanceId,
	children,
}: {
	mode: DemoMode;
	instanceId?: string;
	children: ReactNode;
}) {
	const change = useLikeChange(mode);
	const [buckets, setBuckets] = useState<
		Partial<Record<DemoMode, InteractionBucket>>
	>({});
	const bucket = buckets[mode];
	const posts = bucket && bucket.instanceId === instanceId ? bucket.posts : {};

	function update(
		postId: string,
		change: (previous: PostInteractions) => PostInteractions,
	) {
		if (!instanceId) return;
		setBuckets((previous) => {
			const current = previous[mode];
			const posts = current?.instanceId === instanceId ? current.posts : {};
			return {
				...previous,
				[mode]: {
					instanceId,
					posts: {
						...posts,
						[postId]: change(posts[postId] ?? emptyInteractions),
					},
				},
			};
		});
	}

	return (
		<LikesContext.Provider value={change}>
			<InteractionsContext.Provider value={{ posts, update }}>
				{children}
			</InteractionsContext.Provider>
		</LikesContext.Provider>
	);
}

/** Shares one mutation controller across the active feed and all its hearts. */
export function useInstagramActions() {
	const actions = useContext(LikesContext);
	if (!actions)
		throw new Error("Instagram components require InstagramProvider");
	return actions;
}

/** Selects local interactions by post ID within the current mode and instance. */
export function usePostInteractions(postId: string) {
	const interactions = useContext(InteractionsContext);
	if (!interactions) throw new Error("PostCard requires InstagramProvider");
	return {
		state: interactions.posts[postId] ?? emptyInteractions,
		update: (change: (previous: PostInteractions) => PostInteractions) =>
			interactions.update(postId, change),
	};
}
