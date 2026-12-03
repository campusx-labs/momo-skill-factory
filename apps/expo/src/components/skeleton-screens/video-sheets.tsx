import type { Video } from "@momo/contracts/skeleton-screens";
import { useState } from "react";
import { View } from "react-native";
import { Button } from "@/components/ui/button";
import { X } from "@/components/ui/icons";
import { Sheet, SheetScrollView } from "@/components/ui/sheet";
import { Text } from "@/components/ui/text";
import type { SectionProps } from "./sections/section-state";
import { VideoDetails } from "./sections/video-details";

export function VideoDetailsSheet({
	video,
	onClose,
	onChannel,
	...sectionProps
}: SectionProps & {
	video: Video | null;
	onClose: () => void;
	onChannel: (video: Video) => void;
}) {
	const [renderedVideo, setRenderedVideo] = useState(video);
	if (video && video !== renderedVideo) setRenderedVideo(video);

	return (
		<Sheet
			isOpen={video !== null}
			onOpenChange={(open) => {
				if (!open) onClose();
			}}
			onClosed={() => setRenderedVideo(null)}
			height="85%"
			aria-label="Video details"
			header={(closeButton) => (
				<View className="min-h-14 flex-row items-center border-b border-separator px-4">
					<Text
						size="callout"
						emphasized
						className="flex-1"
						role="heading"
						aria-level={2}
					>
						Video details
					</Text>
					<Button
						ref={closeButton}
						className="w-11 p-0"
						aria-label="Close video details"
						onPress={onClose}
					>
						<X size={22} />
					</Button>
				</View>
			)}
		>
			{renderedVideo && (
				<SheetScrollView>
					<VideoDetails
						key={renderedVideo.id}
						video={renderedVideo}
						{...sectionProps}
						onChannel={() => onChannel(renderedVideo)}
					/>
				</SheetScrollView>
			)}
		</Sheet>
	);
}
