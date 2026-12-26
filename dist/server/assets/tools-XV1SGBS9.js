import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { n as SiteFrame } from "./site-frame-DTUROOhF.js";
import { t as PageAd } from "./page-ad-pyF5nFXv.js";
import { n as SECTIONS } from "./brand-labels-HePhYVPK.js";
//#region src/routes/tools.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
var TOOLS = [
	{
		id: "paye",
		title: "PAYE / net salary estimate",
		blurb: "Estimate take-home pay after statutory deductions."
	},
	{
		id: "loan",
		title: "Loan repayment",
		blurb: "Monthly repayment and total interest on a fixed loan."
	},
	{
		id: "savings",
		title: "Savings goal",
		blurb: "How long to reach a target with regular deposits."
	},
	{
		id: "margin",
		title: "Business margin",
		blurb: "Gross margin and markup from cost and selling price."
	},
	{
		id: "convert",
		title: "Unit conversion",
		blurb: "Common length, weight, and volume conversions."
	}
];
function KenyaToolsPage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, {
				pageKey: "tools",
				className: "mb-4"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold uppercase tracking-widest text-claret",
				children: "LedgerlinePress"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-1 font-serif text-3xl text-ink",
				children: SECTIONS.kenyaTools.name
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-mute",
				children: SECTIONS.kenyaTools.description
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-8 space-y-3",
				children: TOOLS.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "rounded-2xl border border-line bg-white p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-semibold text-ink",
							children: t.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-mute",
							children: t.blurb
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-xs text-mute",
							children: "Interactive calculators can be expanded here; premium spreadsheet packs sell via StudyHub / Resource Store."
						})
					]
				}, t.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 flex flex-wrap gap-3 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/courses",
					className: "text-claret underline",
					children: "StudyHub resources"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/promote",
					className: "text-claret underline",
					children: "Sponsor a tool"
				})]
			})
		]
	}) });
}
//#endregion
export { KenyaToolsPage as component };

//# sourceMappingURL=tools-XV1SGBS9.js.map