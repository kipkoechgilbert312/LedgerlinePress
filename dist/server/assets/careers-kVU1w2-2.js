import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as Route } from "./careers-XJtOnB30.js";
import { n as SiteFrame } from "./site-frame-CbKK8XgV.js";
import { t as PageAd } from "./page-ad-Dzkze9hR.js";
//#region src/routes/careers/index.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
function CareersPage() {
	const { chrome, positions, terms } = Route.useLoaderData();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-3xl px-3 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, {
					pageKey: "careers",
					className: "mb-4"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-6 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold",
						children: "LedgerlinePress notice"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1",
						children: "Never pay any money to get shortlisted or get employed. Report fee requests to LedgerlinePress."
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-3xl text-claret",
					children: "Careers"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-sm text-mute",
					children: [
						"Work with our team on predictions, classifieds, courses, and more. This is different from the public",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/jobs",
							className: "text-claret underline",
							children: "Jobs"
						}),
						" board for employers."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/how-it-works/$key",
						params: { key: "career" },
						className: "inline-flex rounded-lg border border-claret/40 bg-claret/5 px-3 py-1.5 text-sm font-semibold text-claret",
						children: "Click here to read how it works →"
					})
				}),
				terms?.summary ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 rounded-lg border border-line bg-card px-3 py-2 text-sm text-mute",
					children: terms?.summary
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-8 space-y-4",
					children: [(positions || []).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "rounded-xl border border-line bg-card p-4 hover:border-claret/40",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-start justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-semibold text-ink",
									children: p.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-mute",
									children: [
										p.department,
										" · ",
										p.location,
										" · ",
										p.employment_type
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm text-mute",
									children: p.summary
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/careers/$slug",
								params: { slug: p.slug },
								className: "shrink-0 rounded-lg bg-claret px-3 py-2 text-sm font-semibold text-paper",
								children: "View & apply"
							})]
						})
					}, p.id)), !positions?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-mute",
						children: "No open positions right now."
					}) : null]
				})
			]
		})
	});
}
//#endregion
export { CareersPage as component };

//# sourceMappingURL=careers-kVU1w2-2.js.map