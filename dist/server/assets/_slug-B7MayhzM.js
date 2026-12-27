import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as Route } from "./_slug-C2fAebi5.js";
import { n as SiteFrame } from "./site-frame-jx8NcRg8.js";
import { t as ServiceOrderView } from "./service-order-view-14ec0nZB.js";
//#region src/routes/services/$slug.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
function ServiceRoute() {
	const { service, chrome } = Route.useLoaderData();
	if (!service) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-2xl px-5 py-24 text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-4xl text-slate-950",
					children: "This service is not available"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-slate-600",
					children: "It may have been updated or withdrawn."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/services",
					className: "mt-6 inline-block font-semibold text-rose-700",
					children: "See all services →"
				})
			]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ServiceOrderView, {
		service,
		chrome
	});
}
//#endregion
export { ServiceRoute as component };

//# sourceMappingURL=_slug-B7MayhzM.js.map