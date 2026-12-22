import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass } from "./ui-DouVoCoB.js";
import { l as recordServiceClickFn } from "./spaces-function-ZQoWwIOv.js";
import { t as Route } from "./_spaceSlug._serviceSlug-BXixKpl9.js";
import { n as SiteFrame } from "./site-frame-D6kHQdLt.js";
import { t as ShareButtons } from "./share-buttons-DBfVb2OK.js";
//#region src/routes/spaces/$spaceSlug.$serviceSlug.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
var SplitComponent = function ServicePage() {
	const { chrome, data } = Route.useLoaderData();
	if (!data?.service) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "py-16 text-center",
			children: ["Not found. ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/spaces",
				children: "Browse"
			})]
		})
	});
	const { service: s, space } = data;
	const track = (type) => {
		recordServiceClickFn({ data: {
			serviceId: s.id,
			type
		} });
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			className: "mx-auto max-w-3xl px-4 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-3xl text-claret",
					children: s.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-mute",
					children: ["by ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/spaces/$spaceSlug",
						params: { spaceSlug: s.spaceSlug || "" },
						className: "text-claret underline",
						children: s.spaceName
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShareButtons, {
						url: typeof window !== "undefined" ? window.location.href : "",
						title: s.title,
						entityType: "service",
						entityId: s.id
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-xl font-semibold",
					children: s.priceLabel || (s.priceCents ? `KES ${(s.priceCents / 100).toLocaleString()}` : "Contact for quote")
				}),
				s.summary ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-6 text-lg",
					children: s.summary
				}) : null,
				s.bodyMd ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6 whitespace-pre-wrap",
					children: s.bodyMd
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-10 rounded-xl border border-line bg-card p-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "Contact"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 flex flex-wrap gap-3",
						children: [space.phone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: `tel:${space.phone}`,
							className: btnClass,
							onClick: () => track("enquiry"),
							children: ["Call ", space.phone]
						}) : null, space.email ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: `mailto:${space.email}`,
							className: btnClass,
							onClick: () => track("enquiry"),
							children: "Email"
						}) : null]
					})]
				})
			]
		})
	});
};
//#endregion
export { SplitComponent as component };

//# sourceMappingURL=_spaceSlug._serviceSlug-0ZiMN6VB.js.map