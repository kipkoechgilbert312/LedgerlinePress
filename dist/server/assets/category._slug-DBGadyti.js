import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as Route } from "./category._slug-dz9s_OlX.js";
import { n as SiteFrame } from "./site-frame-D6kHQdLt.js";
//#region src/routes/spaces/category.$slug.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
var SplitComponent = function CategoryPage() {
	const { chrome, cat, children, result } = Route.useLoaderData();
	if (!cat) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "py-16 text-center",
			children: ["Category not found. ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/spaces",
				children: "Back"
			})]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-6xl px-4 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-2xl text-claret",
					children: cat.name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-mute",
					children: cat.description
				}),
				children.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4 flex flex-wrap gap-2",
					children: children.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/spaces/category/$slug",
						params: { slug: c.slug },
						className: "rounded-full border border-line px-3 py-1 text-sm",
						children: c.name
					}, c.id))
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
					children: result.services.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/spaces/$spaceSlug/$serviceSlug",
						params: {
							spaceSlug: s.spaceSlug || "",
							serviceSlug: s.slug
						},
						className: "rounded-xl border border-line bg-card p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "font-medium",
							children: s.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-mute line-clamp-2",
							children: s.summary
						})]
					}, s.id))
				})
			]
		})
	});
};
//#endregion
export { SplitComponent as component };

//# sourceMappingURL=category._slug-DBGadyti.js.map