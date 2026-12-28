import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as Route } from "./cover-letter-CZhoKPb1.js";
import { n as SiteFrame } from "./site-frame-D0QoDXXK.js";
import { t as ServiceOrderView } from "./service-order-view-D0vGSQuy.js";
//#region src/routes/services/cover-letter.tsx?tsr-split=component
/** Cover letter ordering page. The product, copy and price are managed in the admin. */
var import_jsx_runtime = require_jsx_runtime();
function CoverLetterRoute() {
	const { service, chrome } = Route.useLoaderData();
	if (!service) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-2xl px-5 py-24 text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-4xl text-slate-950",
					children: "Cover letters are not available right now"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-slate-600",
					children: "Please check back soon."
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
		service: {
			...service,
			allowAttachments: false
		},
		chrome
	});
}
//#endregion
export { CoverLetterRoute as component };

//# sourceMappingURL=cover-letter-DgcnHDo0.js.map