import type { ArtworkId } from "@momo/contracts/optimistic-updates";
import { useState } from "react";
import {
	RefreshCw,
	Save,
	Search,
	SquarePlay,
	Trash2,
	X,
} from "@/components/ui/icons";
import { Image } from "@/components/ui/image";
import { Input } from "@/components/ui/input";
import { Sheet, SheetScrollView } from "@/components/ui/sheet";
import { Button, View } from "@/components/ui/tailwind-controls";
import { Text } from "@/components/ui/text";
import { TextArea } from "@/components/ui/textarea";
import { instagramAssets } from "@/constants/optimistic-updates/instagram-assets";
import {
	type DemoMode,
	useInstagram,
} from "@/hooks/optimistic-updates/use-instagram";
import { useInstagramActions } from "./instagram-context";

export type FooterPanel = "search" | "create" | "reels" | null;

/** Retains in-memory search and draft state through sheet closing and reopening. */
export function InstagramPanels({
	mode,
	footerPanel,
	onFooterPanelChange,
	onOpenPost,
}: {
	mode: DemoMode;
	footerPanel: FooterPanel;
	onFooterPanelChange: (panel: FooterPanel) => void;
	onOpenPost: (postId: string) => void;
}) {
	const [lastPanel, setLastPanel] =
		useState<Exclude<FooterPanel, null>>("search");
	const [previousPanel, setPreviousPanel] = useState(footerPanel);
	const [search, setSearch] = useState("");
	const [draftArtwork, setDraftArtwork] = useState<ArtworkId>("coast");
	const [draftCaption, setDraftCaption] = useState("");
	const [draftSaved, setDraftSaved] = useState(false);
	const instance = useInstagram(mode);
	const change = useInstagramActions();
	const artworkOptions = instance.data?.artworks ?? [];
	const searchTerm = search.trim().toLocaleLowerCase();
	const searchResults = (instance.data?.posts ?? []).filter((post) =>
		`${post.author} ${post.location} ${post.caption}`
			.toLocaleLowerCase()
			.includes(searchTerm),
	);
	// Track prop changes without clearing the visible content during the Sheet exit.
	if (previousPanel !== footerPanel) {
		setPreviousPanel(footerPanel);
		if (footerPanel !== null) setLastPanel(footerPanel);
	}
	const renderedPanel = footerPanel ?? lastPanel;

	function handleCloseFooter() {
		onFooterPanelChange(null);
	}
	function handleClearSearch() {
		setSearch("");
	}
	function handleFooterOpenChange(open: boolean) {
		if (!open) onFooterPanelChange(null);
	}
	function handleSearchResult(postId: string) {
		onOpenPost(postId);
		onFooterPanelChange(null);
	}
	function handleDraftArtwork(coverId: ArtworkId) {
		setDraftArtwork(coverId);
		setDraftSaved(false);
	}
	function handleDraftCaption(value: string) {
		setDraftCaption(value);
		setDraftSaved(false);
	}
	/** Marks this in-memory draft as saved; it is neither published nor retained after reload. */
	function handleSaveDraft() {
		setDraftSaved(true);
	}
	function handleDiscardDraft() {
		setDraftArtwork("coast");
		setDraftCaption("");
		setDraftSaved(false);
	}
	function handleRetrySearch() {
		void instance.refetch();
	}

	return (
		<Sheet
			isOpen={footerPanel !== null}
			onOpenChange={handleFooterOpenChange}
			height="85%"
			testID="footer-panel"
			aria-label={
				renderedPanel === "search"
					? "Search posts"
					: renderedPanel === "create"
						? "New draft"
						: "Reels"
			}
			header={(closeButton) => (
				<View className="flex flex-row min-h-[60px] items-center px-[12px] border-b-[1px] border-separator">
					<Text className="flex-1" size="callout" emphasized>
						{renderedPanel === "search"
							? "Search"
							: renderedPanel === "create"
								? "New draft"
								: "Reels"}
					</Text>
					<Button
						className="p-[0px] w-[44px] min-h-[0px] h-[44px]"
						ref={closeButton}
						aria-label="Close footer panel"
						onPress={handleCloseFooter}
					>
						<X size={22} colorClassName="accent-label-primary" />
					</Button>
				</View>
			)}
		>
			<SheetScrollView
				keyboardShouldPersistTaps="handled"
				contentContainerStyle={{
					paddingHorizontal: 16,
					paddingVertical: 16,
					gap: 16,
					flexGrow: 1,
				}}
			>
				{renderedPanel === "search" ? (
					<View className="flex flex-col gap-[16px]">
						<View className="bg-fill-quaternary flex flex-row items-center rounded-[6px] px-[10px] gap-[8px]">
							<Search size={20} colorClassName="accent-label-secondary" />
							<Input
								id="instagram-search"
								className="flex-1 min-w-0 h-[44px] border-0 bg-transparent"
								size="body"
								value={search}
								onChangeText={setSearch}
								onEscape={
									footerPanel === "search" ? handleCloseFooter : undefined
								}
								placeholder="Search"
								aria-label="Search posts"
								maxLength={120}
								autoCapitalize="none"
								autoCorrect={false}
							/>

							{Boolean(search) && (
								<Button
									className="p-[0px] w-[44px] min-h-[0px] h-[44px]"
									aria-label="Clear search"
									onPress={handleClearSearch}
								>
									<X size={18} colorClassName="accent-label-secondary" />
								</Button>
							)}
						</View>
						<Text
							className="text-label-secondary"
							size="footnote"
							role="status"
							aria-live="polite"
						>
							{instance.isPending
								? "Loading posts..."
								: instance.isError
									? "Couldn't load posts"
									: searchResults.length
										? `${searchResults.length} ${searchResults.length === 1 ? "post" : "posts"}`
										: "No matching posts"}
						</Text>
						{instance.isError && (
							<Button
								icon={<RefreshCw size={18} />}
								disabled={instance.isFetching || change.blocked}
								onPress={handleRetrySearch}
							>
								<Text size="footnote">Try again</Text>
							</Button>
						)}
						<View
							className="flex flex-row flex-wrap w-full"
							testID="search-results"
						>
							{searchResults.map((post) => (
								<Button
									className="w-[33.333333%] aspect-[1] min-h-[0px] h-auto rounded-[0px] p-[1px] overflow-hidden"
									key={post.id}
									aria-label={`Open search result ${post.id}`}
									onPress={() => handleSearchResult(post.id)}
								>
									<Image
										className="w-full h-full"
										source={instagramAssets[post.artworkId].source}
										contentFit="cover"
										accessibilityLabel={`${post.author}: ${post.location}`}
									/>
								</Button>
							))}
						</View>
					</View>
				) : renderedPanel === "create" ? (
					<View className="flex flex-col gap-[16px]">
						<Image
							className="w-full h-[180px]"
							source={instagramAssets[draftArtwork].source}
							contentFit="contain"
							accessibilityLabel={
								artworkOptions.find((option) => option.id === draftArtwork)
									?.title ?? "Selected image"
							}
						/>

						<View className="flex flex-row w-full flex-wrap">
							{artworkOptions.map(({ id: coverId, title }) => (
								<Button
									className={[
										"w-1/4 aspect-[1] min-h-[0px] h-auto p-[2px] rounded-[0px] overflow-hidden border-[2px]",
										draftArtwork === coverId
											? "border-accent-primary"
											: "border-transparent",
									].join(" ")}
									key={coverId}
									aria-label={`Select ${title}`}
									aria-pressed={draftArtwork === coverId}
									onPress={() => handleDraftArtwork(coverId)}
								>
									<Image
										className="w-full h-full"
										source={instagramAssets[coverId].source}
										contentFit="cover"
										accessible={false}
									/>
								</Button>
							))}
						</View>
						<TextArea
							id="instagram-draft-caption"
							className="min-h-[88px] bg-fill-quaternary web:hover:border-input-border-hover web:focus:border-input-border-focus"
							size="body"
							value={draftCaption}
							onChangeText={handleDraftCaption}
							onEscape={
								footerPanel === "create" ? handleCloseFooter : undefined
							}
							aria-label="Draft caption"
							placeholder="Write a caption..."
							maxLength={280}
						/>

						<View className="flex flex-row gap-[12px] items-center">
							<Button
								className="flex-1 min-h-[0px] h-[44px]"
								icon={<Save size={18} />}
								aria-label="Save draft"
								onPress={handleSaveDraft}
								filled
							>
								<Text size="callout" emphasized>
									Save draft
								</Text>
							</Button>
							<Button
								className="w-[44px] min-h-[0px] h-[44px] p-[0px]"
								aria-label="Discard draft"
								onPress={handleDiscardDraft}
							>
								<Trash2 size={21} colorClassName="accent-label-secondary" />
							</Button>
						</View>
						{draftSaved && (
							<Text
								className="text-label-secondary"
								size="footnote"
								role="status"
							>
								Draft saved
							</Text>
						)}
					</View>
				) : (
					<View className="flex flex-col flex-1 min-h-[220px] items-center justify-center gap-[16px]">
						<SquarePlay
							size={44}
							strokeWidth={1.5}
							colorClassName="accent-label-secondary"
						/>

						<Text size="headline" emphasized>
							No reels yet
						</Text>
					</View>
				)}
			</SheetScrollView>
		</Sheet>
	);
}
