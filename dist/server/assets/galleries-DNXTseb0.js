import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as Route } from "./galleries-DAtlt9fH.js";
import { n as SiteFrame } from "./site-frame-B55LzZUp.js";
//#region src/routes/galleries.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
function GalleriesIndex() {
	const { galleries, chrome } = Route.useLoaderData();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-4xl px-4 py-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-3xl font-semibold",
					children: "Galleries"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-mute",
					children: "Photo albums"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
					children: [(galleries || []).map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/gallery/$slug",
						params: { slug: g.slug },
						className: "overflow-hidden rounded-xl border border-line bg-card transition hover:border-claret/40",
						children: [g.coverImage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: g.coverImage,
							alt: "",
							className: "h-40 w-full object-cover"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex h-40 items-center justify-center bg-claret/10 text-3xl",
							children: "🖼"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-serif text-lg font-semibold",
								children: g.title
							}), g.description ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 line-clamp-2 text-xs text-mute",
								children: g.description
							}) : null]
						})]
					}, g.id)), !galleries?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-mute",
						children: "No galleries published yet."
					}) : null]
				})
			]
		})
	});
}
//#endregion
export { GalleriesIndex as component };

//# sourceMappingURL=galleries-DNXTseb0.js.map