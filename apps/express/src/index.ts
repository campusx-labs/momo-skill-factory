import { createServer } from "node:http";
import type { Socket } from "node:net";
import cors from "cors";
import express, { type ErrorRequestHandler } from "express";
import helmet from "helmet";
import { createInstagramRouter } from "./features/optimistic-updates/routes";
import { createYoutubeRouter } from "./features/skeleton-screens/routes";

/** Environment-backed addresses with safe local binding defaults. */
const portValue = process.env.PORT ?? "8080";
const port = Number(portValue);
const host = (process.env.HOST ?? "127.0.0.1").trim();
const environment = process.env.NODE_ENV ?? "development";
if (
	!/^\d+$/.test(portValue) ||
	!Number.isInteger(port) ||
	port < 1 ||
	port > 65535
) {
	throw new Error("PORT must be an integer between 1 and 65535.");
}
if (!host) throw new Error("HOST must not be empty.");
if (!["development", "test", "production"].includes(environment)) {
	throw new Error("NODE_ENV must be development, test, or production.");
}

/** Normalizes an HTTP(S) origin and rejects credentials or URL components beyond its authority. */
function parseOrigin(value: string) {
	const message =
		"CORS_ORIGINS must contain HTTP(S) origins without credentials, paths, queries, fragments, or empty entries.";
	let origin: URL;
	try {
		origin = new URL(value.trim());
	} catch {
		throw new Error(message);
	}
	if (
		!["http:", "https:"].includes(origin.protocol) ||
		origin.username ||
		origin.password ||
		origin.pathname !== "/" ||
		origin.search ||
		origin.hash
	) {
		throw new Error(message);
	}
	return origin.origin;
}
const configuredOrigins = process.env.CORS_ORIGINS;
if (!configuredOrigins?.trim()) {
	throw new Error(
		"CORS_ORIGINS is required. Set it in apps/express/.env or the process environment.",
	);
}
const allowedOrigins = new Set(configuredOrigins.split(",").map(parseOrigin));

/** Transport policy in milliseconds, allowing the demo's maximum 5s write delay. */
const HEADERS_TIMEOUT_MS = 10_000;
const REQUEST_TIMEOUT_MS = 15_000;
const SOCKET_IDLE_TIMEOUT_MS = 15_000;
const KEEP_ALIVE_TIMEOUT_MS = 5_000;
/** Bounds the scheduling tolerance when expiring incomplete requests. */
const CONNECTION_CHECK_INTERVAL_MS = 1_000;
const SHUTDOWN_GRACE_MS = 10_000;

const app = express();
let closing = false;

app.disable("x-powered-by");
/** Protects API responses; the separate Expo web host owns its document security policy. */
app.use(
	helmet({
		contentSecurityPolicy: {
			directives: {
				upgradeInsecureRequests: environment === "production" ? [] : null,
			},
		},
		strictTransportSecurity: environment === "production" ? undefined : false,
	}),
);
app.use((request, response, next) => {
	response.set("Cache-Control", "no-store");
	if (closing) {
		response
			.set("Connection", "close")
			.status(503)
			.json({ error: "Demo API is shutting down" });
		return;
	}
	const origin = request.get("Origin");
	if (origin && !allowedOrigins.has(origin)) {
		response.status(403).json({ error: "Origin not allowed", rejected: true });
		return;
	}
	next();
});
app.use(
	cors({
		origin: [...allowedOrigins],
		methods: ["GET", "HEAD", "POST", "PATCH"],
		allowedHeaders: ["Content-Type"],
		maxAge: 600,
	}),
);

app.get("/health", (_request, response) => {
	response.json({ status: "ok" });
});

app.use("/api/instagram/instances", createInstagramRouter());
app.use("/api/youtube/videos", createYoutubeRouter());

app.use((_request, response) => {
	response.status(404).json({ error: "Not found" });
});

/** Converts parser failures and unexpected errors to JSON without exposing internal details. */
const handleError: ErrorRequestHandler = (
	error: unknown,
	_request,
	response,
	next,
) => {
	if (response.headersSent) {
		next(error);
		return;
	}
	const status =
		typeof error === "object" &&
		error !== null &&
		"status" in error &&
		(error.status === 400 || error.status === 413 || error.status === 415)
			? error.status
			: 500;
	if (status === 500) console.error(error);
	response.status(status).json({
		error:
			status === 413
				? "Request body too large"
				: status === 400
					? "Invalid JSON"
					: status === 415
						? "Unsupported request encoding"
						: "Internal server error",
		...(status !== 500 ? { rejected: true } : {}),
	});
};

app.use(handleError);

/** Configures request deadlines and expiry checks before accepting connections. */
const server = createServer(
	{
		headersTimeout: HEADERS_TIMEOUT_MS,
		requestTimeout: REQUEST_TIMEOUT_MS,
		keepAliveTimeout: KEEP_ALIVE_TIMEOUT_MS,
		connectionsCheckingInterval: CONNECTION_CHECK_INTERVAL_MS,
	},
	app,
);
server.setTimeout(SOCKET_IDLE_TIMEOUT_MS);
const sockets = new Set<Socket>();
server.on("connection", (socket: Socket) => {
	sockets.add(socket);
	socket.once("close", () => sockets.delete(socket));
});

/**
 * Stops admission and drains accepted work within a fixed grace period.
 * A stalled upload can keep a connection open until the shutdown deadline.
 */
function closeServer() {
	if (closing) return;
	closing = true;
	const deadline = setTimeout(() => {
		console.error(
			"Demo API exceeded its shutdown deadline; terminating remaining work.",
		);
		for (const socket of sockets) socket.destroy();
		process.exit(1);
	}, SHUTDOWN_GRACE_MS);
	deadline.unref();
	server.close((error) => {
		clearTimeout(deadline);
		if (error) {
			console.error(error);
			process.exitCode = 1;
		}
	});
}

server.on("error", (error) => {
	console.error(error);
	process.exitCode = 1;
	if (server.listening) closeServer();
});
process.once("SIGINT", closeServer);
process.once("SIGTERM", closeServer);
server.listen(port, host, () => {
	console.log(`Demo API listening on ${host}:${port}`);
});
