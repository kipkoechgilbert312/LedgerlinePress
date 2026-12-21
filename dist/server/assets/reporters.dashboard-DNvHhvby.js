import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as btnLine, i as btnClass, o as inputClass, r as areaClass, t as Field } from "./ui-DouVoCoB.js";
import { n as useCurrentUserState } from "./use-current-user-Co-LHYs9.js";
import { n as SiteFrame } from "./site-frame-CBnJNGNe.js";
import { a as SessionLoading, t as DashboardSignOutButton } from "./gates-zGuhkLqV.js";
import { n as DashStat, t as DashCard } from "./dashboard-shell-CduUAAOp.js";
import { t as ContentMonitorPanel } from "./content-monitor-panel-VOdyGySW.js";
import { a as moneyFmt, n as RoleEarningsPanel, r as RoleEnhancements } from "./role-dashboard-kit-CsYvnzkp.js";
//#region src/components/reporter-studio-shell.tsx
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
		label: "Submit story",
		icon: "✎"
	},
	{
		id: "submissions",
		label: "My submissions",
		icon: "☰"
	},
	{
		id: "feedback",
		label: "Editorial feedback",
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
		label: "Handbook",
		icon: "📖"
	}
];
function ReporterStudioShell({ active, onTab, children, welcomeName, verified, statusLabel }) {
	const [collapsed, setCollapsed] = (0, import_react.useState)(false);
	const [mobileOpen, setMobileOpen] = (0, import_react.useState)(false);
	const btn = (item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		title: item.label,
		onClick: () => {
			onTab(item.id);
			setMobileOpen(false);
		},
		className: "flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm transition " + (active === item.id ? "bg-amber-500/25 font-semibold text-white" : "text-slate-300 hover:bg-white/5 hover:text-white"),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "w-5 shrink-0 text-center text-xs",
			children: item.icon
		}), !collapsed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "truncate",
			children: item.label
		}) : null]
	}, item.id);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-[80] flex bg-[#f4f6f9]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "relative hidden shrink-0 flex-col bg-[#14110f] text-slate-200 transition-all duration-200 md:flex " + (collapsed ? "w-[4.25rem]" : "w-60 lg:w-64"),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "border-b border-white/10 px-3 py-4",
					children: !collapsed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-serif text-lg font-semibold text-white",
						children: "LedgerlinePress"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-slate-400",
						children: "Community Reporter Studio"
					})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-center text-sm font-bold text-amber-400",
						children: "CR"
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
								children: welcomeName || "Reporter"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-400",
								children: verified ? "Verified reporter" : statusLabel || "Pending verification"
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
					className: "flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6",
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
							children: [welcomeName || "Reporter", verified ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-2 inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 ring-1 ring-emerald-100",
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
							className: "rounded-full bg-amber-700 px-3 py-1.5 text-xs font-semibold text-white",
							children: "+ Submit story"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardSignOutButton, { className: "rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold" })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex gap-1 overflow-x-auto border-b border-slate-100 bg-white px-3 py-2 md:hidden [scrollbar-width:none]",
					children: NAV.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onTab(item.id),
						className: "shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold " + (active === item.id ? "bg-amber-800 text-white" : "bg-slate-100 text-slate-600"),
						children: item.label
					}, item.id))
				}),
				mobileOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "border-b border-slate-200 bg-[#14110f] px-2 py-2 md:hidden",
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
//#region src/routes/reporters.dashboard.tsx?tsr-split=component
/**
* Community Reporter dashboard — posts, engagement, earnings, profile, payments, admin chat.
* Posts are approved by admin/editor. Premium / activation fee controlled by admin settings when present.
*/
function ReporterDashboardPage() {
	const { user, isPending } = useCurrentUserState();
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SessionLoading, { label: "Opening reporter dashboard…" });
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-md px-4 py-16 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold uppercase tracking-widest text-claret",
				children: "Community reporter"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-serif text-2xl text-ink",
				children: "Sign in to your dashboard"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-mute",
				children: "Manage posts, earnings, profile and payouts."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: "/login/reporter?redirect=/reporters/dashboard",
				className: btnClass + " mt-6 inline-block bg-claret text-white",
				children: "Reporter sign in"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-4 text-xs text-mute",
				children: [
					"New here?",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/register/reporter",
						className: "font-semibold text-claret underline",
						children: "Register as community reporter"
					})
				]
			})
		]
	}) });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReporterDashboard, {}) });
}
function ReporterDashboard() {
	const [tab, setTab] = (0, import_react.useState)("overview");
	const [data, setData] = (0, import_react.useState)(null);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [displayName, setDisplayName] = (0, import_react.useState)("");
	const [handle, setHandle] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [bio, setBio] = (0, import_react.useState)("");
	const [avatarUrl, setAvatarUrl] = (0, import_react.useState)("");
	const [socialX, setSocialX] = (0, import_react.useState)("");
	const [socialFb, setSocialFb] = (0, import_react.useState)("");
	const [socialIg, setSocialIg] = (0, import_react.useState)("");
	const [socialWeb, setSocialWeb] = (0, import_react.useState)("");
	const [profileBusy, setProfileBusy] = (0, import_react.useState)(false);
	const [method, setMethod] = (0, import_react.useState)("mpesa");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [accountName, setAccountName] = (0, import_react.useState)("");
	const [bankName, setBankName] = (0, import_react.useState)("");
	const [accountNumber, setAccountNumber] = (0, import_react.useState)("");
	const [paypalEmail, setPaypalEmail] = (0, import_react.useState)("");
	const [country, setCountry] = (0, import_react.useState)("KE");
	const [methods, setMethods] = (0, import_react.useState)([]);
	const [msgSubject, setMsgSubject] = (0, import_react.useState)("");
	const [msgBody, setMsgBody] = (0, import_react.useState)("");
	const [threads, setThreads] = (0, import_react.useState)([]);
	const posts = data?.posts || data?.submissions || [];
	const approved = Boolean(data?.profile?.community_reporter_approved || data?.profile?.approved);
	const settings = data?.settings || {};
	const rewardsOn = settings.rewardsEnabled !== false;
	const currency = settings.currency || data?.currency || "KES";
	const rewardTotal = posts.reduce((n, p) => n + (Number(p.reward_cents || p.rewardCents) || 0), 0);
	const published = posts.filter((p) => String(p.status).toLowerCase() === "published");
	const pending = posts.filter((p) => [
		"pending",
		"review",
		"submitted"
	].includes(String(p.status).toLowerCase()));
	const premiumOn = Boolean(settings.premiumDashboardEnabled);
	const activationFee = Number(settings.activationFeeCents || 0);
	const activationPaid = Boolean(data?.profile?.activationPaid || data?.profile?.activation_paid);
	async function load() {
		try {
			const { myReporterDashboardFn } = await import("./api-functions-D9t_z3Fp.js").then((n) => n.r);
			const d = await myReporterDashboardFn();
			setData(d);
			setMsg("");
			const p = d?.profile;
			if (p) {
				setDisplayName(p.displayName || p.display_name || "");
				setHandle(p.handle || "");
				setEmail(p.email || "");
				setBio(p.bio || "");
				setAvatarUrl(p.avatarUrl || p.avatar_url || "");
				setSocialX(p.socialX || p.social_x || "");
				setSocialFb(p.socialFb || p.social_fb || "");
				setSocialIg(p.socialIg || p.social_ig || "");
				setSocialWeb(p.socialWeb || p.social_web || "");
			}
			try {
				const { myPaymentMethodsFn } = await import("./api-functions-D9t_z3Fp.js").then((n) => n.r);
				const mine = await myPaymentMethodsFn().catch(() => null);
				if (mine) {
					setCountry(mine.country || "KE");
					setMethods(mine.methods || []);
					if (mine.methods?.[0]) setMethod(mine.methods[0].code);
				}
			} catch {}
			try {
				const { listMyThreadsFn } = await import("./api-functions-D9t_z3Fp.js").then((n) => n.r);
				const r = await listMyThreadsFn();
				setThreads(r.threads || []);
			} catch {
				setThreads([]);
			}
		} catch (e) {
			setMsg(e instanceof Error ? e.message : "Could not load dashboard");
		}
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	async function saveProfile() {
		setProfileBusy(true);
		setMsg("");
		try {
			const { updateMyAuthorProfileFn } = await import("./api-functions-D9t_z3Fp.js").then((n) => n.r);
			await updateMyAuthorProfileFn({ data: {
				displayName,
				handle,
				email,
				avatarUrl,
				bio: [
					bio,
					socialX ? `X: ${socialX}` : "",
					socialFb ? `FB: ${socialFb}` : "",
					socialIg ? `IG: ${socialIg}` : "",
					socialWeb ? `Web: ${socialWeb}` : ""
				].filter(Boolean).join("\n")
			} });
			setMsg("Profile updated.");
			await load();
		} catch (e) {
			setMsg(e instanceof Error ? e.message : "Could not update profile");
		} finally {
			setProfileBusy(false);
		}
	}
	async function savePayment(e) {
		e.preventDefault();
		setBusy(true);
		setMsg("");
		try {
			const { paymentFn } = await import("./api-functions-D9t_z3Fp.js").then((n) => n.r);
			await paymentFn({ data: {
				method,
				phone,
				accountName,
				bankName,
				accountNumber,
				branch: "",
				paypalEmail
			} });
			setMsg("Payment method saved.");
		} catch (err) {
			setMsg(err instanceof Error ? err.message : "Could not save payment method");
		} finally {
			setBusy(false);
		}
	}
	async function sendAdminMessage(e) {
		e.preventDefault();
		setBusy(true);
		setMsg("");
		try {
			const { sendMessageFn } = await import("./api-functions-D9t_z3Fp.js").then((n) => n.r);
			await sendMessageFn({ data: {
				subject: msgSubject || "Message from community reporter",
				body: msgBody
			} });
			setMsg("Message sent to LedgerlinePress admin.");
			setMsgBody("");
			setMsgSubject("");
			await load();
		} catch (err) {
			setMsg(err instanceof Error ? err.message : "Could not send message");
		} finally {
			setBusy(false);
		}
	}
	function sharePost(p) {
		const title = p.title || "Community report";
		const url = typeof window !== "undefined" ? `${window.location.origin}/reporters` : "/reporters";
		if (typeof navigator !== "undefined" && navigator.share) navigator.share({
			title,
			url
		}).catch(() => {
			navigator.clipboard?.writeText(`${title} — ${url}`);
			setMsg("Link copied.");
		});
		else {
			navigator.clipboard?.writeText(`${title} — ${url}`);
			setMsg("Link copied to clipboard.");
		}
	}
	if (!data && !msg) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-5xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-3xl text-ink",
				children: "Reporter dashboard"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-mute",
				children: "Loading your workspace…"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 grid gap-3 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-24 animate-pulse rounded-xl border border-line bg-card" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-24 animate-pulse rounded-xl border border-line bg-card" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-24 animate-pulse rounded-xl border border-line bg-card" })
				]
			})
		]
	});
	const shellTab = tab === "posts" ? "submissions" : tab === "messages" ? "feedback" : tab === "payments" ? "withdraw" : tab === "engagement" ? "overview" : tab;
	function onShellTab(id) {
		if (id === "submit") {
			window.location.href = "/reporters/new";
			return;
		}
		if (id === "submissions") setTab("posts");
		else if (id === "feedback") setTab("messages");
		else if (id === "withdraw") setTab("payments");
		else if (id === "guidelines") setTab("profile");
		else setTab(id);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ReporterStudioShell, {
		active: shellTab,
		onTab: onShellTab,
		welcomeName: displayName || data?.profile?.displayName || "Reporter",
		verified: approved,
		statusLabel: approved ? "Verified" : "Pending verification",
		children: [
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-950",
				children: msg
			}) : null,
			!approved ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-xl border border-line bg-card px-4 py-3 text-sm text-mute",
				children: "Your community reporter access is pending full approval. You can still submit updates; publishing is decided by the desk."
			}) : null,
			premiumOn && activationFee > 0 && !activationPaid ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DashCard, {
				title: "Account activation",
				description: "Admin has enabled a one-time activation fee for the premium reporter dashboard.",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-mute",
					children: [
						"Activation fee: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: moneyFmt(activationFee, currency) }),
						". Set your preferred payment method under Payments, then complete payment when the desk publishes the activation checkout."
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: btnClass + " mt-3 text-sm",
					onClick: () => setTab("payments"),
					children: "Set payment method"
				})]
			}) : null,
			tab === "overview" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 gap-3 sm:grid-cols-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
							label: "Posts",
							value: posts.length
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
							label: "Published",
							value: published.length
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
							label: "Pending review",
							value: pending.length
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
							label: "Rewards",
							value: rewardsOn ? moneyFmt(rewardTotal, currency) : "Off",
							hint: rewardsOn ? "From approved work" : "Admin controls rewards"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/reporters/new",
							className: btnClass + " bg-claret text-sm text-white",
							children: "New local update"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/reporters",
							className: btnClass + " text-sm",
							children: "Public network"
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
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleEnhancements, {
					title: "Grow as a reporter",
					items: [
						{
							label: "Complete your display name",
							done: Boolean(displayName)
						},
						{
							label: "Full reporter approval",
							done: approved,
							hint: "Admin / editor review"
						},
						{
							label: "Submit at least 3 updates",
							done: posts.length >= 3,
							href: "/reporters/new"
						},
						{
							label: "Add a payout method",
							done: Boolean(methods.length || phone || accountNumber)
						},
						{
							label: "Rewards enabled by admin",
							done: rewardsOn
						}
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashCard, {
					title: "Recent posts",
					description: "Latest submissions and their review status.",
					children: posts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-mute",
						children: [
							"No posts yet.",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/reporters/new",
								className: "text-claret underline",
								children: "Submit your first update"
							}),
							"."
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "divide-y divide-line text-sm",
						children: posts.slice(0, 5).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex flex-wrap items-center justify-between gap-2 py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium text-ink",
								children: p.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs uppercase tracking-wide text-mute",
								children: p.status
							})]
						}, p.id))
					})
				})
			] }) : null,
			tab === "posts" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashCard, {
				title: "Your posts",
				description: "Admin or editor approval is required before public publish.",
				children: posts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-mute",
					children: [
						"Nothing filed yet.",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/reporters/new",
							className: "text-claret underline",
							children: "Write an update"
						}),
						"."
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "divide-y divide-line",
					children: posts.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex flex-wrap items-start justify-between gap-3 py-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium text-ink",
							children: p.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-mute",
							children: [String(p.created_at || p.createdAt || "").slice(0, 10), p.category ? ` · ${p.category}` : ""]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase " + (String(p.status).toLowerCase() === "published" ? "bg-emerald-100 text-emerald-800" : String(p.status).toLowerCase() === "rejected" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-900"),
								children: p.status || "pending"
							}), String(p.status).toLowerCase() === "published" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnLine + " text-xs",
								onClick: () => sharePost(p),
								children: "Share"
							}) : null]
						})]
					}, p.id))
				})
			}) : null,
			tab === "engagement" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContentMonitorPanel, {
				title: "Engagement on your work",
				defaultDays: 14
			}) : null,
			tab === "earnings" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleEarningsPanel, {
				enabled: rewardsOn,
				currency,
				balanceCents: rewardTotal,
				ledger: posts.filter((p) => Number(p.reward_cents || p.rewardCents) > 0).map((p) => ({
					id: p.id,
					kind: "reporter reward",
					amount: Number(p.reward_cents || p.rewardCents) || 0,
					title: p.title,
					createdOn: String(p.published_at || p.publishedAt || p.created_at || "").slice(0, 10)
				})),
				emptyHint: "Community reporter rewards stay off until LedgerlinePress admin enables them."
			}) : null,
			tab === "payments" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashCard, {
				title: "Payout method",
				description: "Choose how LedgerlinePress should pay you when rewards are approved. Activation fees (if enabled by admin) use the same preferred method.",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "space-y-3",
					onSubmit: savePayment,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Country",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: inputClass,
								value: country,
								onChange: (e) => setCountry(e.target.value),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "KE",
										children: "Kenya"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "UG",
										children: "Uganda"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "TZ",
										children: "Tanzania"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "NG",
										children: "Nigeria"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "GH",
										children: "Ghana"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "US",
										children: "United States"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "GB",
										children: "United Kingdom"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "OTHER",
										children: "Other"
									})
								]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Method",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: inputClass,
								value: method,
								onChange: (e) => setMethod(e.target.value),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "mpesa",
										children: "M-Pesa"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "bank",
										children: "Bank transfer"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "paypal",
										children: "PayPal"
									}),
									(methods || []).map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: m.code || m.id,
										children: m.label || m.name || m.code
									}, m.code || m.id))
								]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Account name",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								value: accountName,
								onChange: (e) => setAccountName(e.target.value)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Phone (M-Pesa / mobile money)",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								value: phone,
								onChange: (e) => setPhone(e.target.value)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Bank name",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								value: bankName,
								onChange: (e) => setBankName(e.target.value)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Account number",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								value: accountNumber,
								onChange: (e) => setAccountNumber(e.target.value)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "PayPal email",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								type: "email",
								value: paypalEmail,
								onChange: (e) => setPaypalEmail(e.target.value)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: btnClass + " bg-claret text-white",
							disabled: busy,
							children: busy ? "Saving…" : "Save payment method"
						})
					]
				})
			}) : null,
			tab === "profile" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DashCard, {
				title: "Your profile",
				description: "Name, username, email and social pages shown with your work.",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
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
									onChange: (e) => setHandle(e.target.value)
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
								label: "Avatar URL",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									value: avatarUrl,
									onChange: (e) => setAvatarUrl(e.target.value)
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "X / Twitter",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									value: socialX,
									onChange: (e) => setSocialX(e.target.value),
									placeholder: "https://x.com/…"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Facebook",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									value: socialFb,
									onChange: (e) => setSocialFb(e.target.value)
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Instagram",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									value: socialIg,
									onChange: (e) => setSocialIg(e.target.value)
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Website",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									value: socialWeb,
									onChange: (e) => setSocialWeb(e.target.value)
								})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Bio",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: areaClass,
							rows: 3,
							value: bio,
							onChange: (e) => setBio(e.target.value)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass + " mt-3 bg-claret text-white",
						disabled: profileBusy,
						onClick: () => void saveProfile(),
						children: profileBusy ? "Saving…" : "Save profile"
					})
				]
			}) : null,
			tab === "messages" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashCard, {
					title: "Message admin",
					description: "Send a note to the LedgerlinePress desk.",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "space-y-3",
						onSubmit: sendAdminMessage,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Subject",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									value: msgSubject,
									onChange: (e) => setMsgSubject(e.target.value)
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Message",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									className: areaClass,
									rows: 4,
									value: msgBody,
									onChange: (e) => setMsgBody(e.target.value),
									required: true
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: btnClass + " bg-claret text-white",
								disabled: busy || !msgBody.trim(),
								children: busy ? "Sending…" : "Send message"
							})
						]
					})
				}), threads.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashCard, {
					title: "Recent threads",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "divide-y divide-line text-sm",
						children: threads.slice(0, 10).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium",
								children: t.subject || "Thread"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-mute",
								children: String(t.updatedAt || t.createdAt || "").slice(0, 16)
							})]
						}, t.id || t.subject))
					})
				}) : null]
			}) : null
		]
	});
}
//#endregion
export { ReporterDashboardPage as component };

//# sourceMappingURL=reporters.dashboard-DNvHhvby.js.map