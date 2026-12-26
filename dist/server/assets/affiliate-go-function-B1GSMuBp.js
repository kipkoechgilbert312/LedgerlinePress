import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/affiliate-go-function.ts?tss-serverfn-split
/** Resolves an affiliate short link using the real incoming request headers. */
var resolveAffiliateGoFn_createServerFn_handler = createServerRpc({
	id: "7fc51bbc7dca620fea0416307fe3ba4d7b46fdd380dcf58d38bdec5435803483",
	name: "resolveAffiliateGoFn",
	filename: "src/lib/news/affiliate-go-function.ts"
}, (opts) => resolveAffiliateGoFn.__executeServer(opts));
var resolveAffiliateGoFn = createServerFn({ method: "GET" }).validator((d) => ({ code: String(d?.code ?? "").slice(0, 80) })).handler(resolveAffiliateGoFn_createServerFn_handler, async ({ data }) => {
	try {
		const { getRequest } = await import("./server-rt3GH4fa.js").then((n) => n.t);
		const req = getRequest();
		const { resolveAffiliateRedirect } = await import("./affiliates-Bl9zmFNo.js").then((n) => n.t);
		return { dest: await resolveAffiliateRedirect(data.code, {
			ip: req.headers.get("cf-connecting-ip")?.trim() || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "",
			ua: req.headers.get("user-agent") || "",
			referrer: req.headers.get("referer") || ""
		}) || "/" };
	} catch {
		return { dest: "/" };
	}
});
//#endregion
export { resolveAffiliateGoFn_createServerFn_handler };

//# sourceMappingURL=affiliate-go-function-B1GSMuBp.js.map