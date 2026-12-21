import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { C as trendingSearchQueriesFn, x as subscribeSeoEmailFn } from "./seo-revenue-suite-function-B5z_tZY7.js";
import { t as Route } from "./_slug-Bo0IuFsB.js";
import { n as SiteFrame } from "./site-frame-CBnJNGNe.js";
//#region src/components/email-capture-box.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function EmailCaptureBox({ sourcePage = "/" }) {
	const [email, setEmail] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border border-line bg-card p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-semibold text-ink",
				children: "Get the LedgerlinePress briefing"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-mute mt-1",
				children: "Top stories and local updates by email. Free."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-3 flex flex-wrap gap-2",
				onSubmit: (e) => {
					e.preventDefault();
					subscribeSeoEmailFn({ data: {
						email,
						sourcePage
					} }).then((r) => setMsg(r.message)).catch((err) => setMsg(err instanceof Error ? err.message : "Failed"));
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: inputClass + " min-w-[12rem] flex-1",
					type: "email",
					required: true,
					placeholder: "you@email.com",
					value: email,
					onChange: (e) => setEmail(e.target.value)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "submit",
					className: btnClass + " bg-claret text-white",
					children: "Subscribe"
				})]
			}),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-xs text-mute",
				children: msg
			}) : null
		]
	});
}
//#endregion
//#region src/components/trending-queries-widget.tsx
function TrendingQueriesWidget() {
	const [rows, setRows] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		trendingSearchQueriesFn().then((r) => setRows(r)).catch(() => setRows([]));
	}, []);
	if (!rows.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border border-line p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm font-semibold",
			children: "People are searching for"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-2 flex flex-wrap gap-2",
			children: rows.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/search",
				search: { q: r.query },
				className: "inline-block rounded-full border border-line bg-paper px-3 py-1 text-xs text-claret",
				children: r.query
			}) }, i))
		})]
	});
}
//#endregion
//#region src/routes/local/$slug.tsx?tsr-split=component
function LocalLanding() {
	const page = Route.useLoaderData();
	if (!page) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-2xl px-4 py-16 text-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-serif text-2xl",
			children: "Page not found"
		})
	}) });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "mx-auto max-w-2xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs font-semibold uppercase tracking-wider text-claret",
				children: ["Local · ", page.county]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-serif text-3xl text-ink",
				children: page.h1 || page.title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-mute",
				children: page.meta_description
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "story-body mt-6",
				dangerouslySetInnerHTML: { __html: page.body_html }
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-10 space-y-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmailCaptureBox, { sourcePage: `/local/${page.slug}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingQueriesWidget, {})]
			})
		]
	}) });
}
//#endregion
export { LocalLanding as component };

//# sourceMappingURL=_slug-DFS5-oIB.js.map