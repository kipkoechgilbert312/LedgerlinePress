import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-B00T-llC.js";
//#region src/lib/auth/login-resolve-function.ts
/** Returns the one account email a sign-in should use for this page. */
var resolveLoginEmailFn = createServerFn({ method: "POST" }).validator((d) => ({
	email: String(d?.email ?? "").slice(0, 190),
	kind: String(d?.kind ?? "subscriber").slice(0, 40)
})).handler(createSsrRpc("7256ee6408dfddc6f7c1a3facad0e7b06b43e816766619eb9ebb61622eb405b3"));
//#endregion
export { resolveLoginEmailFn };

//# sourceMappingURL=login-resolve-function-DjEXFGO8.js.map