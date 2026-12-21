import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass, r as areaClass } from "./ui-DouVoCoB.js";
import { d as submitHopeVerificationFn, s as myHopeDashboardFn } from "./hope-stories-function-CJhZS5cV.js";
import { n as RedirectToSignIn, o as SignedIn, s as SignedOut, t as DashboardSignOutButton } from "./gates-zGuhkLqV.js";
import { n as readDashCache, t as dashCacheKey } from "./dashboard-cache-JUQ_uebt.js";
import { t as DashCard } from "./dashboard-shell-CduUAAOp.js";
import { t as ContentMonitorPanel } from "./content-monitor-panel-VOdyGySW.js";
import { i as RoleQuickActions, n as RoleEarningsPanel, r as RoleEnhancements, t as RoleActivityGrid } from "./role-dashboard-kit-CsYvnzkp.js";
//#region src/components/hope-studio-shell.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var NAV = [
	{
		id: "overview",
		label: "Dashboard",
		icon: "▦"
	},
	{
		id: "submit",
		label: "Share a story",
		icon: "✎"
	},
	{
		id: "stories",
		label: "My stories",
		icon: "☰"
	},
	{
		id: "media",
		label: "Media",
		icon: "🖼"
	},
	{
		id: "feedback",
		label: "Editorial notes",
		icon: "💬"
	},
	{
		id: "earnings",
		label: "Earnings",
		icon: "◈"
	},
	{
		id: "withdraw",
		label: "Withdrawals",
		icon: "↓"
	},
	{
		id: "profile",
		label: "Profile",
		icon: "☺"
	},
	{
		id: "guidelines",
		label: "Guidelines",
		icon: "📖"
	}
];
function HopeStudioShell({ active, onTab, children, welcomeName, verified, statusLabel }) {
	const [collapsed, setCollapsed] = (0, import_react.useState)(false);
	const [mobileOpen, setMobileOpen] = (0, import_react.useState)(false);
	const btn = (item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		title: item.label,
		onClick: () => {
			onTab(item.id);
			setMobileOpen(false);
		},
		className: "flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm transition " + (active === item.id ? "bg-rose-500/25 font-semibold text-white" : "text-slate-300 hover:bg-white/5 hover:text-white"),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "w-5 shrink-0 text-center text-xs",
			children: item.icon
		}), !collapsed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "truncate",
			children: item.label
		}) : null]
	}, item.id);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-[80] flex bg-[#faf6f4]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "relative hidden shrink-0 flex-col bg-[#2a1518] text-slate-200 transition-all duration-200 md:flex " + (collapsed ? "w-[4.25rem]" : "w-60 lg:w-64"),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "border-b border-white/10 px-3 py-4",
					children: !collapsed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-serif text-lg font-semibold text-white",
						children: "Hope Stories"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-rose-200/80",
						children: "Contributor Studio"
					})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-center text-sm font-bold text-rose-300",
						children: "H"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					className: "flex-1 space-y-0.5 overflow-y-auto px-2 py-3",
					children: NAV.map(btn)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "border-t border-white/10 p-3",
					children: [
						!collapsed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "truncate text-sm font-semibold text-white",
								children: welcomeName || "Contributor"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-400",
								children: verified ? "Verified contributor" : statusLabel || "Pending verification"
							})]
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardSignOutButton, { className: "w-full rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/15" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setCollapsed((c) => !c),
							className: "mt-2 w-full rounded-lg px-2 py-1.5 text-[11px] text-slate-400 hover:bg-white/5 hover:text-white",
							children: collapsed ? "»" : "« Collapse"
						})
					]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex min-w-0 flex-1 flex-col overflow-hidden",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-rose-100 bg-white px-4 py-3 sm:px-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm md:hidden",
							onClick: () => setMobileOpen((o) => !o),
							children: "☰"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500",
							children: "Welcome,"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
							className: "text-lg font-bold text-slate-900 sm:text-xl",
							children: [welcomeName || "Contributor", verified ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-2 inline-flex rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-800 ring-1 ring-rose-100",
								children: "✓ Verified"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-2 inline-flex rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-100",
								children: statusLabel || "Pending"
							})]
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => onTab("submit"),
							className: "rounded-full bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white",
							children: "+ Share a story"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardSignOutButton, { className: "rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold" })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex gap-1 overflow-x-auto border-b border-rose-50 bg-white px-3 py-2 md:hidden [scrollbar-width:none]",
					children: NAV.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onTab(item.id),
						className: "shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold " + (active === item.id ? "bg-rose-800 text-white" : "bg-slate-100 text-slate-600"),
						children: item.label
					}, item.id))
				}),
				mobileOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "border-b border-slate-200 bg-[#2a1518] px-2 py-2 md:hidden",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardSignOutButton, { className: "w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white" })
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
					className: "min-h-0 flex-1 overflow-y-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mx-auto max-w-5xl px-4 py-5 sm:px-6",
						children
					})
				})
			]
		})]
	});
}
//#endregion
//#region src/routes/hope.dashboard.tsx?tsr-split=component
/**
* Hope Stories contributor dashboard — separate from author & reporter desks.
*/
function HopeDashboard() {
	const [tab, setTab] = (0, import_react.useState)("overview");
	const [data, setData] = (0, import_react.useState)(() => readDashCache(dashCacheKey("hope")) || null);
	const [error, setError] = (0, import_react.useState)("");
	const [fullName, setFullName] = (0, import_react.useState)("");
	const [idUrl, setIdUrl] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		myHopeDashboardFn().then(setData).catch((e) => setError(e instanceof Error ? e.message : "Sign in required"));
	}, []);
	if (error && !data) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-lg px-4 py-16 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-red-700",
			children: error
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/register/hope",
			className: "mt-4 inline-block text-claret underline",
			children: "Register for Hope"
		})]
	});
	if (!data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-lg px-4 py-12 text-center text-mute",
		children: "Loading Hope dashboard…"
	});
	const stories = Array.isArray(data.stories) ? data.stories : data.posts || [];
	const earningsOn = Boolean(data.earningsAllowed || data.settings?.earningsEnabled);
	const currency = data.currency || "KES";
	const shellTab = tab === "verify" || tab === "grow" ? "profile" : tab === "stories" ? "stories" : tab;
	function onShellTab(id) {
		if (id === "submit") {
			window.location.href = "/hope/new";
			return;
		}
		if (id === "guidelines") {
			window.location.href = "/hope/guidelines";
			return;
		}
		if (id === "media") setTab("stories");
		else if (id === "feedback") setTab("stories");
		else if (id === "withdraw") setTab("earnings");
		else if (id === "profile") setTab("verify");
		else setTab(id);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HopeStudioShell, {
		active: shellTab,
		onTab: onShellTab,
		welcomeName: data.displayName || data.profile?.displayName || "Contributor",
		verified: Boolean(data.verified),
		statusLabel: data.verified ? "Verified" : data.verificationStatus || "Pending verification",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContentMonitorPanel, {
					title: "Hope content",
					contentType: "hope"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/hope/new",
						className: btnClass + " bg-claret text-sm text-white no-underline",
						children: "Share a hope story"
					})
				}),
				msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-green-800",
					children: msg
				}) : null,
				tab === "overview" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleActivityGrid, { items: [
						{
							label: "Views",
							value: data.stats?.views ?? 0
						},
						{
							label: "Likes",
							value: data.stats?.likes ?? 0
						},
						{
							label: "Comments",
							value: data.stats?.comments ?? 0
						},
						{
							label: "Shares",
							value: data.stats?.shares ?? 0
						}
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContentMonitorPanel, {
						title: "Hope engagement",
						contentType: "hope"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DashCard, {
						title: "Your Hope space",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-mute",
								children: [
									"Status:",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: data.verified ? "Verified" : data.verificationStatus || "Unverified" }),
									earningsOn ? " · Earnings allowed by LedgerlinePress" : " · Earnings not enabled yet"
								]
							}),
							data.banned ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-red-700",
								children: "Account restricted on Hope Stories"
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-4",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleQuickActions, { actions: [
									{
										label: "New hope story",
										href: "/hope/new",
										primary: true
									},
									{
										label: "Guidelines",
										href: "/hope/guidelines"
									},
									{
										label: "Hope home",
										href: "/hope"
									}
								] })
							})
						]
					})
				] }) : null,
				tab === "stories" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashCard, {
					title: "Your hope stories",
					children: stories.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-mute",
						children: [
							"No stories yet.",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/hope/new",
								className: "text-claret underline",
								children: "Share your first"
							}),
							"."
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "divide-y divide-line",
						children: stories.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "py-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium",
								children: s.title || "Untitled"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-mute",
								children: s.status || "draft"
							})]
						}, s.id || s.slug))
					})
				}) : null,
				tab === "earnings" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleEarningsPanel, {
					enabled: earningsOn,
					currency,
					balanceCents: Number(data.balanceCents || data.earningsCents || 0),
					ledger: data.ledger || [],
					emptyHint: "Hope earnings stay off until LedgerlinePress enables hope_earnings and allows your profile. You can still publish stories."
				}) : null,
				tab === "verify" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DashCard, {
					title: "Verification",
					description: "Required for trusted Hope posting when the desk turns verification on.",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-mute",
						children: ["Current status: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: data.verified ? "Verified" : data.verificationStatus || "none" })]
					}), !data.verified ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-4 space-y-2",
						onSubmit: (e) => {
							e.preventDefault();
							submitHopeVerificationFn({ data: {
								fullName,
								idDocumentUrl: idUrl,
								proofNote: note
							} }).then((r) => setMsg(r.message || "Submitted for review")).catch((err) => setError(err instanceof Error ? err.message : "Failed"));
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass + " w-full",
								placeholder: "Full legal name",
								value: fullName,
								onChange: (e) => setFullName(e.target.value),
								required: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass + " w-full",
								placeholder: "ID / document image URL",
								value: idUrl,
								onChange: (e) => setIdUrl(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								className: areaClass + " w-full",
								placeholder: "How we can verify you",
								value: note,
								onChange: (e) => setNote(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: btnClass + " bg-claret text-white",
								children: "Submit verification"
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-green-800",
						children: "You are verified for Hope Stories."
					})]
				}) : null,
				tab === "grow" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleEnhancements, {
					title: "Strengthen your Hope presence",
					items: [
						{
							label: "Verified identity",
							done: Boolean(data.verified),
							href: void 0
						},
						{
							label: "Post at least one hope story",
							done: stories.length >= 1,
							href: "/hope/new"
						},
						{
							label: "Earnings enabled by LedgerlinePress",
							done: earningsOn
						},
						{
							label: "Read safety guidelines",
							done: false,
							href: "/hope/guidelines"
						}
					]
				}) : null
			]
		})
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignedOut, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RedirectToSignIn, { to: "/login/hope" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignedIn, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HopeDashboard, {}) })] });
//#endregion
export { SplitComponent as component };

//# sourceMappingURL=hope.dashboard-CeCaxDv8.js.map