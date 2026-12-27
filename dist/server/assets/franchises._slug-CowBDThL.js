import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as Route } from "./franchises._slug-CoQgLaRP.js";
import { n as SiteFrame } from "./site-frame-D4MCkFM0.js";
import { n as StoryCards } from "./franchise-ui-Clq3EBpI.js";
//#region src/routes/franchises.$slug.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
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

//# sourceMappingURL=franchises._slug-CowBDThL.js.map