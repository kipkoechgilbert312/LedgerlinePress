import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { r as resolveAffiliateRedirect } from "./affiliates-sMK7kwan.js";
//#region src/routes/go/$code.tsx
var $$splitComponentImporter = () => import("./_code-4-89iiuN.js");
var Route = createFileRoute("/go/$code")({
	loader: async ({ params }) => {
		try {
			return { dest: await resolveAffiliateRedirect(params.code, {
				ip: request?.headers?.get?.("cf-connecting-ip")?.trim() || request?.headers?.get?.("x-forwarded-for")?.split(",")[0]?.trim() || "",
				ua: request?.headers?.get?.("user-agent") || "",
				referrer: request?.headers?.get?.("referer") || ""
			}) || "/" };
		} catch {
			return { dest: "/" };
		}
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=_code-LFFX9fdS.js.map