import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as siteControlsPublicFn } from "./site-controls-function-B6kedJ5J.js";
//#region src/components/dashboard-lock-banner.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
/** Banner when a dashboard is view-only */
function DashboardLockBanner({ dashboardKey }) {
	const [locked, setLocked] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		siteControlsPublicFn().then((c) => {
			if (c.allDashboardsDisabled) setLocked(true);
			else if ((c.disabledDashboards || []).map((k) => k.toLowerCase()).includes(dashboardKey.toLowerCase())) setLocked(true);
		}).catch(() => null);
	}, [dashboardKey]);
	if (!locked) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950",
		children: [
			"This dashboard is ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "view-only" }),
			". LedgerlinePress has disabled actions here. You can browse but not submit changes."
		]
	});
}
//#endregion
//#region src/components/dashboard-shell.tsx
function DashboardShell({ title, subtitle, backHref, backLabel = "Back", tabs, activeTab, onTab, actions, dashboardKey, children, brand = "Ledgerline", sidebarItems }) {
	const hasSidebar = sidebarItems && sidebarItems.length > 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "ll-role-dash min-h-[70vh] bg-[#f5f8fa] text-[#181c32]",
		style: { contentVisibility: "auto" },
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: hasSidebar ? "mx-auto flex max-w-7xl gap-0 px-0 pb-16 pt-0 sm:px-0" : "mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6",
			children: [hasSidebar ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "hidden w-[220px] shrink-0 border-r border-[#eff2f5] bg-[#0b0c10] text-[#a1a5b7] lg:block",
				style: { minHeight: "70vh" },
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 px-4 pb-4 pt-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "flex h-8 w-8 items-center justify-center rounded-md bg-[#7f1733] text-sm font-bold text-white",
						children: "L"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "truncate text-sm font-bold tracking-tight text-[#f1f1f4]",
						children: brand
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					className: "space-y-0.5 px-2 pb-6",
					children: sidebarItems.map((item) => {
						const on = activeTab === item.id;
						const inner = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "flex w-full items-center rounded-lg px-3 py-2.5 text-xs font-semibold transition " + (on ? "bg-[#7f1733] text-white" : "text-[#a1a5b7] hover:bg-white/5 hover:text-[#f1f1f4]"),
							children: item.label
						});
						if (item.href) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: item.href,
							className: "block no-underline",
							children: inner
						}, item.id);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "w-full text-left",
							onClick: () => onTab?.(item.id),
							children: inner
						}, item.id);
					})
				})]
			}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: hasSidebar ? "min-w-0 flex-1 px-4 pt-6 sm:px-6" : "",
				children: [
					dashboardKey ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardLockBanner, { dashboardKey }) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: "overflow-hidden rounded-xl border border-[#eff2f5] bg-white shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-start justify-between gap-4 px-5 py-5 sm:px-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [
									backHref ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
										to: backHref,
										className: "text-[11px] font-semibold uppercase tracking-wider text-[#7f1733] hover:underline",
										children: ["← ", backLabel]
									}) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
										className: "mt-1 text-2xl font-bold tracking-tight text-[#181c32] sm:text-[1.65rem]",
										children: title
									}),
									subtitle ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 max-w-xl text-sm leading-relaxed text-[#7e8299]",
										children: subtitle
									}) : null
								]
							}), actions ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex shrink-0 flex-wrap items-center gap-2",
								children: actions
							}) : null]
						}), tabs && tabs.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
							className: "flex gap-1 overflow-x-auto border-t border-[#eff2f5] bg-[#f9fafb] px-3 py-2 sm:px-5",
							"aria-label": "Dashboard sections",
							children: tabs.map((t) => {
								const on = activeTab === t.id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => onTab?.(t.id),
									className: "shrink-0 rounded-lg px-3.5 py-2 text-xs font-semibold transition " + (on ? "bg-[#7f1733] text-white shadow-sm" : "bg-transparent text-[#7e8299] hover:bg-white hover:text-[#181c32]"),
									children: t.label
								}, t.id);
							})
						}) : null]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-5 space-y-4",
						children
					})
				]
			})]
		})
	});
}
function DashCard({ title, description, children, className = "" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "overflow-hidden rounded-xl border border-[#eff2f5] bg-white shadow-sm " + className,
		children: [title || description ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "border-b border-[#eff2f5] px-5 py-4",
			children: [title ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-base font-bold text-[#181c32]",
				children: title
			}) : null, description ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-0.5 text-sm text-[#7e8299]",
				children: description
			}) : null]
		}) : null, children ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "px-5 py-4 " + (title || description ? "" : ""),
			children
		}) : null]
	});
}
function DashStat({ label, value, hint, tone = "default" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border border-[#eff2f5] bg-white px-4 py-4 text-center shadow-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[10px] font-semibold uppercase tracking-widest text-[#a1a5b7]",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-2xl font-bold " + (tone === "success" ? "text-emerald-700" : tone === "warn" ? "text-amber-700" : tone === "info" ? "text-sky-700" : "text-[#7f1733]"),
				children: value
			}),
			hint ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-0.5 text-[11px] text-[#7e8299]",
				children: hint
			}) : null
		]
	});
}
//#endregion
export { DashStat as n, DashboardShell as r, DashCard as t };

//# sourceMappingURL=dashboard-shell-BDQ783Pr.js.map