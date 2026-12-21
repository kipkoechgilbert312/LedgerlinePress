import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass } from "./ui-DouVoCoB.js";
import { n as DashStat, t as DashCard } from "./dashboard-shell-CduUAAOp.js";
//#region src/components/role-dashboard-kit.tsx
var import_jsx_runtime = require_jsx_runtime();
function moneyFmt(cents, currency = "KES") {
	return `${((Number(cents) || 0) / 100).toLocaleString(void 0, {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	})} ${currency}`;
}
/** Activity / monitoring strip every role dashboard can use */
function RoleActivityGrid({ items }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid grid-cols-2 gap-3 sm:grid-cols-4",
		children: items.map((it) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
			label: it.label,
			value: it.value,
			hint: it.hint
		}, it.label))
	});
}
/** Earnings section — only meaningful content when LedgerlinePress admin has enabled payouts for this role */
function RoleEarningsPanel({ enabled, currency = "KES", balanceCents = 0, ledger = [], emptyHint = "Earnings for this role are controlled by LedgerlinePress admin. When enabled, credits appear here.", children }) {
	if (!enabled) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashCard, {
		title: "Earnings",
		description: "LedgerlinePress has not enabled earnings for your role yet. You can still publish and track activity.",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950",
			children: emptyHint
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DashCard, {
		title: "Earnings",
		description: "Credits under rates set by LedgerlinePress. Changing rates does not rewrite past lines.",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-2xl font-semibold text-ink",
				children: moneyFmt(balanceCents, currency)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-mute",
				children: "Available balance"
			}),
			children,
			ledger.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-4 divide-y divide-line text-sm",
				children: ledger.slice(0, 20).map((row, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex flex-wrap items-center justify-between gap-2 py-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium",
							children: row.kind || "credit"
						}),
						row.title ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-mute",
							children: [" · ", row.title]
						}) : null,
						row.createdOn ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-[11px] text-mute",
							children: row.createdOn
						}) : null
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-semibold",
						children: moneyFmt(Number(row.amount) || 0, currency)
					})]
				}, row.id || i))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-mute",
				children: "No credits yet — keep contributing."
			})
		]
	});
}
/** Enhancement / growth checklist unique per role */
function RoleEnhancements({ title = "Grow your work", items }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashCard, {
		title,
		description: "Track what improves reach, quality, and payouts when admin enables them.",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-y-2",
			children: items.map((it) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "flex flex-wrap items-start justify-between gap-2 rounded-xl border border-line bg-paper/80 px-3 py-2.5 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: it.done ? "text-green-700" : "text-ink",
					children: [it.done ? "✓ " : "○ ", it.label]
				}), it.hint ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mt-0.5 block text-[11px] text-mute",
					children: it.hint
				}) : null] }), it.href ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: it.href,
					className: "text-xs font-semibold text-claret hover:underline",
					children: "Open →"
				}) : null]
			}, it.label))
		})
	});
}
function RoleQuickActions({ actions }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex flex-wrap gap-2",
		children: actions.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: a.href,
			className: btnClass + " text-sm " + (a.primary ? "bg-claret text-white" : ""),
			children: a.label
		}, a.href + a.label))
	});
}
//#endregion
export { moneyFmt as a, RoleQuickActions as i, RoleEarningsPanel as n, RoleEnhancements as r, RoleActivityGrid as t };

//# sourceMappingURL=role-dashboard-kit-CsYvnzkp.js.map