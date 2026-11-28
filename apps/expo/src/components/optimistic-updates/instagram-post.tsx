import type { Post } from "@momo/contracts/optimistic-updates";
import { randomUUID } from "expo-crypto";
import {
	type ComponentRef,
	type ReactNode,
	type Ref,
	useEffect,
	useEffectEvent,
	useRef,
	useState,
} from "react";
import {
	type View as NativeView,
	Platform,
	Share,
	useWindowDimensions,
} from "react-native";
import Animated, {
	cancelAnimation,
	useAnimatedStyle,
	useReducedMotion,
	useSharedValue,
	withSequence,
	withSpring,
	withTiming,
} from "react-native-reanimated";
import {
	Bookmark,
	Copy,
	Grid3x3,
	Heart,
	MessageCircle,
	MoreHorizontal,
	Repeat2,
	Send,
	X,
} from "@/components/ui/icons";
import { Image } from "@/components/ui/image";
import { Input } from "@/components/ui/input";
import { Sheet, SheetScrollView } from "@/components/ui/sheet";
import { Button, View } from "@/components/ui/tailwind-controls";
import { Text } from "@/components/ui/text";
import { Tooltip } from "@/components/ui/tooltip";
import { instagramAssets } from "@/constants/optimistic-updates/instagram-assets";
import {
	type LikeOptions,
	useInstagramActions,
	usePostInteractions,
} from "./instagram-context";
import { PostMedia } from "./instagram-post-media";

const MAX_COMMENTS_PER_POST = 50;

export function IconButton({
	label,
	children,
	onPress,
	disabled,
	pressed,
	testID,
	width = 44,
	ref,
}: {
	label: string;
	children: ReactNode;
	onPress: () => void;
	disabled?: boolean;
	pressed?: boolean;
	testID?: string;
	width?: number | "auto";
	ref?: Ref<ComponentRef<typeof NativeView>>;
}) {
	return (
		<Tooltip delay={350} label={label} appearance="post" isDisabled={disabled}>
			<Button
				ref={ref}
				className={[
					"p-[0px] min-w-[44px] min-h-[0px] h-[44px] gap-[5px] rounded-[4px] hover:bg-fill-quaternary",
					disabled ? "opacity-[0.55]" : "opacity-100",
				].join(" ")}
				aria-label={label}
				aria-pressed={pressed}
				disabled={disabled}
				onPress={onPress}
				testID={testID}
				style={{
					width: width,
				}}
			>
				{children}
			</Button>
		</Tooltip>
	);
}

export function Avatar({
	post,
	size = 34,
	ring = false,
}: {
	post: Post;
	size?: number;
	ring?: boolean;
}) {
	return (
		<View
			className={[
				"flex flex-col rounded-[100px] border-t-post-ring-primary border-r-post-ring-primary border-l-post-ring-primary border-b-post-ring-secondary",
				ring ? "p-[3px] border-2" : "p-0 border-0",
			].join(" ")}
			style={{
				width: size + (ring ? 8 : 0),
				height: size + (ring ? 8 : 0),
			}}
		>
			<Image
				source={
					instagramAssets[post.artworkId].avatar ??
					instagramAssets[post.artworkId].source
				}
				accessible={false}
				contentFit="cover"
				className="rounded-full"
				style={{ width: size, height: size }}
			/>
		</View>
	);
}

/** Keeps both like gestures on the same mutation and animates the displayed heart. */
function usePostLike(post: Post, options: LikeOptions) {
	const change = useInstagramActions();
	const reduceMotion = useReducedMotion();
	const scale = useSharedValue(1);
	const offset = useSharedValue(0);
	const operation = change.variables?.change;
	const operationId = operation?.operationId;
	const operationPostId = operation?.postId;
	const targetLiked = operation?.liked;
	const failure = change.failedChange;
	const rollbackId =
		options.mode === "after" &&
		!change.uncertain &&
		failure?.postId === post.id &&
		failure.liked !== post.liked
			? failure.operationId
			: undefined;
	const lastAnimatedOperation = useRef(operationId);
	const lastAnimatedRollback = useRef(rollbackId);
	const heartStyle = useAnimatedStyle(() => ({
		transform: [{ translateX: offset.value }, { scale: scale.value }],
	}));

	function animateLike(liked: boolean) {
		cancelAnimation(offset);
		offset.value = 0;
		cancelAnimation(scale);
		if (reduceMotion) {
			scale.value = 1;
			return;
		}
		scale.value = withSequence(
			withTiming(liked ? 1.28 : 0.86, { duration: 110 }),
			withSpring(1, { duration: 220, dampingRatio: 0.65 }),
		);
	}

	const animateConfirmedLike = useEffectEvent(animateLike);
	useEffect(() => {
		if (options.mode === "after" || operationPostId !== post.id) return;
		if (post.liked !== targetLiked) {
			cancelAnimation(scale);
			scale.value = 1;
			return;
		}
		if (lastAnimatedOperation.current === operationId) return;
		lastAnimatedOperation.current = operationId;
		animateConfirmedLike(post.liked);
	}, [
		operationId,
		operationPostId,
		post.id,
		post.liked,
		options.mode,
		scale,
		targetLiked,
	]);

	useEffect(() => {
		if (!rollbackId || lastAnimatedRollback.current === rollbackId) return;
		lastAnimatedRollback.current = rollbackId;
		if (Platform.OS !== "web" || reduceMotion) return;
		cancelAnimation(scale);
		scale.value = 1;
		offset.value = withSequence(
			withTiming(-3, { duration: 24 }),
			withTiming(3, { duration: 26 }),
			withTiming(-3, { duration: 26 }),
			withTiming(3, { duration: 26 }),
			withTiming(-3, { duration: 26 }),
			withTiming(3, { duration: 26 }),
			withTiming(0, { duration: 26 }),
		);
	}, [offset, reduceMotion, rollbackId, scale]);

	useEffect(
		() => () => {
			cancelAnimation(scale);
			cancelAnimation(offset);
		},
		[offset, scale],
	);

	function setLiked(liked: boolean) {
		if (
			change.likesBlocked ||
			!change.setLiked(post.id, liked, options.latency, options.rejectNext)
		)
			return false;
		if (options.mode === "after") animateLike(liked);
		options.onConsumeRejection();
		return true;
	}

	return { blocked: change.likesBlocked, heartStyle, setLiked };
}

/** Combines API-backed likes with local comments, bookmarks, and reposts for this demo instance. */
export function PostCard({
	post,
	options,
	onOpen,
}: {
	post: Post;
	options: LikeOptions;
	onOpen?: () => void;
}) {
	const {
		state: { bookmarked, reposted, comments, draft },
		update,
	} = usePostInteractions(post.id);
	const [panel, setRetainedPanel] = useState<"comments" | "options" | "share">(
		"options",
	);
	const [panelOpen, setPanelOpen] = useState(false);
	const [shareStatus, setShareStatus] = useState("");
	const [captionExpanded, setCaptionExpanded] = useState(false);
	const { width } = useWindowDimensions();
	const viewPostAfterClose = useRef(false);
	const isWeb = Platform.OS === "web";
	const like = usePostLike(post, options);
	const shareMessage = `${post.author}\n${post.caption}\n${post.location}`;

	function compactCount(value: number) {
		return new Intl.NumberFormat("en-US", {
			notation: "compact",
			maximumFractionDigits: 1,
		}).format(value);
	}

	function setPanel(next: "comments" | "options" | "share" | null) {
		if (next !== null) {
			viewPostAfterClose.current = false;
			setRetainedPanel(next);
		}
		setPanelOpen(next !== null);
	}

	function handlePanelChange(open: boolean) {
		if (!open) handleClosePanel();
	}

	function handleClosePanel() {
		setPanel(null);
	}

	function handleViewPost() {
		viewPostAfterClose.current = true;
		handleClosePanel();
	}

	function handleClosed() {
		if (!viewPostAfterClose.current) return;
		viewPostAfterClose.current = false;
		onOpen?.();
	}
	async function sharePost() {
		try {
			if (Platform.OS === "web") {
				await navigator.clipboard.writeText(shareMessage);
				setShareStatus("Copied");
			} else {
				await Share.share({ message: shareMessage });
			}
		} catch {
			setShareStatus("Couldn't share this post.");
		}
	}
	/** Appends a local comment, retaining only the newest entries up to the per-post limit. */
	function submitComment() {
		const comment = draft.trim();
		if (!comment) return;
		const entry = { id: randomUUID(), text: comment };
		update((previous) => ({
			...previous,
			comments: [...previous.comments, entry].slice(-MAX_COMMENTS_PER_POST),
			draft: "",
		}));
	}
	return (
		<View
			className="flex flex-col w-full min-w-[0px] border-b-[1px] border-separator pb-[16px]"
			testID={`post-${post.id}`}
		>
			<View
				className={[
					"flex flex-row items-center gap-[10px] py-[12px]",
					isWeb
						? width < 300
							? "px-2 lg:px-0"
							: "px-3 lg:px-0"
						: width < 300
							? "px-2"
							: "px-3",
				].join(" ")}
			>
				<Avatar post={post} size={30} ring />
				<View className="flex flex-col flex-1 min-w-[0px] gap-[2px]">
					<Text
						className="text-label-primary"
						size="footnote"
						emphasized
						numberOfLines={1}
					>
						{post.author}
					</Text>
					<Text
						className="text-label-secondary"
						size="caption2"
						numberOfLines={1}
					>
						{post.location}
					</Text>
				</View>
				<IconButton
					label={`More options for ${post.author}'s post`}
					onPress={() => setPanel("options")}
				>
					<MoreHorizontal
						size={23}
						colorClassName="accent-label-primary"
						strokeWidth={1.8}
					/>
				</IconButton>
			</View>
			<PostMedia
				post={post}
				onOpen={onOpen}
				onLike={() => like.setLiked(true)}
				likesBlocked={like.blocked}
			/>
			<View
				className={[
					"flex flex-row items-center justify-between py-[4px]",
					isWeb
						? width < 300
							? "px-2 lg:px-0"
							: "px-3 lg:px-0"
						: width < 300
							? "px-2"
							: "px-3",
				].join(" ")}
			>
				<View
					className={[
						"flex flex-row items-center",
						width < 360 ? "gap-0" : "gap-2",
					].join(" ")}
				>
					<IconButton
						label={post.liked ? "Unlike post" : "Like post"}
						pressed={post.liked}
						disabled={like.blocked}
						width="auto"
						testID={`like-${post.id}`}
						onPress={() => like.setLiked(!post.liked)}
					>
						<Animated.View
							pointerEvents="none"
							testID={`like-heart-${post.id}`}
							style={[{ width: 24, height: 24 }, like.heartStyle]}
						>
							<Heart
								size={24}
								colorClassName={
									post.liked ? "accent-status-error" : "accent-label-primary"
								}
								fillClassName={post.liked ? "accent-status-error" : undefined}
							/>
						</Animated.View>
						<Text
							className="text-label-primary"
							size="footnote"
							emphasized
							testID={`likes-${post.id}`}
							aria-live="polite"
						>
							{post.likes.toLocaleString("en-US")}
						</Text>
					</IconButton>
					<IconButton
						label={`Open comments for ${post.author}'s post`}
						width="auto"
						onPress={() => setPanel("comments")}
					>
						<MessageCircle size={24} colorClassName="accent-label-primary" />
						{comments.length > 0 && (
							<Text className="text-label-primary" size="caption1" emphasized>
								{compactCount(comments.length)}
							</Text>
						)}
					</IconButton>
					<IconButton
						label={reposted ? "Undo repost" : "Repost"}
						pressed={reposted}
						width="auto"
						onPress={() =>
							update((previous) => ({
								...previous,
								reposted: !previous.reposted,
							}))
						}
					>
						<Repeat2
							size={24}
							colorClassName={
								reposted ? "accent-post-accent" : "accent-label-primary"
							}
						/>

						{reposted && (
							<Text className="text-label-primary" size="caption1" emphasized>
								1
							</Text>
						)}
					</IconButton>
					<IconButton label="Share post" onPress={() => setPanel("share")}>
						<Send size={24} colorClassName="accent-label-primary" />
					</IconButton>
				</View>
				<IconButton
					label={bookmarked ? "Unsave post" : "Save post"}
					pressed={bookmarked}
					onPress={() =>
						update((previous) => ({
							...previous,
							bookmarked: !previous.bookmarked,
						}))
					}
				>
					<Bookmark
						size={24}
						colorClassName="accent-label-primary"
						fillClassName={bookmarked ? "accent-label-primary" : undefined}
					/>
				</IconButton>
			</View>
			<Text
				size="footnote"
				className={
					isWeb
						? width < 300
							? "text-label-primary px-2 lg:px-0"
							: "text-label-primary px-3 lg:px-0"
						: width < 300
							? "text-label-primary px-2"
							: "text-label-primary px-3"
				}
				numberOfLines={
					!captionExpanded && post.caption.length > 90 ? 2 : undefined
				}
			>
				<Text className="text-label-primary" size="footnote" emphasized>
					{post.author}{" "}
				</Text>
				{post.caption}
			</Text>
			{post.caption.length > 90 && !captionExpanded && (
				<Button
					className={[
						"self-start min-h-[0px] h-[28px] p-0",
						isWeb
							? width < 300
								? "px-2 lg:px-0"
								: "px-3 lg:px-0"
							: width < 300
								? "px-2"
								: "px-3",
					].join(" ")}
					onPress={() => setCaptionExpanded(true)}
					aria-label="Expand caption"
				>
					<Text className="text-label-secondary" size="footnote">
						more
					</Text>
				</Button>
			)}
			<Text
				size="caption1"
				className={
					isWeb
						? width < 300
							? "text-label-secondary mt-2 px-2 lg:px-0"
							: "text-label-secondary mt-2 px-3 lg:px-0"
						: width < 300
							? "text-label-secondary mt-2 px-2"
							: "text-label-secondary mt-2 px-3"
				}
			>
				{post.postedAgo}
			</Text>
			<Sheet
				isOpen={panelOpen}
				onOpenChange={handlePanelChange}
				onClosed={handleClosed}
				height="fit"
				aria-label={
					panel === "comments"
						? "Comments"
						: panel === "share"
							? "Share post"
							: "Post options"
				}
				header={(closeButton) => (
					<View className="flex flex-row items-center justify-between">
						<Text
							className="text-label-primary"
							size="headline"
							emphasized
							role="heading"
						>
							{panel === "comments"
								? "Comments"
								: panel === "share"
									? "Share post"
									: "Post options"}
						</Text>
						<IconButton
							ref={closeButton}
							label="Close post panel"
							onPress={handleClosePanel}
						>
							<X size={22} colorClassName="accent-label-primary" />
						</IconButton>
					</View>
				)}
			>
				{panel === "comments" ? (
					<>
						<SheetScrollView
							className="max-h-[280px]"
							contentContainerStyle={{
								gap: 16,
							}}
						>
							{comments.length ? (
								comments.map((comment) => (
									<View className="flex flex-col gap-[4px]" key={comment.id}>
										<Text
											className="text-label-primary"
											size="footnote"
											emphasized
										>
											you
										</Text>
										<Text className="text-label-primary" size="footnote">
											{comment.text}
										</Text>
									</View>
								))
							) : (
								<Text className="text-label-secondary" size="footnote">
									No comments yet.
								</Text>
							)}
						</SheetScrollView>
						<View className="flex flex-row items-center gap-[12px]">
							<Input
								id={`instagram-comment-${post.id}`}
								className="flex-1 min-w-0 border border-separator bg-surface-primary"
								size="body"
								placeholder="Add a comment..."
								aria-label="Add a comment"
								value={draft}
								onChangeText={(draft) =>
									update((previous) => ({
										...previous,
										draft,
									}))
								}
								maxLength={280}
								onEscape={panelOpen ? handleClosePanel : undefined}
								onSubmitEditing={submitComment}
							/>

							<Button disabled={!draft.trim()} onPress={submitComment}>
								<Text className="text-post-accent" size="footnote" emphasized>
									Post
								</Text>
							</Button>
						</View>
					</>
				) : (
					<>
						<Text className="text-label-primary" size="footnote" selectable>
							{shareMessage}
						</Text>
						{panel === "options" && onOpen && (
							<Button
								className="justify-start"
								icon={
									<Grid3x3 size={20} colorClassName="accent-label-primary" />
								}
								onPress={handleViewPost}
							>
								<Text className="text-label-primary" size="footnote">
									View post
								</Text>
							</Button>
						)}
						<Button
							className="justify-start"
							icon={
								Platform.OS === "web" ? (
									<Copy size={20} colorClassName="accent-label-primary" />
								) : (
									<Send size={20} colorClassName="accent-label-primary" />
								)
							}
							onPress={sharePost}
						>
							<Text className="text-label-primary" size="footnote">
								{Platform.OS === "web" ? "Copy post" : "Share post"}
							</Text>
						</Button>
						{Boolean(shareStatus) && (
							<Text
								className="text-label-secondary"
								size="caption1"
								role="status"
							>
								{shareStatus}
							</Text>
						)}
					</>
				)}
			</Sheet>
		</View>
	);
}
