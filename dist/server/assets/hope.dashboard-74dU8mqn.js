import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass, r as areaClass } from "./ui-DouVoCoB.js";
import { a as hopeRetentionSummaryFn, c as myHopeDashboardFn, g as submitHopeVerificationFn, l as myHopeRetentionFn } from "./hope-stories-function-DjGvP_4I.js";
import { n as RedirectToSignIn, o as SignedIn, s as SignedOut } from "./gates-C4f8XkqO.js";
import { t as useDashData } from "./use-dash-data-Bo12uMDL.js";
import { n as DashStat, t as DashCard } from "./dashboard-shell-BDQ783Pr.js";
import { n as PayoutMethodCard, r as usePayout, t as StudioShell } from "./studio-shell-Dzq1bSRU.js";
import { t as ContentMonitorPanel } from "./content-monitor-panel-BTUV_00x.js";
import { n as RoleEnhancements, t as RoleEarningsPanel } from "./role-dashboard-kit-DvcQCP5i.js";
//#region src/components/hope-studio-shell.tsx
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
function HopeStudioShell(shellProps) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudioShell, {
		...shellProps,
		nav: NAV,
		subtitle: "Hope Stories Studio",
		shortName: "HS",
		fallbackName: "Contributor",
		verifiedLabel: "Verified contributor",
		actionLabel: "+ Share a story",
		onAction: () => shellProps.onTab("submit")
	});
}
//#endregion
//#region src/components/hope-retention-panel.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
function HopeRetentionPanel({ mode = "contributor" }) {
	const [days, setDays] = (0, import_react.useState)(30);
	const [data, setData] = (0, import_react.useState)(null);
	const [err, setErr] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		setLoading(true);
		(mode === "staff" ? hopeRetentionSummaryFn({ data: { days } }) : myHopeRetentionFn({ data: { days } })).then(setData).catch((e) => setErr(e instanceof Error ? e.message : "Unavailable")).finally(() => setLoading(false));
	}, [days, mode]);
	if (loading && !data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashCard, {
		title: "Reader retention",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-mute",
			children: "Loading retention…"
		})
	});
	if (err && !data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashCard, {
		title: "Reader retention",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-amber-900",
			children: err
		})
	});
	const isStaff = mode === "staff";
	const d1 = data?.d1ReturnRate;
	const d7 = data?.d7ReturnRate;
	const returnRate = data?.returnRate;
	const series = data?.series || [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DashCard, {
		title: "Reader retention",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mb-3 flex flex-wrap gap-2",
				children: [
					14,
					30,
					60
				].map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setDays(d),
					className: "rounded-full px-3 py-1 text-xs font-semibold " + (days === d ? "bg-claret text-white" : "border border-line bg-card text-mute"),
					children: [d, "d"]
				}, d))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 gap-3 sm:grid-cols-4",
				children: isStaff ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
						label: "Unique readers",
						value: data?.totals?.uniques ?? "—"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
						label: "Story views",
						value: data?.totals?.views ?? "—"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
						label: "D1 return %",
						value: d1 != null ? `${d1}%` : "—"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
						label: "D7 return %",
						value: d7 != null ? `${d7}%` : "—"
					})
				] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
						label: "Stories",
						value: data?.storyCount ?? "—"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
						label: "Unique readers",
						value: data?.readerUniques ?? "—"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
						label: "Returning",
						value: data?.returnReaders ?? "—"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
						label: "Return rate",
						value: returnRate != null ? `${returnRate}%` : "—"
					})
				] })
			}),
			series.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-[420px] text-left text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "text-mute",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-1 font-medium",
								children: "Day"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-1 font-medium",
								children: "Uniques"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-1 font-medium",
								children: "Views"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-1 font-medium",
								children: "Comments"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-1 font-medium",
								children: "Likes"
							})
						] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: series.slice(-14).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-t border-line/60",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-1.5",
								children: r.day
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-1.5",
								children: r.uniques
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-1.5",
								children: r.views
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-1.5",
								children: r.comments
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-1.5",
								children: r.likes
							})
						]
					}, r.day)) })]
				})
			}) : null,
			Array.isArray(data?.topStories) && data.topStories.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold uppercase tracking-wide text-mute",
					children: "Top stories"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-2 space-y-1 text-sm",
					children: data.topStories.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate",
							children: s.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "shrink-0 text-mute",
							children: [s.events, " events"]
						})]
					}, s.storyId))
				})]
			}) : null,
			Array.isArray(data?.stories) && data.stories.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold uppercase tracking-wide text-mute",
					children: "Your stories"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-2 space-y-1 text-sm",
					children: data.stories.slice(0, 8).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: `/hope/${s.id}`,
							className: "truncate text-claret hover:underline",
							children: s.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "shrink-0 text-mute",
							children: [
								s.views,
								"v · ",
								s.likes,
								"♥ · ",
								s.comments,
								"💬"
							]
						})]
					}, s.id))
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-[11px] text-mute",
				children: "Retention uses session visitor keys and genuine return days (D1 / D7). Run migration 0211_hope_moderation_retention.sql if tables are missing."
			})
		]
	});
}
//#endregion
//#region src/routes/hope.dashboard.tsx?tsr-split=component
/**
* Hope Stories contributor dashboard — separate from author & reporter desks.
*/
function HopeDashboard() {
	const [tab, setTab] = (0, import_react.useState)("overview");
	const { data: loaded, error: loadError, reload } = useDashData("hope", () => myHopeDashboardFn());
	const payout = usePayout();
	const [error, setError] = (0, import_react.useState)("");
	const [fullName, setFullName] = (0, import_react.useState)("");
	const [idUrl, setIdUrl] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	const data = loaded || {};
	const ready = Boolean(loaded);
	const stories = Array.isArray(data.stories) ? data.stories : data.posts || [];
	const earningsOn = Boolean(data.earningsAllowed || data.settings?.earningsEnabled);
	const currency = data.currency || "KES";
	const shellTab = tab === "verify" ? "profile" : tab === "grow" ? "withdraw" : tab === "stories" ? "stories" : tab;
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
		else if (id === "withdraw") setTab("grow");
		else if (id === "profile") setTab("verify");
		else setTab(id);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HopeStudioShell, {
		active: shellTab,
		onTab: onShellTab,
		welcomeName: data.displayName || data.profile?.displayName || data.profile?.name || data.handle || "Contributor",
		verified: Boolean(data.verified),
		statusLabel: !ready ? "Member" : data.verified ? "Verified" : data.verificationStatus || "Pending verification",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-4",
			children: [
				msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-950",
					children: msg
				}) : null,
				error || loadError ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-800",
					children: [
						error || loadError,
						" ",
						loadError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "font-semibold underline",
							onClick: () => void reload(),
							children: "Retry"
						}) : null,
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/register/hope",
							className: "underline",
							children: "Register for Hope"
						})
					]
				}) : null,
				data.banned ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-red-700",
					children: "Account restricted on Hope Stories"
				}) : null,
				tab === "overview" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-3 sm:grid-cols-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
								label: "Stories",
								value: ready ? stories.length : "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
								label: "Views",
								value: data.stats?.views ?? "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
								label: "Likes",
								value: data.stats?.likes ?? "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
								label: "Comments",
								value: data.stats?.comments ?? "—",
								hint: ready ? `Shares ${data.stats?.shares ?? 0}` : void 0
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/hope/new",
								className: btnClass + " bg-claret text-sm text-white",
								children: "New hope story"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/hope",
								className: btnClass + " text-sm",
								children: "Hope home"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnClass + " text-sm",
								onClick: () => setTab("verify"),
								children: "Verification"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnClass + " text-sm",
								onClick: () => setTab("grow"),
								children: "Payout method"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleEnhancements, {
						title: "Strengthen your Hope presence",
						items: [
							{
								label: "Verified identity",
								done: Boolean(data.verified)
							},
							{
								label: "Post at least one hope story",
								done: stories.length >= 1,
								href: "/hope/new"
							},
							{
								label: "Add a payout method",
								done: payout.saved
							},
							{
								label: "Earnings enabled by LedgerlinePress",
								done: earningsOn
							}
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashCard, {
						title: "Recent stories",
						description: "Latest submissions and their review status.",
						children: stories.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-mute",
							children: ready ? "No stories yet." : ""
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "divide-y divide-line text-sm",
							children: stories.slice(0, 5).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex flex-wrap items-center justify-between gap-2 py-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium text-ink",
									children: s.title || "Untitled"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs uppercase tracking-wide text-mute",
									children: s.status || "draft"
								})]
							}, s.id || s.slug))
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HopeRetentionPanel, { mode: "contributor" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContentMonitorPanel, {
						title: "Hope engagement",
						contentType: "hope"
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
				tab === "grow" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PayoutMethodCard, { payout }) : null
			]
		})
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignedOut, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RedirectToSignIn, { to: "/login/hope" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignedIn, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HopeDashboard, {}) })] });
//#endregion
export { SplitComponent as component };

//# sourceMappingURL=hope.dashboard-74dU8mqn.js.map