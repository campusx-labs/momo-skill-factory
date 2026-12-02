import { Asset } from "expo-asset";
import { useEffect, useState } from "react";
import { ActivityIndicator, Platform } from "react-native";
import { useResolveClassNames } from "uniwind";
import { isInstagramError } from "@/api/optimistic-updates/instagram-api";
import {
	ArrowLeft,
	Check,
	CircleAlert,
	Grid3x3,
	Heart,
	RefreshCw,
	WifiOff,
} from "@/components/ui/icons";
import { Image } from "@/components/ui/image";
import { Button, ScrollView, View } from "@/components/ui/tailwind-controls";
import { Text } from "@/components/ui/text";
import { instagramAssets } from "@/constants/optimistic-updates/instagram-assets";
import {
	type DemoMode,
	useInstagram,
	useInstanceRecovery,
} from "@/hooks/optimistic-updates/use-instagram";
import { type LikeOptions, useInstagramActions } from "./instagram-context";
import { Avatar, IconButton, PostCard } from "./instagram-post";

export type InstagramView =
	| { kind: "feed" }
	| { kind: "liked" }
	| { kind: "post"; postId: string; from: "feed" | "liked" };

function FeedLoadingIndicator() {
	const colorClassName = "accent-label-primary";
	const { accentColor } = useResolveClassNames(colorClassName);
	// Web can mount the initial spinner while Metro is still attaching the stylesheet.
	const accentReady = Platform.OS !== "web" || accentColor !== undefined;
	return (
		<ActivityIndicator
			key={accentReady ? colorClassName : undefined}
			size="small"
			className="web:text-label-primary"
			color={accentReady ? undefined : "currentColor"}
			colorClassName={accentReady ? colorClassName : undefined}
		/>
	);
}

function LikedPostsView({
	mode,
	onOpenPost,
	onBack,
}: {
	mode: DemoMode;
	onOpenPost: (id: string) => void;
	onBack: () => void;
}) {
	const [gridWidth, setGridWidth] = useState(0);
	const instance = useInstagram(mode);
	const liked = instance.data?.posts.filter((post) => post.liked) ?? [];
	const tileSize = Math.floor(gridWidth / 3);
	const imageSize = Math.max(0, tileSize - 2);
	const isWeb = Platform.OS === "web";
	return (
		<View className="flex flex-col w-full gap-[24px]" testID="liked-posts-view">
			<View className="flex flex-row items-center gap-[8px]">
				<IconButton label="Back to feed" onPress={onBack}>
					<ArrowLeft size={24} colorClassName="accent-label-primary" />
				</IconButton>
				<View className="flex flex-col flex-1 gap-[4px]">
					<Text className="text-label-primary" size="title3" emphasized>
						Liked posts
					</Text>
					<Text
						className="text-label-secondary"
						size="footnote"
						testID="liked-posts-count"
					>
						{liked.length} posts
					</Text>
				</View>
				<Grid3x3 size={20} colorClassName="accent-label-secondary" />
			</View>
			{liked.length ? (
				<View
					className="flex flex-row w-full flex-wrap"
					onLayout={(event) => setGridWidth(event.nativeEvent.layout.width)}
				>
					{liked.map((post) => (
						<Button
							className="relative min-h-[0px] rounded-[0px] p-[1px] overflow-hidden web:w-1/3"
							key={post.id}
							aria-label={`Open liked post ${post.id}`}
							onPress={() => onOpenPost(post.id)}
							testID={`liked-${post.id}`}
							// A third-width square reserves the tile until the grid is measured.
							style={
								tileSize > 0
									? { width: tileSize, height: tileSize }
									: { width: isWeb ? undefined : "33.333333%", aspectRatio: 1 }
							}
						>
							{isWeb ? (
								// Expo Image inserts its web image in an effect. This thumbnail mounts with the tile.
								<img
									className="absolute inset-0 size-full aspect-square object-cover"
									src={
										Asset.fromModule(instagramAssets[post.artworkId].source).uri
									}
									alt={post.location}
									loading="lazy"
								/>
							) : (
								<Image
									source={instagramAssets[post.artworkId].source}
									contentFit="cover"
									accessibilityLabel={post.location}
									style={
										imageSize > 0
											? { width: imageSize, height: imageSize }
											: { width: "100%", height: "100%" }
									}
								/>
							)}
						</Button>
					))}
				</View>
			) : (
				<View className="flex flex-col min-h-[240px] items-center justify-center gap-[12px]">
					<Heart
						size={40}
						colorClassName="accent-label-primary"
						strokeWidth={1.3}
					/>
					<Text className="text-label-primary" size="headline" emphasized>
						Nothing liked yet
					</Text>
					<Button onPress={onBack}>
						<Text className="text-post-accent" size="body" emphasized>
							Back to feed
						</Text>
					</Button>
				</View>
			)}
		</View>
	);
}

function PostDetail({
	postId,
	options,
	onBack,
}: {
	postId: string;
	options: LikeOptions;
	onBack: () => void;
}) {
	const instance = useInstagram(options.mode);
	const post = instance.data?.posts.find((item) => item.id === postId);
	if (!post) return null;
	return (
		<View className="flex flex-col w-full gap-[16px]" testID="post-detail">
			<View className="flex flex-row items-center gap-[8px]">
				<IconButton label="Back" onPress={onBack}>
					<ArrowLeft size={24} colorClassName="accent-label-primary" />
				</IconButton>
				<Text className="text-label-primary" size="headline" emphasized>
					Post
				</Text>
			</View>
			<PostCard key={post.id} post={post} options={options} />
		</View>
	);
}

/** Presents feed/detail views and explicit recovery for rejected, uncertain, or expired writes. */
export function InstagramFeed(
	options: LikeOptions & {
		view: InstagramView;
		onViewChange: (view: InstagramView) => void;
	},
) {
	const [author, setAuthor] = useState<string | null>(null);
	const instance = useInstagram(options.mode);
	const change = useInstagramActions();
	const recovery = useInstanceRecovery(options.mode);
	const isWeb = Platform.OS === "web";
	const { view, onViewChange: setView } = options;
	const expired =
		change.expired ||
		isInstagramError(instance.error, "instance_expired") ||
		isInstagramError(recovery.error, "instance_expired") ||
		(recovery.variables === "restart" && !recovery.isSuccess);
	const creators =
		instance.data?.posts.filter(
			(post, index, posts) =>
				posts.findIndex((item) => item.author === post.author) === index,
		) ?? [];
	const notice = getFeedNotice(options.mode, instance, change, recovery);
	const successId = notice?.kind === "success" ? notice.operationId : undefined;
	const [dismissedSuccess, setDismissedSuccess] = useState(successId);
	const [fadingSuccess, setFadingSuccess] = useState<string>();
	const visibleNotice =
		successId && successId === dismissedSuccess ? undefined : notice;
	const fading = Boolean(successId && successId === fadingSuccess);

	useEffect(() => {
		if (!successId || successId === dismissedSuccess) return;
		const fade = setTimeout(() => setFadingSuccess(successId), 1500);
		const dismiss = setTimeout(() => setDismissedSuccess(successId), 1700);
		return () => {
			clearTimeout(fade);
			clearTimeout(dismiss);
		};
	}, [successId, dismissedSuccess]);

	if (expired)
		return (
			<View className="flex flex-col flex-1 items-center justify-center p-[24px] gap-[16px]">
				<Text
					className="text-label-primary"
					size="headline"
					emphasized
					role="alert"
				>
					This demo instance expired
				</Text>
				<Text className="text-label-secondary" size="body">
					Start a new demo to get a fresh feed. The previous instance's likes
					are no longer available.
				</Text>
				{recovery.isError &&
					!isInstagramError(recovery.error, "instance_expired") && (
						<Text className="text-status-error" size="footnote" role="alert">
							Couldn't start a new demo. {recovery.error.message}
						</Text>
					)}
				<Button
					icon={<RefreshCw size={18} colorClassName="accent-post-accent" />}
					disabled={recovery.isPending || change.isPending}
					onPress={() =>
						recovery.recover("restart", () => {
							setAuthor(null);
							setView({
								kind: "feed",
							});
						})
					}
				>
					<Text className="text-post-accent">
						{recovery.isPending ? "Starting new demo..." : "Start a new demo"}
					</Text>
				</Button>
			</View>
		);

	if (!instance.data && instance.fetchStatus === "fetching")
		return (
			<View className="flex flex-col flex-1 items-center justify-center gap-[16px]">
				<FeedLoadingIndicator />
				<Text className="text-label-secondary" size="body">
					Loading posts...
				</Text>
			</View>
		);

	if (!instance.data)
		return (
			<View className="flex flex-col flex-1 items-center justify-center p-[24px] gap-[16px]">
				<WifiOff size={28} colorClassName="accent-label-secondary" />
				<Text className="text-label-primary" size="headline" emphasized>
					Couldn't load posts
				</Text>
				<Text className="text-label-secondary" size="body">
					Check the connection and try again.
				</Text>
				<Button
					icon={<RefreshCw size={18} colorClassName="accent-post-accent" />}
					onPress={() => instance.refetch()}
				>
					<Text className="text-post-accent">Try again</Text>
				</Button>
			</View>
		);

	return (
		<View className="bg-surface-primary flex flex-col flex-1 min-h-0">
			<ScrollView
				className="web:scheme-dark web:lg:[scrollbar-gutter:stable_both-edges] web:max-lg:[scrollbar-width:none]"
				contentContainerStyle={{
					flexGrow: 1,
					paddingBottom: visibleNotice ? 72 : 0,
				}}
			>
				<View
					className={[
						"flex flex-row w-full items-start justify-center",
						isWeb ? "lg:px-8 lg:py-5" : "",
					].join(" ")}
				>
					<View
						className={[
							"flex flex-col flex-1 min-w-[0px] max-w-[468px]",
							isWeb ? "gap-0 lg:gap-4" : "gap-0",
						].join(" ")}
					>
						{view.kind === "feed" ? (
							<>
								<ScrollView
									className="web:lg:ml-[-5px]"
									horizontal
									showsHorizontalScrollIndicator={false}
								>
									<View className="flex-row gap-[8px] px-[12px] py-[12px] web:lg:px-[4px]">
										{creators.map((post) => (
											<Button
												className="min-h-[0px] h-auto p-0 w-[76px] flex-col gap-[8px] web:lg:w-[68px]"
												key={post.author}
												aria-label={`Posts by ${post.author}`}
												aria-pressed={author === post.author}
												onPress={() =>
													setAuthor(author === post.author ? null : post.author)
												}
											>
												<Avatar post={post} size={58} ring />
												<Text
													size="caption1"
													className={
														author === post.author
															? "max-w-full text-post-accent"
															: "max-w-full text-label-primary"
													}
													numberOfLines={1}
												>
													{post.author}
												</Text>
											</Button>
										))}
									</View>
								</ScrollView>
								{author && (
									<View className="flex flex-row items-center justify-between border-b-[1px] border-separator pb-[14px]">
										<Text
											className="text-label-primary"
											size="headline"
											emphasized
										>
											{author}
										</Text>
										<Button
											className="min-h-[0px] h-[32px] p-[0px]"
											onPress={() => setAuthor(null)}
										>
											<Text className="text-post-accent" size="footnote">
												All posts
											</Text>
										</Button>
									</View>
								)}
								{instance.data.posts
									.filter((post) => !author || post.author === author)
									.map((post) => (
										<PostCard
											key={post.id}
											post={post}
											options={options}
											onOpen={() =>
												setView({ kind: "post", postId: post.id, from: "feed" })
											}
										/>
									))}
							</>
						) : view.kind === "liked" ? (
							<LikedPostsView
								mode={options.mode}
								onBack={() => setView({ kind: "feed" })}
								onOpenPost={(postId) =>
									setView({ kind: "post", postId, from: "liked" })
								}
							/>
						) : (
							<PostDetail
								postId={view.postId}
								options={options}
								onBack={() => setView({ kind: view.from })}
							/>
						)}
						<Text
							className="text-label-secondary px-[12px] py-[16px]"
							size="caption2"
						>
							Independent demo. Not affiliated with Instagram.
						</Text>
					</View>
				</View>
			</ScrollView>
			<FeedToast notice={visibleNotice} fading={fading} />
		</View>
	);
}

type FeedNotice =
	| { kind: "pending"; message: string }
	| { kind: "success"; message: string; operationId: string }
	| {
			kind: "error";
			message: string;
			action: "Retry" | "Reload";
			label: string;
			run: () => void;
			disabled?: boolean;
	  };

function getFeedNotice(
	mode: DemoMode,
	instance: ReturnType<typeof useInstagram>,
	change: ReturnType<typeof useInstagramActions>,
	recovery: ReturnType<typeof useInstanceRecovery>,
): FeedNotice | undefined {
	const operation = change.variables?.change;
	if (recovery.isPending)
		return { kind: "pending", message: "Reloading posts..." };
	if (
		change.isPending &&
		(change.status !== "error" || change.retryingFailure)
	) {
		const message =
			operation?.liked === false
				? mode === "after"
					? "Saving like removal..."
					: "Removing like..."
				: mode === "after"
					? "Saving like..."
					: "Liking...";
		return { kind: "pending", message };
	}
	if (change.needsReload)
		return {
			kind: "error",
			message: recovery.isError ? "Couldn't reload posts" : "Posts changed",
			action: "Reload",
			label: "Reload posts",
			run: () => recovery.recover("reload"),
		};
	if (change.status === "error") {
		const removing = change.failedChange?.liked === false;
		let message = removing ? "Like removal failed" : "Like failed";
		if (change.uncertain) message = "Unconfirmed";
		else if (mode === "after")
			message = removing ? "Like restored" : "Like undone";
		return {
			kind: "error",
			message,
			action: "Retry",
			label: "Retry like change",
			run: change.retry,
			disabled: change.isPending,
		};
	}
	if (instance.isError)
		return {
			kind: "error",
			message: "Couldn't refresh posts",
			action: "Retry",
			label: "Retry refreshing posts",
			run: () => {
				void instance.refetch();
			},
			disabled: instance.isFetching || change.blocked,
		};
	if (change.status === "success" && operation)
		return {
			kind: "success",
			message: operation.liked ? "Liked" : "Like removed",
			operationId: operation.operationId,
		};
}

function FeedToast({
	notice,
	fading,
}: {
	notice?: FeedNotice;
	fading: boolean;
}) {
	const isError = notice?.kind === "error";
	return (
		<View
			pointerEvents="box-none"
			className="absolute inset-x-0 bottom-[12px] items-center px-[12px]"
		>
			<View
				pointerEvents={isError ? "auto" : "none"}
				className={[
					"max-w-full flex-row items-center min-h-[44px] gap-[8px] rounded-xl border border-separator bg-surface-sidebar px-[14px] py-[10px]",
					fading ? "web:motion-safe:transition-opacity web:duration-200" : "",
					notice && !fading ? "opacity-100" : "opacity-0",
				].join(" ")}
				testID={notice ? "like-status" : undefined}
			>
				{notice?.kind === "pending" && (
					<ActivityIndicator
						size="small"
						colorClassName="accent-label-primary"
					/>
				)}
				{notice?.kind === "success" && <Check size={16} />}
				{isError && (
					<CircleAlert size={16} colorClassName="accent-status-error" />
				)}
				<Text
					className={isError ? "absolute size-0 overflow-hidden" : "shrink"}
					size="footnote"
					emphasized
					role="status"
					aria-live="polite"
				>
					{isError ? "" : notice?.message}
				</Text>
				<Text
					className={isError ? "shrink" : "absolute size-0 overflow-hidden"}
					size="footnote"
					emphasized
					role="alert"
				>
					{isError ? notice.message : ""}
				</Text>
				{isError && (
					<>
						<Text size="footnote" aria-hidden>
							·
						</Text>
						<Button
							className="mx-[-6px] my-[-10px] min-w-[44px] h-[44px] px-[6px]"
							aria-label={notice.label}
							disabled={notice.disabled}
							onPress={notice.run}
						>
							<Text className="text-post-accent" size="footnote" emphasized>
								{notice.action}
							</Text>
						</Button>
					</>
				)}
			</View>
		</View>
	);
}
