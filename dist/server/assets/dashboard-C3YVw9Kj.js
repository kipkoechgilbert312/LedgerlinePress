import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass, t as Field } from "./ui-DouVoCoB.js";
import { i as serviceKeyFromAuthEmail, t as isServiceAuthEmail } from "./service-identity-DhQDKQJF.js";
import { D as loadAuthorDashboardFn, O as loadDeskFn } from "./api-functions-DE0Frazk.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { n as navigateToResolvedDashboard } from "./resolve-dashboard-D-nlS_Ln.js";
import { t as useDashData } from "./use-dash-data-Bo12uMDL.js";
import { n as DashStat, t as DashCard } from "./dashboard-shell-Bx0Ny6hR.js";
import { n as PayoutMethodCard, r as usePayout, t as StudioShell } from "./studio-shell-BITXhZLj.js";
import { t as ContentMonitorPanel } from "./content-monitor-panel-7pSQ3em2.js";
import { n as RoleEnhancements } from "./role-dashboard-kit-Cu0tywjk.js";
//#region src/components/author-studio-shell.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
/**
* Full-page author workspace — sidebar only (no public site nav / bottom bar).
*/
var import_jsx_runtime = require_jsx_runtime();
var SIDEBAR = [
	{
		id: "overview",
		label: "Dashboard",
		icon: "▦"
	},
	{
		id: "portfolio",
		label: "My articles",
		icon: "☰"
	},
	{
		id: "feed",
		label: "Editorial feed",
		icon: "◎"
	},
	{
		id: "compose",
		label: "Submit news",
		icon: "✎"
	},
	{
		id: "analytics",
		label: "Analytics",
		icon: "▤"
	},
	{
		id: "tasks",
		label: "Assignments",
		icon: "☑"
	},
	{
		id: "messages",
		label: "Newsroom chat",
		icon: "💬"
	},
	{
		id: "earnings",
		label: "Earnings",
		icon: "◈"
	},
	{
		id: "payments",
		label: "Payout methods",
		icon: "💳"
	},
	{
		id: "payouts",
		label: "Payout history",
		icon: "↓"
	},
	{
		id: "profile",
		label: "Profile & verification",
		icon: "☺"
	}
];
function AuthorStudioShell({ active, onTab, children, welcomeName, verified }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudioShell, {
		nav: SIDEBAR,
		subtitle: "Author Studio",
		shortName: "AU",
		fallbackName: "Author",
		verifiedLabel: "Verified journalist",
		statusLabel: "Verification pending",
		actionLabel: "+ Submit news",
		onAction: () => onTab("compose"),
		active,
		onTab,
		welcomeName,
		verified,
		children
	});
}
function StudioStat({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
		label,
		value
	});
}
function PortfolioTabs({ value, onChange, counts }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-slate-50/80 p-1 text-sm font-semibold",
		children: [
			{
				id: "published",
				label: "Published"
			},
			{
				id: "review",
				label: "Under Review"
			},
			{
				id: "draft",
				label: "Drafts"
			},
			{
				id: "rejected",
				label: "Rejected"
			}
		].map((it) => {
			const n = counts?.[it.id];
			const active = value === it.id;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "rounded-lg px-3 py-2 transition " + (active ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200" : "text-slate-500 hover:text-slate-800"),
				onClick: () => onChange(it.id),
				children: [it.label, typeof n === "number" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ml-1.5 inline-flex min-w-[1.25rem] items-center justify-center rounded-full px-1.5 text-[11px] " + (active ? "bg-slate-900 text-white" : "bg-slate-200 text-slate-700"),
					children: n
				}) : null]
			}, it.id);
		})
	});
}
function statusBadge(status) {
	const st = String(status || "").toLowerCase();
	if (st === "published" || st === "approved" || st === "live") return "bg-emerald-50 text-emerald-800 ring-emerald-200";
	if (st === "pending" || st === "review" || st === "submitted" || st === "under_review") return "bg-amber-50 text-amber-900 ring-amber-200";
	if (st === "revision") return "bg-sky-50 text-sky-900 ring-sky-200";
	if (st === "rejected" || st === "declined" || st === "soft_rejected") return "bg-rose-50 text-rose-900 ring-rose-200";
	return "bg-slate-100 text-slate-700 ring-slate-200";
}
function statusLabel(status) {
	const st = String(status || "").toLowerCase();
	if (st === "approved" || st === "published" || st === "live") return "Published";
	if (st === "pending" || st === "review" || st === "submitted" || st === "under_review") return "Under review";
	if (st === "revision") return "Revision requested";
	if (st === "rejected" || st === "declined") return "Rejected";
	if (st === "soft_rejected") return "Needs changes";
	if (st === "draft" || st === "local" || !st) return "Draft";
	return status || "Draft";
}
function PortfolioRow({ title, date, thumb, views, likes, comments, status, rejectionNote, storyId, canReedit, locked, earnedLabel }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "flex gap-3 rounded-xl border border-slate-100 bg-white p-3 shadow-sm transition hover:border-slate-200",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-0 flex-1",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-start gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-bold leading-snug text-slate-900 line-clamp-2",
							children: title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 " + statusBadge(status),
							children: statusLabel(status)
						}),
						locked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600 ring-1 ring-slate-200",
							children: "Locked"
						}) : null
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-[11px] text-slate-400",
					children: date || ""
				}),
				rejectionNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1.5 rounded-md bg-amber-50 px-2 py-1 text-[11px] text-amber-950",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-semibold",
						children: String(status || "").toLowerCase() === "revision" ? "Editor note: " : "Rejection reason: "
					}), rejectionNote]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-slate-500",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["👁 ", Number(views ?? 0).toLocaleString()] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["💬 ", Number(comments ?? 0).toLocaleString()] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["♥ ", Number(likes ?? 0).toLocaleString()] }),
						earnedLabel ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-semibold text-emerald-700",
							children: ["◈ ", earnedLabel]
						}) : null,
						canReedit && storyId && !locked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/author/compose",
							search: { edit: storyId },
							className: "font-semibold text-emerald-700 no-underline",
							children: String(status || "").toLowerCase() === "revision" || String(status || "").toLowerCase() === "soft_rejected" ? "Revise & resubmit →" : "Edit →"
						}) : null,
						locked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-slate-400",
							children: "Not editable"
						}) : null
					]
				})
			]
		}), thumb ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: thumb,
			alt: "",
			className: "h-16 w-24 rounded-lg object-cover",
			loading: "lazy"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-16 w-24 rounded-lg bg-gradient-to-br from-slate-100 to-slate-50" })]
	});
}
function TaskCard({ title, articles, commission, remaining }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm",
		children: [
			remaining ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-2 inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800",
				children: remaining
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold uppercase tracking-wide text-slate-400",
				children: "Assignment"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
				className: "mt-0.5 text-base font-bold text-slate-900",
				children: [
					"“",
					title,
					"”"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-wrap gap-4 text-xs text-slate-600",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					"📄 ",
					articles,
					" articles"
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["💰 ", commission] })]
			})
		]
	});
}
function ComposePromoCard() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-gradient-to-br from-slate-50 to-sky-50 px-5 py-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl font-bold text-slate-900",
					children: "Efficient editorial tool"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-slate-600",
					children: "Produce an article anywhere — title, body, media, then submit for desk review."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/author/compose",
						className: "inline-flex rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white no-underline",
						children: "Open compose"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/author/compose",
						search: { format: "recipe" },
						className: "inline-flex rounded-full bg-amber-500 px-5 py-2.5 text-sm font-semibold text-white no-underline",
						children: "🍳 Add recipe"
					})]
				})
			]
		})
	});
}
function EditorialKanban({ pending, review, approved, rejected = [] }) {
	const cols = [
		{
			key: "pending",
			title: `Pending (${pending.length})`,
			items: pending,
			tint: "bg-rose-50 border-rose-100"
		},
		{
			key: "review",
			title: `In review (${review.length})`,
			items: review,
			tint: "bg-amber-50 border-amber-100"
		},
		{
			key: "approved",
			title: `Approved (${approved.length})`,
			items: approved,
			tint: "bg-sky-50 border-sky-100"
		},
		{
			key: "rejected",
			title: `Rejected (${rejected.length})`,
			items: rejected,
			tint: "bg-orange-50 border-orange-100"
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid gap-4 lg:grid-cols-2 xl:grid-cols-4",
		children: cols.map((col) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-h-[12rem] rounded-2xl border border-slate-200 bg-white p-3 shadow-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "mb-3 text-sm font-bold text-slate-800",
				children: col.title
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [col.items.slice(0, 12).map((s) => {
					const note = s.editorNote || s.editor_note || s.rejectionReason || s.review_note || "";
					const canReedit = col.key === "rejected" || col.key === "pending";
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border p-3 " + col.tint,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] font-semibold uppercase text-slate-500",
								children: s.category || "Story"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm font-semibold leading-snug text-slate-900 line-clamp-2",
								children: s.title || s.slug || "Untitled"
							}),
							note && col.key === "rejected" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1.5 text-[11px] text-orange-900 line-clamp-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold",
									children: "Reason: "
								}), note]
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-[11px] text-slate-500",
								children: [String(s.status || col.key), s.publishedOn || s.createdAt ? ` · ${String(s.publishedOn || s.createdAt).slice(0, 16).replace("T", " ")}` : ""]
							}),
							canReedit && s.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/author/compose",
								search: { edit: s.id },
								className: "mt-2 inline-block text-[11px] font-semibold text-emerald-700 no-underline",
								children: "Re-edit & resubmit →"
							}) : null
						]
					}, s.id || s.slug);
				}), !col.items.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "py-6 text-center text-xs text-slate-400",
					children: "No items"
				}) : null]
			})]
		}, col.key))
	});
}
//#endregion
//#region src/routes/author/dashboard.tsx?tsr-split=component
/**
* Elegant Authors dashboard — earnings, payouts, payment methods (all gateways), stories.
*/
/**
* Soft auth gate — never bounce authors to homepage.
* Pending session: show shell. Signed out: stay here with sign-in CTA.
* Signed in: render full AuthorDashboard (does not require desk/admin role).
*/
function AuthorDashboardPage() {
	const { user, isPending } = useCurrentUserState();
	(0, import_react.useEffect)(() => {
		if (!user?.id) return;
		navigateToResolvedDashboard({
			fallbackPath: "/author/dashboard",
			stayIfThere: true
		});
	}, [user?.id]);
	if (!isPending && !user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "flex min-h-screen items-center justify-center bg-[#f4f6f9] px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold uppercase tracking-widest text-claret",
					children: "Author"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 font-serif text-2xl text-ink",
					children: "Sign in to your author dashboard"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-mute",
					children: "Use your author account to manage stories, earnings, and payouts."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: "/login/author?redirect=/author/dashboard",
					className: btnClass + " mt-6 inline-block bg-claret text-white",
					children: "Author sign in"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-4 text-xs text-mute",
					children: [
						"Not an author yet?",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: "/register/author",
							className: "font-semibold text-claret underline",
							children: "Register as author"
						})
					]
				})
			]
		})
	});
	const authEmail = String(user?.primaryEmail || user?.email || "");
	if (isServiceAuthEmail(authEmail)) {
		const key = serviceKeyFromAuthEmail(authEmail);
		if (key && key !== "author") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
			className: "flex min-h-screen items-center justify-center bg-[#f4f6f9] px-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-w-md text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-serif text-2xl text-ink",
						children: "Author studio only"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-mute",
						children: "This account belongs to another service. Use the matching sign-in page."
					}),
					key === "events" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/login/events",
						className: btnClass + " mt-6 inline-block bg-claret text-white",
						children: "EventsHub sign in"
					}) : null
				]
			})
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthorDashboard, {});
}
function money(cents, currency = "KES") {
	return `${(Number(cents) / 100).toLocaleString(void 0, {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	})} ${currency}`;
}
function AuthorTopicsCard({ initial, onMsg }) {
	const ALL = [];
	const [topics, setTopics] = (0, import_react.useState)(initial?.topics || []);
	const [allowed, setAllowed] = (0, import_react.useState)(initial?.allowedCategories?.length ? initial.allowedCategories : ALL);
	const [max, setMax] = (0, import_react.useState)(Number(initial?.maxAuthorTopics) || 4);
	const [canEdit, setCanEdit] = (0, import_react.useState)(initial?.canEdit !== false);
	const [nextEditAt, setNextEditAt] = (0, import_react.useState)(initial?.nextEditAt || null);
	const [editDays, setEditDays] = (0, import_react.useState)(Number(initial?.topicEditDays) || 30);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [loaded, setLoaded] = (0, import_react.useState)(Boolean(initial));
	(0, import_react.useEffect)(() => {
		if (initial) {
			setTopics(initial.topics || []);
			setMax(Number(initial.maxAuthorTopics) || 4);
			setCanEdit(initial.canEdit !== false);
			setNextEditAt(initial.nextEditAt || null);
			setEditDays(Number(initial.topicEditDays) || 30);
			if (initial.allowedCategories?.length) setAllowed(initial.allowedCategories);
			setLoaded(true);
			return;
		}
		(async () => {
			try {
				const { myAuthorTopicsFn } = await import("./api-functions-DE0Frazk.js").then((n) => n.r);
				const data = await myAuthorTopicsFn();
				setTopics(data.topics || []);
				setCanEdit(data.canEdit);
				setNextEditAt(data.nextEditAt);
				setMax(data.settings?.maxAuthorTopics || 4);
				setEditDays(data.settings?.topicEditDays || 30);
				const a = data.settings?.allowedCategories || [];
				setAllowed(a.length ? a : ALL);
			} catch {} finally {
				setLoaded(true);
			}
		})();
	}, [initial]);
	function toggle(t) {
		if (!canEdit) return;
		setTopics((prev) => {
			if (prev.includes(t)) return prev.filter((x) => x !== t);
			if (max < 50 && prev.length >= max) return prev;
			return [...prev, t];
		});
	}
	async function save() {
		setBusy(true);
		onMsg("");
		try {
			const { setAuthorTopicsFn } = await import("./api-functions-DE0Frazk.js").then((n) => n.r);
			await setAuthorTopicsFn({ data: { topics } });
			onMsg("Topics saved. You can change them again after the lock period set by admin.");
			setCanEdit(false);
		} catch (e) {
			onMsg(e instanceof Error ? e.message : "Could not save topics");
		} finally {
			setBusy(false);
		}
	}
	if (!loaded) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-start justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-base font-bold text-slate-900",
					children: "Your writing topics"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-0.5 text-xs text-slate-500",
					children: [
						"Choose up to ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: max }),
						" topic",
						max === 1 ? "" : "s",
						" (set by admin). You can update this selection about every ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: editDays }),
						" day",
						editDays === 1 ? "" : "s",
						"."
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700",
					children: [
						topics.length,
						" / ",
						max,
						" selected"
					]
				})]
			}),
			!canEdit && nextEditAt ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-sm text-amber-800",
				children: [
					"Next change allowed after ",
					String(nextEditAt).slice(0, 10),
					"."
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: allowed.map((t) => {
					const on = topics.includes(t);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: !canEdit,
						className: "rounded-full border px-3 py-1.5 text-sm capitalize transition " + (on ? "border-claret bg-claret/10 font-semibold text-claret" : "border-slate-200 text-slate-600 hover:border-slate-300") + (!canEdit ? " opacity-60" : ""),
						onClick: () => toggle(t),
						children: t
					}, t);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: btnClass + " mt-4 bg-claret text-sm text-white",
				disabled: !canEdit || busy,
				onClick: () => void save(),
				children: busy ? "Saving…" : "Save topics"
			})
		]
	});
}
function AuthorDashboard() {
	const [tab, setTab] = (0, import_react.useState)("overview");
	const [portfolioFilter, setPortfolioFilter] = (0, import_react.useState)("review");
	const { data, error: loadError, reload } = useDashData("author", () => loadAuthorDashboardFn().catch(() => loadDeskFn()), (d) => ({
		...d,
		profile: d?.profile ? {
			...d.profile,
			payment: null
		} : d?.profile
	}));
	const payout = usePayout();
	const [msg, setMsg] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [profile, setProfile] = (0, import_react.useState)(null);
	const [displayName, setDisplayName] = (0, import_react.useState)("");
	const [handle, setHandle] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [bio, setBio] = (0, import_react.useState)("");
	const [avatarUrl, setAvatarUrl] = (0, import_react.useState)("");
	const [profileBusy, setProfileBusy] = (0, import_react.useState)(false);
	const [msgSubject, setMsgSubject] = (0, import_react.useState)("");
	const [msgBody, setMsgBody] = (0, import_react.useState)("");
	const [threads, setThreads] = (0, import_react.useState)([]);
	const [inviteCode, setInviteCode] = (0, import_react.useState)("");
	const [inviteBusy, setInviteBusy] = (0, import_react.useState)(false);
	const [authorInvites, setAuthorInvites] = (0, import_react.useState)([]);
	async function createAuthorInvite() {
		setInviteBusy(true);
		setMsg("");
		try {
			const { inviteFn } = await import("./api-functions-DE0Frazk.js").then((n) => n.r);
			const res = await inviteFn({ data: "author" });
			if (res?.ok === false) throw new Error(res.error || "Could not create invite");
			const code = String(res?.code || "");
			setInviteCode(code);
			if (code) setAuthorInvites((prev) => [{
				code,
				role: "author",
				used: false
			}, ...prev]);
			setMsg(code ? `Author invite code ${code} — share /register/author?invite=${code}` : res?.message || "Invite created.");
		} catch (e) {
			setMsg(e instanceof Error ? e.message : "Could not create author invite");
		} finally {
			setInviteBusy(false);
		}
	}
	async function loadProfile() {
		try {
			const { getMyAuthorProfileFn } = await import("./api-functions-DE0Frazk.js").then((n) => n.r);
			const p = await getMyAuthorProfileFn();
			setProfile(p);
			setDisplayName(p.displayName || "");
			setHandle(p.handle || "");
			setEmail(p.email || "");
			setBio(p.bio || "");
			setAvatarUrl(p.avatarUrl || "");
		} catch (e) {}
	}
	async function loadMessages() {
		try {
			const { listMyThreadsFn } = await import("./api-functions-DE0Frazk.js").then((n) => n.r);
			const r = await listMyThreadsFn();
			setThreads(r.threads || []);
		} catch {
			setThreads([]);
		}
	}
	(0, import_react.useEffect)(() => {
		import("./api-functions-DE0Frazk.js").then((n) => n.r).then(({ ensureProfileFn }) => ensureProfileFn({ data: {
			referralCode: "",
			inviteCode: "",
			preferredRole: "author"
		} })).catch(() => null);
		loadProfile();
		loadMessages();
	}, []);
	async function saveProfile() {
		setProfileBusy(true);
		setMsg("");
		try {
			const { updateMyAuthorProfileFn } = await import("./api-functions-DE0Frazk.js").then((n) => n.r);
			const res = await updateMyAuthorProfileFn({ data: {
				displayName,
				handle,
				email,
				avatarUrl,
				bio
			} });
			setMsg(res.message || "Profile updated.");
			await loadProfile();
		} catch (e) {
			setMsg(e instanceof Error ? e.message : "Could not update profile");
		} finally {
			setProfileBusy(false);
		}
	}
	async function sendAdminMessage(e) {
		e.preventDefault();
		setBusy(true);
		setMsg("");
		try {
			const { sendMessageFn } = await import("./api-functions-DE0Frazk.js").then((n) => n.r);
			await sendMessageFn({ data: {
				subject: msgSubject || "Message to admin",
				body: msgBody
			} });
			setMsg("Message sent to LedgerlinePress admin.");
			setMsgBody("");
			setMsgSubject("");
			await loadMessages();
		} catch (err) {
			setMsg(err instanceof Error ? err.message : "Could not send message");
		} finally {
			setBusy(false);
		}
	}
	const currency = data?.chrome?.rates?.currency || "KES";
	const balance = data?.balance ?? 0;
	const minPayout = data?.chrome?.rates?.minPayout ?? 0;
	const stories = data?.stories || data?.articles || [];
	const earnings = data?.earnings || data?.ledger || [];
	const payouts = data?.payouts || [];
	const storyList = Array.isArray(stories) ? stories : [];
	const totalViews = storyList.reduce((a, s) => a + Number(s.views || s.viewCount || 0), 0);
	const totalLikes = storyList.reduce((a, s) => a + Number(s.likes || s.likeCount || 0), 0);
	const publishedStories = storyList.filter((s) => {
		const st = String(s.status || s.state || "").toLowerCase();
		return st === "published" || st === "approved" || st === "live";
	});
	const reviewStories = storyList.filter((s) => {
		const st = String(s.status || s.state || "").toLowerCase();
		return st === "pending" || st === "review" || st === "submitted" || st === "under_review" || st === "revision";
	});
	const draftStories = storyList.filter((s) => {
		const st = String(s.status || s.state || "").toLowerCase();
		return st === "draft" || st === "local" || st === "";
	});
	const rejectedStories = storyList.filter((s) => {
		const st = String(s.status || s.state || "").toLowerCase();
		return st === "rejected" || st === "declined";
	});
	const portfolioStories = portfolioFilter === "published" ? publishedStories : portfolioFilter === "review" ? reviewStories : portfolioFilter === "rejected" ? rejectedStories : draftStories.length ? draftStories : storyList.filter((s) => !publishedStories.includes(s) && !reviewStories.includes(s) && !rejectedStories.includes(s));
	const referralRewardCents = Number(data?.referralRewardCents ?? data?.chrome?.rates?.referral ?? 0);
	const postRewardCents = Number(data?.postRewardCents ?? data?.chrome?.rates?.post ?? 0);
	const referralEarned = Number(data?.referralEarned || 0);
	const referralsList = Array.isArray(data?.referrals) ? data.referrals : [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AuthorStudioShell, {
		active: tab === "stories" ? "portfolio" : tab === "monitor" ? "analytics" : tab,
		welcomeName: data?.profile?.displayName || data?.profile?.name || "Author",
		verified: Boolean(data?.profile?.verified || data?.profile?.journalistVerified || data?.profile?.emailVerified || data?.profile?.email_verified || data?.profile?.applicationStatus === "approved" || data?.profile?.application_status === "approved" || String(data?.profile?.verificationStatus || "").toLowerCase() === "verified" || String(data?.profile?.status || "").toLowerCase() === "verified"),
		onTab: (id) => {
			if (id === "portfolio") setTab("stories");
			else setTab(id);
		},
		children: [
			msg || loadError ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-950",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: msg || loadError }), loadError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "font-semibold underline",
					onClick: () => void reload(),
					children: "Retry"
				}) : null]
			}) : null,
			tab === "overview" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 via-slate-800 to-claret p-5 text-white shadow-lg",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold uppercase tracking-[0.2em] text-white/70",
								children: "Author studio"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "mt-1 font-serif text-2xl tracking-tight",
								children: data?.profile?.displayName || data?.profile?.name || "Your newsroom desk"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 max-w-xl text-sm text-white/80",
								children: "Track submissions, review status, earnings, and referrals in one place."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4 flex flex-wrap gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/author/compose",
										className: btnClass + " bg-white text-sm text-slate-900",
										children: "Write a story"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/author/compose",
										search: { format: "recipe" },
										className: btnClass + " bg-amber-400 text-sm text-slate-900",
										children: "🍳 Add recipe"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: btnClass + " border border-white/30 bg-white/10 text-sm text-white",
										onClick: () => setTab("stories"),
										children: "My articles"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: btnClass + " border border-white/30 bg-white/10 text-sm text-white",
										onClick: () => setTab("earnings"),
										children: "Earnings"
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
								label: "All stories",
								value: data ? storyList.length : "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
								label: "Published",
								value: data ? publishedStories.length : "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
								label: "Under review",
								value: data ? reviewStories.length : "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
								label: "Drafts",
								value: data ? draftStories.length : "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
								label: "Rejected",
								value: data ? rejectedStories.length : "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
								label: "Balance",
								value: data ? money(balance, currency) : "—",
								hint: `Views ${totalViews.toLocaleString()}`
							})
						]
					}),
					data?.chrome?.rates?.authorDailyArticleLimit > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "rounded-xl border border-amber-100 bg-amber-50 px-3 py-2 text-sm text-amber-950",
						children: [
							"Daily submission limit: ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: data.chrome.rates.authorDailyArticleLimit }),
							" articles per day (configured by admin)."
						]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleEnhancements, {
						title: "Grow as an author",
						items: [
							{
								label: "Publish your first story",
								done: publishedStories.length > 0,
								href: "/author/compose"
							},
							{
								label: "Add a payout method",
								done: payout.saved
							},
							{
								label: "Reach minimum payout balance",
								done: balance >= minPayout && minPayout > 0
							},
							{
								label: "Invite an author and earn the referral reward",
								done: referralEarned > 0 || referralsList.length > 0
							}
						]
					}),
					data?.authorDaily && Number(data.authorDaily.limit) > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-slate-200 bg-white p-4 shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-bold text-slate-900",
								children: "Daily publish allowance"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-slate-500",
								children: [
									"Admin allows up to ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: data.authorDaily.limit }),
									" new article",
									Number(data.authorDaily.limit) === 1 ? "" : "s",
									" per day."
								]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-right",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-2xl font-bold text-slate-900",
									children: [data.authorDaily.used, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-base font-semibold text-slate-400",
										children: [" / ", data.authorDaily.limit]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-500",
									children: data.authorDaily.remaining != null ? `${data.authorDaily.remaining} remaining today` : "Unlimited"
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-3 h-2 overflow-hidden rounded-full bg-slate-100",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-full rounded-full bg-claret transition-all",
								style: { width: `${Math.min(100, Number(data.authorDaily.used) / Math.max(1, Number(data.authorDaily.limit)) * 100)}%` }
							})
						})]
					}) : null,
					data && data.showAuthorRatesTable !== false ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white px-5 py-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-base font-bold text-slate-900",
								children: "How you earn"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-0.5 text-xs text-slate-500",
								children: "Live rates configured by LedgerlinePress admin. Amounts update when admin saves new rates."
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "overflow-x-auto",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
								className: "w-full min-w-[28rem] text-left text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
										className: "border-b border-slate-100 bg-slate-50/80 text-[11px] uppercase tracking-wide text-slate-500",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "px-5 py-3 font-semibold",
												children: "Activity"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "px-5 py-3 font-semibold",
												children: "When you earn"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "px-5 py-3 font-semibold text-right",
												children: "Rate"
											})
										]
									}) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
										className: "divide-y divide-slate-100",
										children: [
											{
												label: "Approved story",
												when: "Editor approves your submitted article",
												cents: Number(data?.chrome?.rates?.post ?? data?.postRewardCents ?? 0)
											},
											{
												label: "Unique read",
												when: "A reader views your published story (unique)",
												cents: Number(data?.chrome?.rates?.view ?? 0)
											},
											{
												label: "Like",
												when: "Someone likes your published story",
												cents: Number(data?.chrome?.rates?.like ?? 0)
											},
											{
												label: "Share",
												when: "Your story is shared",
												cents: Number(data?.chrome?.rates?.share ?? 0)
											},
											{
												label: "Comment",
												when: "A comment is posted on your story",
												cents: Number(data?.chrome?.rates?.comment ?? 0)
											},
											{
												label: "Referral",
												when: "Someone you invited joins and gets their first story approved",
												cents: Number(data?.referralRewardCents ?? data?.chrome?.rates?.referral ?? 0)
											}
										].map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
											className: "hover:bg-slate-50/60",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "px-5 py-3 font-medium text-slate-900",
													children: row.label
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "px-5 py-3 text-slate-500",
													children: row.when
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													className: "px-5 py-3 text-right font-semibold tabular-nums text-emerald-800",
													children: money(row.cents, currency)
												})
											]
										}, row.label))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tfoot", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
										className: "border-t border-slate-200 bg-slate-50/50",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-5 py-3 text-slate-600",
											colSpan: 2,
											children: "Minimum balance before payout"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-5 py-3 text-right font-bold tabular-nums text-slate-900",
											children: money(Number(data?.chrome?.rates?.minPayout ?? minPayout ?? 0), currency)
										})]
									}), Number(data?.chrome?.rates?.payoutDay) > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
										className: "bg-slate-50/50",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "px-5 py-2 text-xs text-slate-500",
											colSpan: 3,
											children: [
												"Scheduled payout day: ",
												data.chrome.rates.payoutDay,
												" of each month",
												data.chrome.rates.autoPayout ? " · auto-approve enabled" : ""
											]
										})
									}) : null] })
								]
							})
						})]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthorTopicsCard, {
						currency,
						initial: data?.authorTopics,
						onMsg: setMsg
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 lg:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashCard, {
							title: "Recent posts",
							description: "Latest submissions and their review status.",
							children: storyList.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-mute",
								children: data ? "No stories yet — write your first one." : "Loading…"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "divide-y divide-line text-sm",
								children: storyList.slice(0, 6).map((s) => {
									const st = String(s.status || s.state || "draft").toLowerCase();
									const photoList = Array.isArray(s.photos) ? s.photos : (() => {
										try {
											const v = JSON.parse(String(s.photos || "[]"));
											return Array.isArray(v) ? v : [];
										} catch {
											return [];
										}
									})();
									const thumb = s.thumb || s.imageUrl || s.share_image || s.image_url || s.coverUrl || photoList[0] || "";
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex items-center gap-3 py-2.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-line bg-slate-100",
											children: thumb ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: String(thumb),
												alt: "",
												loading: "lazy",
												className: "h-full w-full object-cover"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex h-full w-full items-center justify-center text-[10px] font-semibold uppercase tracking-wide text-slate-400",
												children: "No photo"
											})
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "min-w-0 flex-1 font-medium text-ink line-clamp-2",
												children: s.title || "Untitled"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[11px] font-semibold uppercase tracking-wide text-mute",
												children: st === "approved" || st === "published" || st === "live" ? "Published" : st === "pending" || st === "under_review" || st === "submitted" || st === "review" ? "Under review" : st === "revision" ? "Revision" : st === "rejected" || st === "declined" ? "Rejected" : "Draft"
											})]
										})]
									}, s.id || s.slug);
								})
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DashCard, {
							title: "Referral rewards",
							description: "Earn when someone you invite joins as an author and gets their first story approved.",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-emerald-100 bg-emerald-50/80 p-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-semibold uppercase tracking-wide text-emerald-800",
											children: "Your reward per qualified referral"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 font-serif text-2xl text-emerald-950",
											children: referralRewardCents > 0 ? money(referralRewardCents, currency) : "Set by admin"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-2 text-sm text-emerald-900/90",
											children: [
												"Credit is added after the referred author joins and their ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "first content is approved" }),
												".",
												postRewardCents > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
													" The new author also earns ",
													money(postRewardCents, currency),
													" for that approved story."
												] }) : null
											]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4 flex flex-wrap items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: btnClass + " text-xs bg-claret text-paper",
										disabled: inviteBusy,
										onClick: () => void createAuthorInvite(),
										children: inviteBusy ? "Creating…" : "Create author invite code"
									}), data?.profile?.referralCode ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-mute",
										children: [
											"Referral link:",
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-mono text-ink",
												children: ["/register/author?ref=", String(data.profile.referralCode)]
											})
										]
									}) : null]
								}),
								inviteCode ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900",
									children: [
										"Code ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
											className: "font-mono",
											children: inviteCode
										}),
										" — share",
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-mono",
											children: ["/register/author?invite=", inviteCode]
										})
									]
								}) : null,
								authorInvites.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "mt-3 space-y-1 text-sm text-mute",
									children: authorInvites.map((inv) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-mono text-ink",
											children: inv.code
										}),
										" · author · ",
										inv.used ? "used" : "open"
									] }, inv.code))
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4 grid grid-cols-2 gap-3 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-lg border border-line bg-paper px-3 py-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-mute",
											children: "Referral earnings"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-semibold text-ink",
											children: money(referralEarned, currency)
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-lg border border-line bg-paper px-3 py-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-mute",
											children: "People referred"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-semibold text-ink",
											children: referralsList.length
										})]
									})]
								}),
								referralsList.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "mt-3 max-h-40 space-y-1 overflow-auto text-sm text-mute",
									children: referralsList.slice(0, 10).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-ink",
										children: r.displayName || r.handle || "Author"
									}), r.joinedOn ? ` · joined ${r.joinedOn}` : ""] }, r.userId || r.handle))
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-3 text-xs text-mute",
									children: "Share your invite or referral link. Amounts are configured by admin in rates (referral reward)."
								})
							]
						})]
					})
				]
			}) : null,
			tab === "profile" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashCard, {
				title: "Your profile",
				description: "Update your photo, name, username, and email. These appear on your stories and bylines.",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-start gap-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-24 w-24 overflow-hidden rounded-full border border-line bg-sand",
								children: avatarUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: avatarUrl,
									alt: "",
									className: "h-full w-full object-cover"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex h-full w-full items-center justify-center text-2xl text-mute",
									children: (displayName || "?")[0]?.toUpperCase()
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "cursor-pointer text-xs font-semibold text-claret underline",
								children: ["Upload photo", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "file",
									accept: "image/*",
									className: "hidden",
									onChange: (e) => {
										const file = e.target.files?.[0];
										if (!file) return;
										(async () => {
											setProfileBusy(true);
											setMsg("");
											try {
												const dataUrl = await new Promise((resolve, reject) => {
													const reader = new FileReader();
													reader.onload = () => resolve(String(reader.result));
													reader.onerror = () => reject(/* @__PURE__ */ new Error("Read failed"));
													reader.readAsDataURL(file);
												});
												const { uploadImageFn } = await import("./api-functions-DE0Frazk.js").then((n) => n.r);
												const base64Data = dataUrl.includes(",") ? dataUrl.split(",")[1] : dataUrl;
												const result = await uploadImageFn({ data: {
													fileName: file.name || "avatar.jpg",
													contentType: file.type || "image/jpeg",
													base64Data
												} });
												if (!result?.url) throw new Error("Upload failed");
												setAvatarUrl(result.url);
											} catch (err) {
												setMsg(err instanceof Error ? err.message : "Upload failed");
											} finally {
												setProfileBusy(false);
											}
										})();
									}
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Or paste image URL",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									value: avatarUrl,
									onChange: (e) => setAvatarUrl(e.target.value),
									placeholder: "https://…"
								})
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-[16rem] flex-1 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Display name",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									value: displayName,
									onChange: (e) => setDisplayName(e.target.value)
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Username",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									value: handle,
									onChange: (e) => setHandle(e.target.value),
									placeholder: "letters_numbers"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Email",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									type: "email",
									value: email,
									onChange: (e) => setEmail(e.target.value)
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Short bio",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									className: inputClass,
									rows: 3,
									value: bio,
									onChange: (e) => setBio(e.target.value)
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnClass,
								disabled: profileBusy,
								onClick: () => void saveProfile(),
								children: profileBusy ? "Saving…" : "Save profile"
							})
						]
					})]
				})
			}) : null,
			tab === "messages" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DashCard, {
				title: "Chat with admin",
				description: "This message box is only for LedgerlinePress admin / desk staff — not for messaging other authors.",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: sendAdminMessage,
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Subject",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									value: msgSubject,
									onChange: (e) => setMsgSubject(e.target.value),
									placeholder: "Payout question, story issue…"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Message",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									className: inputClass,
									rows: 5,
									required: true,
									value: msgBody,
									onChange: (e) => setMsgBody(e.target.value),
									placeholder: "Write to admin…"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: btnClass,
								disabled: busy || !msgBody.trim(),
								children: busy ? "Sending…" : "Send to admin"
							})
						]
					}),
					threads.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-6 divide-y divide-line text-sm",
						children: threads.map((th) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium",
								children: th.subject || "Thread"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-2 text-xs text-mute",
								children: th.created_at ? String(th.created_at).slice(0, 10) : ""
							})]
						}, th.id))
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 text-sm text-mute",
						children: "No threads yet. Send a message to start a conversation with admin."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-4 text-xs text-mute",
						children: [
							"Also available at ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								className: "text-claret underline",
								href: "/messages",
								children: "/messages"
							}),
							"."
						]
					})
				]
			}) : null,
			tab === "stories" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-end justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-lg font-bold text-slate-900",
								children: "My articles"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500",
								children: "Published work, items under review, drafts, and rejections — with earnings on approved stories."
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/author/compose",
									search: { format: "recipe" },
									className: btnClass + " bg-amber-500 text-sm text-white",
									children: "🍳 Add recipe"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/author/compose",
									className: btnClass + " bg-claret text-sm text-white",
									children: "Compose new"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] font-semibold uppercase tracking-wide text-slate-500",
										children: "Published"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-lg font-bold text-slate-900",
										children: publishedStories.length
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-amber-100 bg-amber-50/60 px-3 py-2 text-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] font-semibold uppercase tracking-wide text-amber-800",
										children: "Under review"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-lg font-bold text-amber-950",
										children: reviewStories.length
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] font-semibold uppercase tracking-wide text-slate-500",
										children: "Drafts"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-lg font-bold text-slate-900",
										children: draftStories.length
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-rose-100 bg-rose-50/60 px-3 py-2 text-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] font-semibold uppercase tracking-wide text-rose-800",
										children: "Rejected"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-lg font-bold text-rose-950",
										children: rejectedStories.length
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PortfolioTabs, {
								value: portfolioFilter,
								onChange: setPortfolioFilter,
								counts: {
									published: publishedStories.length,
									review: reviewStories.length,
									draft: draftStories.length,
									rejected: rejectedStories.length
								}
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 space-y-2",
							children: [portfolioStories.slice(0, 40).map((s) => {
								const st = String(s.status || s.state || "").toLowerCase();
								const note = s.editorNote || s.editor_note || s.rejectionReason || s.review_note || "";
								const locked = st === "rejected" || st === "declined";
								const canReedit = !locked && [
									"revision",
									"soft_rejected",
									"draft",
									"local",
									"pending",
									"submitted",
									"under_review",
									"review",
									""
								].includes(st);
								const earnedCents = Number(s.earned || 0);
								const isPublished = st === "published" || st === "approved" || st === "live";
								const thumb = s.coverUrl || s.cover_url || s.imageUrl || s.image || (Array.isArray(s.photos) ? s.photos[0] : null) || "";
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PortfolioRow, {
									title: s.title || s.slug || "Untitled",
									date: String(s.updatedOn || s.publishedOn || s.published_on || s.createdAt || s.created_at || "").slice(0, 16).replace("T", " "),
									thumb: thumb || void 0,
									views: Number(s.views || s.viewCount || 0),
									likes: Number(s.likes || s.likeCount || 0),
									comments: Number(s.comments || s.commentCount || 0),
									status: st,
									rejectionNote: note,
									storyId: s.id,
									canReedit,
									locked,
									earnedLabel: isPublished || earnedCents > 0 ? money(earnedCents, currency) : void 0
								}, s.id || s.slug);
							}), !portfolioStories.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "py-10 text-center text-sm text-slate-500",
								children: portfolioFilter === "review" ? "Nothing under review right now. Submitted stories appear here until an editor decides." : portfolioFilter === "published" ? "No published articles yet." : portfolioFilter === "rejected" ? "No rejected articles." : "No drafts yet."
							}) : null]
						})
					]
				})
			}) : null,
			tab === "compose" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ComposePromoCard, {}) : null,
			tab === "feed" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-bold text-slate-900",
					children: "Editorial feed"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-slate-500",
					children: "Your pipeline — pending, in review, and approved."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EditorialKanban, {
					pending: draftStories,
					review: reviewStories,
					approved: publishedStories,
					rejected: rejectedStories
				})]
			}) : null,
			tab === "analytics" || tab === "monitor" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-bold text-slate-900",
						children: "Author analytics"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-slate-500",
						children: "Performance from your published work (live desk data)."
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-3 lg:grid-cols-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudioStat, {
								label: "Published",
								value: publishedStories.length,
								tone: "blue"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudioStat, {
								label: "Views",
								value: totalViews,
								tone: "green"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudioStat, {
								label: "Likes",
								value: totalLikes,
								tone: "amber"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudioStat, {
								label: "In review",
								value: reviewStories.length,
								tone: "rose"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContentMonitorPanel, {
						title: "Engagement trend",
						defaultDays: 30
					})
				]
			}) : null,
			tab === "tasks" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-bold text-slate-900",
						children: "Writing for monetization"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-slate-600",
						children: "Topics and commissions when LedgerlinePress enables task campaigns."
					})] }),
					(Array.isArray(data?.tasks) && data.tasks.length ? data.tasks : Array.isArray(data?.topics) ? data.topics : []).map((task, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TaskCard, {
						title: task.title || task.name || "Topic",
						articles: Number(task.articleCount || task.target || task.quota || 0),
						commission: String(task.commission || task.rate || "Set by admin"),
						remaining: task.deadline || task.remaining
					}, task.id || i)),
					!(data?.tasks?.length || data?.topics?.length) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-10 text-center text-sm text-slate-500",
						children: "No open writing tasks right now. Check back when the desk publishes topic campaigns."
					}) : null
				]
			}) : null,
			tab === "earnings" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashCard, {
				title: "Earnings ledger",
				description: "Reads, referrals, and story rewards credited to you.",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "divide-y divide-line",
					children: [(Array.isArray(earnings) ? earnings : []).slice(0, 40).map((row, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex justify-between gap-3 py-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-mute",
							children: [
								row.createdOn || row.created_at || "",
								" · ",
								row.label || row.type || "credit"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "tabular-nums font-medium text-claret",
							children: money(row.amount ?? row.cents ?? 0, currency)
						})]
					}, row.id || i)), !earnings?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "py-4 text-sm text-mute",
						children: "No ledger rows yet. Approved stories and referrals appear here."
					}) : null]
				})
			}) : null,
			tab === "payments" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PayoutMethodCard, { payout }) : null,
			tab === "payouts" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashCard, {
				title: "Payout history",
				description: `Balance ${money(balance, currency)}. Minimum ${money(minPayout, currency)}. Payouts use your saved method when the batch runs.`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "divide-y divide-line",
					children: [payouts.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-center justify-between gap-3 py-3 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							row.createdOn || row.created_at,
							" · ",
							row.method,
							" ·",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium",
								children: row.status
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "tabular-nums text-claret",
							children: money(row.amount, currency)
						})]
					}, row.id)), !payouts.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "py-4 text-sm text-mute",
						children: "No payout yet."
					}) : null]
				})
			}) : null
		]
	});
}
//#endregion
export { AuthorDashboardPage as component };

//# sourceMappingURL=dashboard-C3YVw9Kj.js.map