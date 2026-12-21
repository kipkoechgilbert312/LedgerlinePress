import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as hopePolicyFn } from "./hope-stories-function-CJhZS5cV.js";
import { t as Route } from "./hope.policy._slug-CYzSiVPh.js";
import { n as HopeNav, t as HopeFooter } from "./hope-chrome-CEH-MO88.js";
//#region src/routes/hope.policy.$slug.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ALIASES = {
	terms: "terms",
	privacy: "privacy",
	guidelines: "guidelines",
	safety: "safety",
	faq: "faq",
	cookies: "cookies",
	contact: "contact",
	about: "about",
	monetization: "monetization"
};
function HopePolicyPage() {
	const { slug: raw } = Route.useParams();
	const slug = ALIASES[raw] || raw;
	const [title, setTitle] = (0, import_react.useState)("Hope Stories");
	const [md, setMd] = (0, import_react.useState)("Loading…");
	const [pages, setPages] = (0, import_react.useState)([]);
	const [error, setError] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		hopePolicyFn({ data: { slug } }).then((r) => {
			setTitle(r.title);
			setMd(r.markdown);
			setPages(r.pages || []);
		}).catch((e) => setError(e instanceof Error ? e.message : "Not found"));
	}, [slug]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "min-h-screen bg-paper text-ink",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-3xl px-4 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/hope",
					className: "text-sm text-claret",
					children: "← Hope Stories"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HopeNav, {})
				}),
				error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-8 text-red-700",
					children: error
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-6 font-display text-2xl font-semibold md:text-3xl",
						children: title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "prose mt-6 max-w-none whitespace-pre-wrap text-sm leading-relaxed",
						children: md
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
						className: "mt-10 rounded-xl border border-line bg-card p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold uppercase tracking-wide text-mute",
							children: "Also in Hope Stories"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-2 flex flex-wrap gap-2 text-sm",
							children: pages.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: `/hope/${p.slug}`,
								className: p.slug === slug ? "rounded-full bg-claret px-3 py-1 text-white" : "rounded-full border border-line px-3 py-1 hover:border-claret",
								children: p.title
							}) }, p.slug))
						})]
					})
				] })
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HopeFooter, {})]
	});
}
//#endregion
export { HopePolicyPage as component };

//# sourceMappingURL=hope.policy._slug-CCPSOiSj.js.map