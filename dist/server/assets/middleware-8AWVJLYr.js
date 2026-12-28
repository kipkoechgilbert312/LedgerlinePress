import { t as createMiddleware } from "./createMiddleware-B_4t7rW1.js";
//#region src/lib/auth/middleware.ts
/**
* Auth middleware for server functions — the standard way to get the caller's
* verified user id. When deployed the session cookie is same-origin and rides
* along automatically. In the live preview the client also forwards the bearer
* token (partitioned cookies) via the `.client` hook below — call sites do not
* thread it themselves.
*
*   import { createServerFn } from "@tanstack/react-start";
*   import { getSql } from "@/lib/db";
*   import { authMiddleware } from "@/lib/auth/middleware";
*
*   export const listTodos = createServerFn({ method: "GET" })
*     .middleware([authMiddleware])
*     .handler(async ({ context }) => {
*       const sql = await getSql();
*       return sql`select * from todos where user_id = ${context.userId}`;
*     });
*
* Signed out with auth on (live preview included) -> throws `UnauthorizedError`
* (see `verify.server.ts`). With auth disabled (`VITE_AUTH_ENABLED=false`, the
* shipped default) it resolves the shared dev user — but throws instead when a
* `DATABASE_URL` is also set, so an app without sign-in must not use this at
* all. On the auth-on path, use it on every server function that touches
* per-user data and scope every query by `context.userId`.
*/
var authMiddleware = createMiddleware({ type: "function" }).client(async ({ next }) => {
	if (typeof document !== "undefined" && !/(^|; )ll_dev=/.test(document.cookie)) document.cookie = `ll_dev=${crypto.randomUUID()}; path=/; max-age=63072000; SameSite=Lax`;
	const { getBearerToken } = await import("./client-C9Q3fRqW.js").then((n) => n.n);
	return next({ sendContext: { bearerToken: getBearerToken() ?? void 0 } });
}).server(async ({ next, context }) => {
	const { assertSameSiteRequest } = await import("./isolation.server-BxPMh9KU.js");
	const { requireUserId } = await import("./verify.server-eP12geeb.js");
	assertSameSiteRequest();
	const userId = await requireUserId(context.bearerToken);
	await (await import("./self-earn.server-B27ULRzr.js")).recordDevice(userId);
	return next({ context: { userId } });
});
/** Optional authentication for public endpoints that personalize signed-in views. */
var optionalAuthMiddleware = createMiddleware({ type: "function" }).client(async ({ next }) => {
	if (typeof document !== "undefined" && !/(^|; )ll_dev=/.test(document.cookie)) document.cookie = `ll_dev=${crypto.randomUUID()}; path=/; max-age=63072000; SameSite=Lax`;
	const { getBearerToken } = await import("./client-C9Q3fRqW.js").then((n) => n.n);
	return next({ sendContext: { bearerToken: getBearerToken() ?? void 0 } });
}).server(async ({ next, context }) => {
	const { getSessionUser } = await import("./verify.server-eP12geeb.js");
	try {
		const user = await getSessionUser(context.bearerToken);
		if (user?.id) await (await import("./self-earn.server-B27ULRzr.js")).recordDevice(user.id);
		return next({ context: { userId: user?.id || "" } });
	} catch {
		return next({ context: { userId: "" } });
	}
});
//#endregion
export { optionalAuthMiddleware as n, authMiddleware as t };

//# sourceMappingURL=middleware-8AWVJLYr.js.map