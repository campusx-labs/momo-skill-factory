import type { Video } from "@momo/contracts/skeleton-screens";
import { useState } from "react";
import { X } from "@/components/ui/icons";
import { Sheet, SheetScrollView } from "@/components/ui/sheet";
import { Button, View } from "@/components/ui/tailwind-controls";
import { Text } from "@/components/ui/text";
import type { SectionOptions } from "@/hooks/skeleton-screens/use-video-section";
import type { Scene } from "./renderers/scene.types";
import { VideoDetails } from "./sections/video-details";

export function VideoDetailsSheet({
	video,
	onClose,
	onChannel,
	options,
	scene,
	skeletons,
}: {
	video: Video | null;
	onClose: () => void;
	onChannel: (video: Video) => void;
	options: SectionOptions;
	scene: Scene;
	skeletons: boolean;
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
						options={options}
						scene={scene}
						skeletons={skeletons}
						onChannel={() => onChannel(renderedVideo)}
					/>
				</SheetScrollView>
			)}
		</Sheet>
	);
}
