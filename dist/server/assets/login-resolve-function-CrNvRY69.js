import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/auth/login-resolve-function.ts?tss-serverfn-split
/** Returns the one account email a sign-in should use for this page. */
var resolveLoginEmailFn_createServerFn_handler = createServerRpc({
	id: "7256ee6408dfddc6f7c1a3facad0e7b06b43e816766619eb9ebb61622eb405b3",
	name: "resolveLoginEmailFn",
	filename: "src/lib/auth/login-resolve-function.ts"
}, (opts) => resolveLoginEmailFn.__executeServer(opts));
var resolveLoginEmailFn = createServerFn({ method: "POST" }).validator((d) => ({
	email: String(d?.email ?? "").slice(0, 190),
	kind: String(d?.kind ?? "subscriber").slice(0, 40)
})).handler(resolveLoginEmailFn_createServerFn_handler, async ({ data }) => {
	return { email: await (await import("./login-resolve.server-NmIWGVVk.js")).resolveLoginEmail(data.email, data.kind) };
});
//#endregion
export { resolveLoginEmailFn_createServerFn_handler };

//# sourceMappingURL=login-resolve-function-CrNvRY69.js.map