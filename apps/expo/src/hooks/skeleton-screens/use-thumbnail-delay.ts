import type { VideoThumbnail } from "@momo/contracts/skeleton-screens";
import { useEffect, useState } from "react";

type ThumbnailStatus = "waiting" | "loading" | "ready" | "failed";

/** Simulates each thumbnail response and remembers its resolution within the current replay. */
export function useThumbnailDelay(
	{ delayMs, failed }: VideoThumbnail,
	key: string,
	resolved: Set<string>,
) {
	const [status, setStatus] = useState<ThumbnailStatus>(() => {
		if (resolved.has(key)) return failed ? "failed" : "ready";
		if (delayMs > 0) return "waiting";
		return failed ? "failed" : "loading";
	});

	useEffect(() => {
		if (status !== "waiting") return;

		const timer = setTimeout(() => {
			if (failed) resolved.add(key);
			setStatus(failed ? "failed" : "loading");
		}, delayMs);
		return () => clearTimeout(timer);
	}, [delayMs, failed, key, resolved, status]);

	function onLoad() {
		resolved.add(key);
		setStatus("ready");
	}

	function onError() {
		setStatus("failed");
	}

	return { status, onLoad, onError };
}
