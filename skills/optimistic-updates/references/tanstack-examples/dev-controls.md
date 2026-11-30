# Development-Only Response Control

**Use when (React Query v5):** an authorized disposable test target can hold
or reject a write before it reaches the API.

**Adapt:** supply the app's existing disposable-target check and rejection
handling. Use the build-time guard for the target. Metro does not provide
`import.meta.env`. Keep these controls out of production and live records.
Control stale GETs separately in the fixture.

```ts
const isDevelopment = import.meta.env.DEV; // Vite
// Expo or React Native: replace that declaration with const isDevelopment = __DEV__;

type Fixture = { wait: Promise<"send" | "reject">; isDisposableTarget: boolean };

export async function setTaskFavorite(id: string, favorite: boolean, fixture?: Fixture) {
  if (isDevelopment && fixture?.isDisposableTarget && await fixture.wait === "reject") {
    // Use the app's known rejection classification for a write stopped before sending.
    return new Response(null, { status: 422 });
  }
  return fetch("/api/tasks/" + encodeURIComponent(id) + "/favorite", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ favorite }),
  });
}
```
