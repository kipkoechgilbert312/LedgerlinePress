import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as Route } from "./_slug-ZuJ4c5_L.js";
import { n as SiteFrame } from "./site-frame-CN0PBM7G.js";
//#region src/routes/classifieds/$slug.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
function ClassifiedDetail() {
	const { chrome, listing } = Route.useLoaderData();
	if (!listing) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "py-12 text-center text-mute",
			children: "Listing not found."
		})
	});
	let images = [];
	try {
		images = JSON.parse(listing.image_urls || "[]");
	} catch {
		images = [];
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			className: "mx-auto max-w-3xl px-3 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/classifieds",
					className: "text-sm text-claret",
					children: "← Classifieds"
				}),
				listing.featured ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ml-3 rounded bg-claret/10 px-2 py-0.5 text-xs font-semibold text-claret",
					children: "Featured"
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-3 font-serif text-3xl text-ink",
					children: listing.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-sm text-mute",
					children: [
						listing.city || "Kenya",
						" · ",
						listing.category_name || "",
						" · ",
						listing.views,
						" views"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 font-serif text-2xl text-claret",
					children: listing.price_cents > 0 ? `KSh ${(listing.price_cents / 100).toLocaleString()}` : "Contact for price"
				}),
				images[0] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: images[0],
					alt: "",
					className: "mt-4 max-h-96 w-full rounded-xl object-cover"
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "prose mt-6 whitespace-pre-wrap text-ink",
					children: listing.body_md
				}),
				listing.phone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-6 rounded-lg border border-line bg-card p-4 text-sm",
					children: ["Contact: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						className: "font-semibold text-claret",
						href: `tel:${listing.phone}`,
						children: listing.phone
					})]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-xs text-mute",
					children: "Meet safely. Ledgerline does not handle the transaction."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/how-it-works/$key",
						params: { key: "classifieds" },
						className: "inline-flex text-sm font-semibold text-claret underline",
						children: "Click here to read how classifieds work →"
					})
				})
			]
		})
	});
}
//#endregion
export { ClassifiedDetail as component };

//# sourceMappingURL=_slug-DAfttQgQ.js.map