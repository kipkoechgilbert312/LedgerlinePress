import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as Route } from "./_spaceSlug-DmHA1JAk.js";
import { n as SiteFrame } from "./site-frame-B5nxQ-na.js";
//#region src/routes/spaces/$spaceSlug.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
var SplitComponent = function SpacePage() {
	const { chrome, data } = Route.useLoaderData();
	if (!data?.space) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "py-16 text-center",
			children: "Not found"
		})
	});
	const { space, services } = data;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-4xl px-4 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-2xl text-claret",
					children: space.displayName
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-mute",
					children: space.tagline
				}),
				space.aboutMd ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6 whitespace-pre-wrap",
					children: space.aboutMd
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-10 font-semibold",
					children: "Services"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4 grid gap-4 sm:grid-cols-2",
					children: services.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/spaces/$spaceSlug/$serviceSlug",
						params: {
							spaceSlug: space.slug,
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

//# sourceMappingURL=_spaceSlug-D7Ahgkhc.js.map