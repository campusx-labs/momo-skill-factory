/** Leaves transport headroom beyond the demo's simulated write delay of up to five seconds. */
export const REQUEST_TIMEOUT_MS = 15_000;

export class RequestTimeoutError extends Error {
	constructor() {
		super("The request took too long. Please try again.");
		this.name = "RequestTimeoutError";
	}
}

/**
 * Fetches and parses JSON under one deadline, forwarding caller cancellation.
 * A timeout covers body consumption and leaves a write's server outcome uncertain.
 */
export async function requestJson(
	url: string,
	options: RequestInit = {},
	timeoutMs = REQUEST_TIMEOUT_MS,
): Promise<{ response: Response; body: unknown }> {
	const controller = new AbortController();
	const callerSignal = options.signal;
	const cancel = () => controller.abort();
	let timedOut = false;
	const timer = setTimeout(() => {
		timedOut = true;
		controller.abort();
	}, timeoutMs);
	callerSignal?.addEventListener("abort", cancel, { once: true });
	if (callerSignal?.aborted) cancel();
	try {
		const response = await fetch(url, {
			...options,
			signal: controller.signal,
		});
		const body: unknown = await response.json();
		return { response, body };
	} catch (error) {
		if (timedOut) throw new RequestTimeoutError();
		throw error;
	} finally {
		clearTimeout(timer);
		callerSignal?.removeEventListener("abort", cancel);
	}
}
