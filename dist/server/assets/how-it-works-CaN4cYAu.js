import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as Route } from "./how-it-works-BaBElLH1.js";
import { n as SiteFrame } from "./site-frame-D__CayXT.js";
//#region src/routes/how-it-works/index.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
function HowIndex() {
	const { chrome, terms } = Route.useLoaderData();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-3xl px-3 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-3xl text-claret",
					children: "How it works"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-mute",
					children: "Clear guides for every feature. LedgerlinePress can update these anytime."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-4 rounded-xl border border-claret/30 bg-claret/5 p-4 text-sm",
					children: [
						"Pick a guide below, read how it works, then",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/join",
							className: "font-semibold text-claret underline",
							children: "register"
						}),
						" ",
						"or",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/login",
							className: "font-semibold text-claret underline",
							children: "sign in"
						}),
						" ",
						"to continue with that service."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-6 space-y-3",
					children: (terms || []).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-xl border border-line bg-card p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/how-it-works/$key",
							params: { key: t.feature_key },
							className: "font-semibold text-claret",
							children: t.title
						}), t.summary ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-mute",
							children: t.summary
						}) : null]
					}, t.feature_key))
				})
			]
		})
	});
}
//#endregion
export { HowIndex as component };

//# sourceMappingURL=how-it-works-CaN4cYAu.js.map