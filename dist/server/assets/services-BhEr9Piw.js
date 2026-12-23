import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { r as money } from "./format-DzK16rZA.js";
import { t as Route } from "./services-DJHZ0hbq.js";
import { n as SiteFrame } from "./site-frame-BiKwL-BA.js";
import { t as PageAd } from "./page-ad-DjmYygA7.js";
//#region src/routes/services/index.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
function ServicesPage() {
	const { services, chrome } = Route.useLoaderData();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteFrame, {
		chrome,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, {
			pageKey: "services",
			className: "mx-auto max-w-4xl px-3 pt-3"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-4xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-4xl sm:text-5xl",
					children: "Premium services"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-mute",
					children: "Career and writing services managed by the desk. Preview where available; pay to unlock delivery or download."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-10 grid gap-6 sm:grid-cols-2",
					children: [services.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "flex flex-col border border-line bg-card p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold uppercase tracking-wider text-mute",
								children: s.category
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "mt-1 font-serif text-2xl",
								children: s.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 flex-1 text-sm text-mute",
								children: s.summary
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-4 font-serif text-2xl tabular-nums",
								children: money(s.priceCents, s.currency)
							}),
							s.deliveryNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-xs text-mute",
								children: s.deliveryNote
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: s.serviceType === "cv_builder" ? "/services/cv-builder" : "/services/$slug",
								params: s.serviceType === "cv_builder" ? void 0 : { slug: s.slug },
								className: "mt-4 inline-flex h-11 items-center justify-center bg-claret px-4 text-sm font-semibold text-paper",
								children: s.serviceType === "cv_builder" ? "Build your CV" : "Order"
							})
						]
					}, s.id)), !services.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-mute",
						children: "No services are published yet. Check back soon."
					}) : null]
				})
			]
		})]
	});
}
//#endregion
export { ServicesPage as component };

//# sourceMappingURL=services-BhEr9Piw.js.map