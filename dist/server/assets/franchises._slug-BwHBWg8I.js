import "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as Route } from "./franchises._slug-Cf2k_yiW.js";
import { n as SiteFrame } from "./site-frame-p84fnHUG.js";
require_react();
var import_jsx_runtime = require_jsx_runtime();
function StoryCards({ stories }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "space-y-4",
		children: stories.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
			href: `/story/${s.slug}`,
			className: "flex gap-3 rounded-2xl bg-white p-3 text-neutral-900 no-underline shadow",
			children: [s.image ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: s.image,
				alt: "",
				loading: "lazy",
				className: "h-24 w-24 shrink-0 rounded-xl object-cover"
			}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "min-w-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block font-serif text-lg font-bold leading-snug",
						children: s.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs font-bold",
						style: { color: s.accent },
						children: s.franchise
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "line-clamp-2 text-sm text-neutral-600",
						children: s.dek
					})
				]
			})]
		}) }, s.slug))
	});
}
//#endregion
//#region src/routes/franchises.$slug.tsx?tsr-split=component
function FranchisePage() {
	const { franchise: f, stories } = Route.useLoaderData();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-3xl px-3 py-6",
		children: f ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "mb-6 rounded-3xl p-7 text-white",
			style: { background: f.accent },
			children: [
				f.cover ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: f.cover,
					alt: "",
					className: "mb-4 aspect-video w-full rounded-2xl object-cover"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-4xl",
					children: f.icon
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-4xl font-bold",
					children: f.name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-white/90",
					children: f.description
				})
			]
		}), stories.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryCards, { stories }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "The first story is on its way." })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "This series is not available." })
	}) });
}
//#endregion
export { FranchisePage as component };

//# sourceMappingURL=franchises._slug-BwHBWg8I.js.map