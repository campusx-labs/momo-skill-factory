import type {
	InstagramInstance,
	Post,
} from "@momo/contracts/optimistic-updates";

/** Central sample content, kept private so instance writes cannot mutate the seed. */
const demoData: Omit<InstagramInstance, "id"> = {
	artworks: [
		{ id: "notes", title: "The Daily Practice" },
		{ id: "trek", title: "Monsoon Valley" },
		{ id: "valley", title: "Incredible India" },
		{ id: "concert", title: "Pop on Repeat" },
		{ id: "night", title: "Movie Night" },
		{ id: "coast", title: "Monsoon Greens" },
		{ id: "bloom", title: "Heritage in Warm Light" },
		{ id: "mountain", title: "Misty Ridges" },
		{ id: "lake", title: "River Through the Hills" },
	],
	posts: [
		{
			id: "daily-practice",
			author: "the.daily.practice",
			location: "A reminder for today",
			caption:
				"why are we always waiting for something to go wrong before taking any action",
			postedAgo: "2 days ago",
			artworkId: "notes",
			slideLabels: [
				"why are we always waiting for something to go wrong before taking any action",
				"Make the next step small enough to start, and clear enough to finish.",
				"Leave some room in your day for the life you are working so hard to build.",
			],
			likes: 4261,
			liked: false,
			revision: 0,
		},
		{
			id: "weekend-trail",
			author: "out.with.ella",
			location: "Monsoon mornings",
			caption:
				"A little less noise, a little more green. Saving this view for the next slow morning.",
			postedAgo: "2 days ago",
			artworkId: "trek",
			likes: 1873,
			liked: false,
			revision: 0,
		},
		{
			id: "valley-of-flowers",
			author: "heritage.in.frames",
			location: "Incredible India",
			caption:
				"Incredible India. Stepwells, palace pavilions, and stories in every stone.",
			postedAgo: "2 days ago",
			artworkId: "valley",
			likes: 1248,
			liked: false,
			revision: 0,
		},
		{
			id: "live-music",
			author: "pop.on.repeat",
			location: "Pop on repeat",
			caption:
				"One track turns into a whole playlist. A record, a pair of headphones, and pop on repeat.",
			postedAgo: "2 days ago",
			artworkId: "concert",
			likes: 1842,
			liked: false,
			revision: 0,
		},
		{
			id: "city-lights",
			author: "the.weekend.edit",
			location: "Movie night at home",
			caption:
				"Popcorn ready, lights low, one more episode. The perfect night in.",
			postedAgo: "2 days ago",
			artworkId: "night",
			likes: 947,
			liked: false,
			revision: 0,
		},
		{
			id: "alpine-air",
			author: "the.daily.practice",
			location: "A reminder worth repeating",
			caption:
				"why are we always waiting for something to go wrong before taking any action",
			postedAgo: "2 days ago",
			artworkId: "notes",
			slideLabels: [
				"why are we always waiting for something to go wrong before taking any action",
				"Make the next step small enough to start, and clear enough to finish.",
				"Leave some room in your day for the life you are working so hard to build.",
			],
			likes: 863,
			liked: false,
			revision: 0,
		},
		{
			id: "lake-days",
			author: "slow.sundays",
			location: "Where the river bends",
			caption:
				"A little less hurry, a little more green. Following the river for a while.",
			postedAgo: "2 days ago",
			artworkId: "lake",
			likes: 2156,
			liked: false,
			revision: 0,
		},
		{
			id: "in-bloom",
			author: "heritage.in.frames",
			location: "Heritage in warm light",
			caption: "Geometry, warm stone, and an afternoon worth slowing down for.",
			postedAgo: "2 days ago",
			artworkId: "bloom",
			likes: 532,
			liked: false,
			revision: 0,
		},
	],
};

/** Returns a detached baseline like state, or undefined when the post does not exist. */
export function getInitialPostState(
	id: string,
): Pick<Post, "liked" | "revision"> | undefined {
	const post = demoData.posts.find((item) => item.id === id);
	return post ? { liked: post.liked, revision: post.revision } : undefined;
}

/**
 * Builds a detached API snapshot from shared content and the supplied like changes.
 * Neither the seed nor the instance retains the returned content objects.
 */
export function getInstagramInstance(
	id: string,
	changes: ReadonlyMap<string, Pick<Post, "liked" | "revision">>,
): InstagramInstance {
	return {
		id,
		artworks: structuredClone(demoData.artworks),
		posts: demoData.posts.map((post) => {
			const state = changes.get(post.id);
			return {
				...structuredClone(post),
				...state,
				likes:
					post.likes + Number(state?.liked ?? post.liked) - Number(post.liked),
			};
		}),
	};
}
