import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass, t as Field } from "./ui-DouVoCoB.js";
import { r as serviceKeyFromAuthEmail, t as isServiceAuthEmail } from "./service-identity-Ckabe3pH.js";
import { C as loadAuthorDashboardFn, w as loadDeskFn } from "./api-functions--Y-h8BAz.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { t as navigateToResolvedDashboard } from "./resolve-dashboard-D8LxyXqo.js";
import { t as useDashData } from "./use-dash-data-Bo12uMDL.js";
import { n as DashStat, t as DashCard } from "./dashboard-shell-BU9bid7Y.js";
import { n as PayoutMethodCard, r as usePayout, t as StudioShell } from "./studio-shell-DqRLo5t5.js";
import { t as ContentMonitorPanel } from "./content-monitor-panel-EXwsLHC5.js";
import { n as RoleEnhancements } from "./role-dashboard-kit-vyVFmR9x.js";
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
function PortfolioTabs({ value, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex flex-wrap gap-4 border-b border-slate-200 text-sm font-semibold",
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
		].map((it) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "pb-2 " + (value === it.id ? "border-b-2 border-slate-900 text-slate-900" : "text-slate-400"),
			onClick: () => onChange(it.id),
			children: it.label
		}, it.id))
	});
}
function PortfolioRow({ title, date, thumb, views, likes, comments, status, rejectionNote, storyId, canReedit }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "flex gap-3 border-b border-slate-100 py-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-0 flex-1",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-sm font-bold leading-snug text-slate-900 line-clamp-2",
					children: title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-[11px] text-slate-400",
					children: [date || "", status ? ` · ${status}` : ""]
				}),
				rejectionNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1.5 rounded-md bg-amber-50 px-2 py-1 text-[11px] text-amber-950",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-semibold",
						children: "Rejection reason: "
					}), rejectionNote]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-slate-500",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["👁 ", views ?? 0] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["💬 ", comments ?? 0] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["♥ ", likes ?? 0] }),
						canReedit && storyId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/author/compose",
							search: { edit: storyId },
							className: "font-semibold text-emerald-700 no-underline",
							children: "Re-edit & resubmit →"
						}) : null
					]
				})
			]
		}), thumb ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: thumb,
			alt: "",
			className: "h-14 w-20 rounded-lg object-cover",
			loading: "lazy"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-14 w-20 rounded-lg bg-slate-100" })]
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
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/author/compose",
					className: "mt-4 inline-flex rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white no-underline",
					children: "Open compose"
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
			const { inviteFn } = await import("./api-functions--Y-h8BAz.js").then((n) => n.r);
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
			const { getMyAuthorProfileFn } = await import("./api-functions--Y-h8BAz.js").then((n) => n.r);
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
			const { listMyThreadsFn } = await import("./api-functions--Y-h8BAz.js").then((n) => n.r);
			const r = await listMyThreadsFn();
			setThreads(r.threads || []);
		} catch {
			setThreads([]);
		}
	}
	(0, import_react.useEffect)(() => {
		import("./api-functions--Y-h8BAz.js").then((n) => n.r).then(({ ensureProfileFn }) => ensureProfileFn({ data: {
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
			const { updateMyAuthorProfileFn } = await import("./api-functions--Y-h8BAz.js").then((n) => n.r);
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
			const { sendMessageFn } = await import("./api-functions--Y-h8BAz.js").then((n) => n.r);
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
		return st === "pending" || st === "review" || st === "submitted" || st === "under_review";
	});
	const draftStories = storyList.filter((s) => {
		const st = String(s.status || s.state || "").toLowerCase();
		return st === "draft" || st === "local" || st === "";
	});
	const rejectedStories = storyList.filter((s) => {
		const st = String(s.status || s.state || "").toLowerCase();
		return st === "rejected" || st === "declined" || st === "soft_rejected";
	});
	const portfolioStories = portfolioFilter === "published" ? publishedStories : portfolioFilter === "review" ? reviewStories : portfolioFilter === "rejected" ? rejectedStories : draftStories.length ? draftStories : storyList.filter((s) => !publishedStories.includes(s) && !reviewStories.includes(s) && !rejectedStories.includes(s));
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
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-3 sm:grid-cols-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
								label: "Stories",
								value: data ? storyList.length : "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
								label: "Published",
								value: data ? publishedStories.length : "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
								label: "In review",
								value: data ? reviewStories.length : "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
								label: "Balance",
								value: data ? money(balance, currency) : "—",
								hint: `Views ${totalViews}`
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/author/compose",
								className: btnClass + " bg-claret text-sm text-white",
								children: "Write a story"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnClass + " text-sm",
								onClick: () => setTab("stories"),
								children: "My articles"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnClass + " text-sm",
								onClick: () => setTab("profile"),
								children: "Edit profile"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnClass + " text-sm",
								onClick: () => setTab("payments"),
								children: "Payout method"
							})
						]
					}),
					data?.chrome?.rates?.authorDailyArticleLimit > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "rounded-xl border border-amber-100 bg-amber-50 px-3 py-2 text-sm text-amber-950",
						children: [
							"Daily submission limit: ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: data.chrome.rates.authorDailyArticleLimit }),
							" articles per day (set by admin). Staff accounts are unlimited."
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
							}
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashCard, {
						title: "Recent posts",
						description: "Latest submissions and their review status.",
						children: storyList.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-mute",
							children: data ? "No stories yet." : ""
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "divide-y divide-line text-sm",
							children: storyList.slice(0, 5).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex flex-wrap items-center justify-between gap-2 py-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium text-ink",
									children: s.title || "Untitled"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs uppercase tracking-wide text-mute",
									children: s.status || s.state || "draft"
								})]
							}, s.id || s.slug))
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DashCard, {
						title: "Invite authors",
						description: "Share an author invite code. When someone joins with your code and starts posting, you can earn referral rewards set by LedgerlinePress admin. You cannot assign admin or staff roles.",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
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
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-xs text-mute",
								children: [
									"Invite codes only register new ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "authors" }),
									". Role changes for staff remain admin-only."
								]
							}),
							data?.referralEarned || data?.referrals?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-3 text-sm",
								children: [
									"Referral earnings:",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: money(Number(data?.referralEarned || 0), currency) }),
									Array.isArray(data?.referrals) ? ` · ${data.referrals.length} referral(s)` : ""
								]
							}) : null
						]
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
												const { uploadImageFn } = await import("./api-functions--Y-h8BAz.js").then((n) => n.r);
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
			tab === "stories" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-slate-200 bg-white p-4 shadow-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-bold text-slate-900",
						children: "Portfolio"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-500",
						children: "Published, under review, and draft work."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PortfolioTabs, {
							value: portfolioFilter,
							onChange: setPortfolioFilter
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2",
						children: [portfolioStories.slice(0, 30).map((s) => {
							const st = String(s.status || s.state || "").toLowerCase();
							const note = s.editorNote || s.editor_note || s.rejectionReason || s.review_note || "";
							const canReedit = [
								"rejected",
								"declined",
								"soft_rejected",
								"draft",
								"local",
								"pending"
							].includes(st);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PortfolioRow, {
								title: s.title || s.slug || "Untitled",
								date: String(s.publishedOn || s.published_on || s.createdAt || s.created_at || "").slice(0, 16).replace("T", " "),
								thumb: s.coverUrl || s.cover_url || s.imageUrl || s.image,
								views: Number(s.views || s.viewCount || 0),
								likes: Number(s.likes || s.likeCount || 0),
								comments: Number(s.comments || s.commentCount || 0),
								status: st,
								rejectionNote: note,
								storyId: s.id,
								canReedit
							}, s.id || s.slug);
						}), !portfolioStories.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "py-8 text-center text-sm text-slate-500",
							children: "No items in this list yet."
						}) : null]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/author/compose",
						className: "mt-3 inline-flex text-sm font-semibold text-emerald-700 no-underline",
						children: "Compose new →"
					})
				]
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

//# sourceMappingURL=dashboard-nTpY0kAL.js.map