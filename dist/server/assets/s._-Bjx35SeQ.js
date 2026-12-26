import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as Route } from "./s._-D1_Lhg8G.js";
import { n as SiteFrame } from "./site-frame-D__CayXT.js";
import { t as usePageHref } from "./use-page-href-B0Q-uCTy.js";
import { t as ShareButtons } from "./share-buttons-BB3ZyJ3b.js";
//#region src/routes/services/s.$.tsx?tsr-split=component
/**
* Programmatic SEO landing: /services/computer-repair or /services/computer-repair/nairobi
*/
var import_jsx_runtime = require_jsx_runtime();
function SeoLandingPage() {
	const pageUrl = usePageHref("");
	const { chrome, landing, services, slug } = Route.useLoaderData();
	if (!landing) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-2xl px-4 py-16 text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-xl font-semibold",
					children: "Page not found"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-mute",
					children: "This service guide is not published yet."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/spaces",
					className: "mt-4 inline-block text-claret underline",
					children: "Browse services"
				})
			]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			className: "mx-auto max-w-3xl px-4 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
					className: "text-sm text-mute",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/spaces",
							className: "hover:underline",
							children: "Services"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mx-1",
							children: "/"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: landing.h1 })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 font-serif text-3xl text-claret",
					children: landing.h1
				}),
				landing.locationLabel ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-mute",
					children: ["Area: ", landing.locationLabel]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShareButtons, {
						url: pageUrl || `/services/s/${slug}`,
						title: landing.title,
						entityType: "seo_landing",
						entityId: landing.id
					})
				}),
				landing.bodyMd ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "prose prose-neutral mt-6 max-w-none whitespace-pre-wrap",
					children: landing.bodyMd
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-10 text-lg font-semibold",
					children: "Matching services"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 grid gap-3 sm:grid-cols-2",
					children: [services.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/spaces/$spaceSlug/$serviceSlug",
						params: {
							spaceSlug: s.spaceSlug || "",
							serviceSlug: s.slug
						},
						className: "rounded-xl border border-line bg-card p-4 hover:border-claret/40",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-medium",
							children: s.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 line-clamp-2 text-sm text-mute",
							children: s.summary
						})]
					}, s.id)), !services.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-mute sm:col-span-2",
						children: "No live listings in this guide yet. Check back soon."
					}) : null]
				})
			]
		})
	});
}
//#endregion
export { SeoLandingPage as component };

//# sourceMappingURL=s._-Bjx35SeQ.js.map