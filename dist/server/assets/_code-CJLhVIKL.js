import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-yeFC1zy8.js";
//#region src/lib/news/affiliate-go-function.ts
/** Resolves an affiliate short link using the real incoming request headers. */
var resolveAffiliateGoFn = createServerFn({ method: "GET" }).validator((d) => ({ code: String(d?.code ?? "").slice(0, 80) })).handler(createSsrRpc("7fc51bbc7dca620fea0416307fe3ba4d7b46fdd380dcf58d38bdec5435803483"));
//#endregion
//#region src/routes/go/$code.tsx
var $$splitComponentImporter = () => import("./_code-BYL0fnUr.js");
var Route = createFileRoute("/go/$code")({
	loader: async ({ params }) => {
		try {
			return await resolveAffiliateGoFn({ data: { code: params.code } });
		} catch {
			return { dest: "/" };
		}
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=_code-CJLhVIKL.js.map