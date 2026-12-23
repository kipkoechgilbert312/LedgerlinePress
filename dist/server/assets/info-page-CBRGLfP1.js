import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { r as money } from "./format-DzK16rZA.js";
import { n as SiteFrame } from "./site-frame-BiKwL-BA.js";
import { t as renderMarkdownSafe } from "./markdown-safe-gCjHGnV5.js";
//#region src/components/info-page.tsx
var import_jsx_runtime = require_jsx_runtime();
function InfoPage({ data, showRates }) {
	const rates = data.chrome?.rates;
	const html = renderMarkdownSafe(data.body || "");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome: data.chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			className: "mx-auto max-w-3xl px-4 py-8 sm:px-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-3xl text-ink sm:text-4xl lg:text-5xl",
					children: data.title
				}),
				data.summary ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-base leading-relaxed text-mute",
					children: data.summary
				}) : null,
				html ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "prose prose-slate mt-8 max-w-none prose-headings:font-serif prose-a:text-claret",
					dangerouslySetInnerHTML: { __html: html }
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-8 text-sm text-mute",
					children: "This page is managed in the staff desk (CMS). Add title, summary and body there."
				}),
				showRates && rates ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-10 border-t border-line pt-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-serif text-2xl",
							children: "What the desk pays now"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 text-sm text-mute",
							children: [
								"Amounts are in ",
								rates.currency,
								". Administrators can change them."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
							className: "mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-line bg-card p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
										className: "text-xs font-semibold uppercase tracking-widest text-mute",
										children: "Approved story"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
										className: "mt-1 font-serif text-2xl tabular-nums",
										children: money(rates.post, rates.currency)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-line bg-card p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
										className: "text-xs font-semibold uppercase tracking-widest text-mute",
										children: "Unique read"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
										className: "mt-1 font-serif text-2xl tabular-nums",
										children: money(rates.view, rates.currency)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-line bg-card p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
										className: "text-xs font-semibold uppercase tracking-widest text-mute",
										children: "Like"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
										className: "mt-1 font-serif text-2xl tabular-nums",
										children: money(rates.like, rates.currency)
									})]
								})
							]
						})
					]
				}) : null
			]
		})
	});
}
//#endregion
export { InfoPage as t };

//# sourceMappingURL=info-page-CBRGLfP1.js.map