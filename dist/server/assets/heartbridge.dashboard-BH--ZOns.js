import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass, r as areaClass, t as Field } from "./ui-DouVoCoB.js";
import { n as useCurrentUserState } from "./use-current-user-Co-LHYs9.js";
import { n as SiteFrame } from "./site-frame-CBnJNGNe.js";
import { a as SessionLoading, t as DashboardSignOutButton } from "./gates-zGuhkLqV.js";
import { n as DashStat, t as DashCard } from "./dashboard-shell-CduUAAOp.js";
//#region src/components/heartbridge-studio-shell.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var NAV = [
	{
		id: "home",
		label: "Dashboard",
		icon: "▦"
	},
	{
		id: "posts",
		label: "My posts",
		icon: "☰"
	},
	{
		id: "profile",
		label: "Profile",
		icon: "☺"
	},
	{
		id: "photos",
		label: "Photos",
		icon: "🖼"
	},
	{
		id: "paid",
		label: "Paid access",
		icon: "★"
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
		id: "privacy",
		label: "Privacy",
		icon: "🔒"
	},
	{
		id: "interests",
		label: "Interests",
		icon: "♡"
	},
	{
		id: "payments",
		label: "Payment methods",
		icon: "💳"
	},
	{
		id: "guidelines",
		label: "Guidelines",
		icon: "📖"
	}
];
function HeartBridgeStudioShell({ active, onTab, children, welcomeName, verified, statusLabel }) {
	const [collapsed, setCollapsed] = (0, import_react.useState)(false);
	const [mobileOpen, setMobileOpen] = (0, import_react.useState)(false);
	const btn = (item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		title: item.label,
		onClick: () => {
			onTab(item.id);
			setMobileOpen(false);
		},
		className: "flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm transition " + (active === item.id ? "bg-fuchsia-500/25 font-semibold text-white" : "text-slate-300 hover:bg-white/5 hover:text-white"),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "w-5 shrink-0 text-center text-xs",
			children: item.icon
		}), !collapsed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "truncate",
			children: item.label
		}) : null]
	}, item.id);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-[80] flex bg-[#faf5f9]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "relative hidden shrink-0 flex-col bg-[#1a0f1c] text-slate-200 transition-all duration-200 md:flex " + (collapsed ? "w-[4.25rem]" : "w-60 lg:w-64"),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "border-b border-white/10 px-3 py-4",
					children: !collapsed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-serif text-lg font-semibold text-white",
						children: "HeartBridge"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-fuchsia-200/80",
						children: "Member Studio"
					})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-center text-sm font-bold text-fuchsia-300",
						children: "HB"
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
								children: welcomeName || "Member"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-400",
								children: verified ? "Verified member" : statusLabel || "Member"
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
					className: "flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-fuchsia-100 bg-white px-4 py-3 sm:px-6",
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
							children: [welcomeName || "Member", verified ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-2 inline-flex rounded-full bg-fuchsia-50 px-2 py-0.5 text-[11px] font-semibold text-fuchsia-800 ring-1 ring-fuchsia-100",
								children: "✓ Verified"
							}) : null]
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: "/heartbridge/new",
							className: "rounded-full bg-fuchsia-700 px-3 py-1.5 text-xs font-semibold text-white no-underline",
							children: "+ New post"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardSignOutButton, { className: "rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold" })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex gap-1 overflow-x-auto border-b border-fuchsia-50 bg-white px-3 py-2 md:hidden [scrollbar-width:none]",
					children: NAV.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onTab(item.id),
						className: "shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold " + (active === item.id ? "bg-fuchsia-800 text-white" : "bg-slate-100 text-slate-600"),
						children: item.label
					}, item.id))
				}),
				mobileOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "border-b border-slate-200 bg-[#1a0f1c] px-2 py-2 md:hidden",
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
//#region src/routes/heartbridge.dashboard.tsx?tsr-split=component
/**
* HeartBridge member dashboard — profile, posts, paid access, earnings, withdrawals.
* Stats from real DB only; no fabricated balances.
*/
function HeartBridgeDashboardPage() {
	const { user, isPending } = useCurrentUserState();
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SessionLoading, { label: "Opening HeartBridge dashboard…" });
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-md px-4 py-16 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-2xl text-ink",
				children: "Sign in to HeartBridge"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-mute",
				children: "Manage your profile, introductions and earnings."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: "/login/heartbridge?redirect=/heartbridge/dashboard",
				className: btnClass + " mt-6 inline-block bg-claret text-white",
				children: "Sign in"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-4 text-xs text-mute",
				children: [
					"New?",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/register/heartbridge",
						className: "font-semibold text-claret underline",
						children: "Create a HeartBridge account"
					})
				]
			})
		]
	}) });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeartBridgeDashboard, {});
}
function money(cents, currency = "KES") {
	return `${(Number(cents) / 100).toLocaleString(void 0, {
		minimumFractionDigits: 0,
		maximumFractionDigits: 2
	})} ${currency}`;
}
function HeartBridgeDashboard() {
	const [tab, setTab] = (0, import_react.useState)("home");
	const [data, setData] = (0, import_react.useState)(null);
	const [settings, setSettings] = (0, import_react.useState)(null);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [form, setForm] = (0, import_react.useState)({
		displayName: "",
		bio: "",
		lookingFor: "",
		education: "",
		occupation: "",
		town: "",
		country: "Kenya",
		phonePrivate: "",
		sharePhone: false,
		sharePhotos: false,
		profilePublic: false,
		avatarUrl: ""
	});
	async function load() {
		try {
			const m = await import("./api-functions-D9t_z3Fp.js").then((n) => n.r);
			const d = await m.myHeartBridgeDashboardFn?.() ?? await m.heartBridgeMyDashboardFn?.();
			if (d) {
				setData(d);
				const p = d.profile || {};
				const raw = d.raw || {};
				setForm((f) => ({
					...f,
					displayName: p.displayName || p.display_name || "",
					bio: raw.bio || p.bio || "",
					lookingFor: raw.lookingFor || "",
					education: p.education || "",
					occupation: p.occupation || "",
					town: p.town || p.city || "",
					country: p.country || "Kenya",
					phonePrivate: raw.phonePrivate || "",
					sharePhone: !!raw.sharePhone,
					sharePhotos: !!raw.sharePhotos,
					profilePublic: !!raw.profilePublic,
					avatarUrl: p.avatarUrl || p.avatar_url || ""
				}));
			}
			try {
				const s = await m.heartBridgeSettingsFn?.();
				setSettings(s && typeof s === "object" ? s : null);
			} catch {
				setSettings(null);
			}
		} catch (e) {
			setMsg(e instanceof Error ? e.message : "Could not load dashboard");
		}
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	const earningsAvailable = Number(data?.earningsAvailableCents || data?.earnings?.availableCents || 0);
	const unlocksCount = Number(data?.unlocksCount || data?.payments?.filter?.((p) => p.status === "paid")?.length || 0);
	const postsCount = Array.isArray(data?.stories) ? data.stories.length : 0;
	const followersCount = Array.isArray(data?.followers) ? data.followers.length : Number(data?.followersCount || 0);
	const payments = Array.isArray(data?.payments) ? data.payments : [];
	async function saveProfile() {
		setBusy(true);
		setMsg("");
		try {
			const m = await import("./api-functions-D9t_z3Fp.js").then((n) => n.r);
			const fn = m.saveHeartBridgeProfileFn || m.heartBridgeSaveProfileFn;
			if (!fn) throw new Error("Profile save is not available.");
			await fn({ data: {
				displayName: form.displayName,
				bio: form.bio,
				lookingFor: form.lookingFor,
				education: form.education,
				occupation: form.occupation,
				town: form.town,
				country: form.country,
				phonePrivate: form.phonePrivate,
				sharePhone: form.sharePhone,
				sharePhotos: form.sharePhotos,
				profilePublic: form.profilePublic,
				avatarUrl: form.avatarUrl
			} });
			setMsg("Profile saved. Private fields stay locked until a verified unlock.");
			await load();
		} catch (e) {
			setMsg(e instanceof Error ? e.message : "Could not save profile");
		} finally {
			setBusy(false);
		}
	}
	if (!data && !msg) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl px-4 py-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-3xl text-ink",
				children: "HeartBridge Member Dashboard"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-mute",
				children: "Loading your workspace…"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 grid grid-cols-2 gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-24 animate-pulse rounded-2xl bg-slate-100" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-24 animate-pulse rounded-2xl bg-slate-100" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-24 animate-pulse rounded-2xl bg-slate-100" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-24 animate-pulse rounded-2xl bg-slate-100" })
				]
			})
		]
	});
	const menu = [
		{
			id: "profile",
			label: "My profile",
			hint: "Personal information and introduction"
		},
		{
			id: "photos",
			label: "My photographs",
			hint: "Manage public and private photos"
		},
		{
			id: "posts",
			label: "My posts",
			hint: "Create and manage introductions"
		},
		{
			id: "paid",
			label: "Paid access",
			hint: "Manage unlockable information and prices"
		},
		{
			id: "earnings",
			label: "My earnings",
			hint: "Track commissions and transactions"
		},
		{
			id: "withdraw",
			label: "Withdrawals",
			hint: "Manage payout details and requests"
		},
		{
			id: "privacy",
			label: "Privacy and settings",
			hint: "Control visibility and permissions"
		}
	];
	function onShellTab(id) {
		if (id === "guidelines") {
			window.location.href = "/heartbridge";
			return;
		}
		setTab(id);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(HeartBridgeStudioShell, {
		active: tab,
		onTab: onShellTab,
		welcomeName: form.displayName || data?.profile?.displayName || data?.displayName || "Member",
		verified: Boolean(data?.verified || data?.profile?.verified),
		statusLabel: data?.status || "Member",
		children: [
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-950",
				children: msg
			}) : null,
			tab === "home" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-3 sm:grid-cols-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-2xl font-semibold text-slate-900",
									children: ["KES ", earningsAvailable ? (earningsAvailable / 100).toFixed(0) : "—"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-xs text-slate-500",
									children: "Available earnings"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-2xl font-semibold text-slate-900",
									children: unlocksCount || "—"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-xs text-slate-500",
									children: "Profile unlocks"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-2xl font-semibold text-slate-900",
									children: postsCount || "—"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-xs text-slate-500",
									children: "My posts"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-2xl font-semibold text-slate-900",
									children: followersCount || "—"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-xs text-slate-500",
									children: "My followers"
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-serif text-xl text-ink",
						children: "Manage your presence"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white",
						children: menu.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-slate-50",
							onClick: () => setTab(item.id),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-sm font-semibold text-slate-900",
								children: item.label
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-xs text-slate-500",
								children: item.hint
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-slate-400",
								children: "›"
							})]
						}) }, item.id))
					})] }),
					settings ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-slate-500",
						children: [
							"Admin unlock prices (KES): photos ",
							(settings.photoUnlockCents || 0) / 100,
							" · phone",
							" ",
							(settings.phoneUnlockCents || settings.unlockCents || 0) / 100,
							" · profile",
							" ",
							(settings.profileUnlockCents || 0) / 100,
							". Member commission",
							" ",
							((settings.memberCommissionBps || 0) / 100).toFixed(0),
							"%."
						]
					}) : null
				]
			}) : null,
			tab === "profile" || tab === "privacy" || tab === "photos" || tab === "paid" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DashCard, {
				title: tab === "photos" ? "Photographs" : tab === "paid" ? "Paid access" : tab === "privacy" ? "Privacy" : "My profile",
				description: "Private phone and private photos are never returned by public APIs until a verified unlock and your consent flags allow it.",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Display name",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									value: form.displayName,
									onChange: (e) => setForm({
										...form,
										displayName: e.target.value
									})
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Avatar URL (public)",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									value: form.avatarUrl,
									onChange: (e) => setForm({
										...form,
										avatarUrl: e.target.value
									})
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Town",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									value: form.town,
									onChange: (e) => setForm({
										...form,
										town: e.target.value
									})
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Occupation",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									value: form.occupation,
									onChange: (e) => setForm({
										...form,
										occupation: e.target.value
									})
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Education",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									value: form.education,
									onChange: (e) => setForm({
										...form,
										education: e.target.value
									})
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Private phone (locked until unlock + consent)",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									value: form.phonePrivate,
									onChange: (e) => setForm({
										...form,
										phonePrivate: e.target.value
									})
								})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Introduction",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: areaClass,
							rows: 4,
							value: form.bio,
							onChange: (e) => setForm({
								...form,
								bio: e.target.value
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "What I am looking for",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: areaClass,
							rows: 3,
							value: form.lookingFor,
							onChange: (e) => setForm({
								...form,
								lookingFor: e.target.value
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: form.profilePublic,
									onChange: (e) => setForm({
										...form,
										profilePublic: e.target.checked
									})
								}), "Show my profile in Find a Partner (requires verification where enabled)"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: form.sharePhone,
									onChange: (e) => setForm({
										...form,
										sharePhone: e.target.checked
									})
								}), "Allow telephone unlock after verified payment (admin price)"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: form.sharePhotos,
									onChange: (e) => setForm({
										...form,
										sharePhotos: e.target.checked
									})
								}), "Allow private photo unlock after verified payment (admin price)"]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass + " mt-4 bg-claret text-white",
						disabled: busy,
						onClick: () => void saveProfile(),
						children: busy ? "Saving…" : "Save profile"
					})
				]
			}) : null,
			tab === "posts" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DashCard, {
				title: "My posts",
				description: "Advice stories and introductions you submitted.",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/heartbridge/new",
					className: btnClass + " mb-4 inline-block bg-claret text-white",
					children: "New introduction or story"
				}), !postsCount ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-mute",
					children: "No posts yet."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "divide-y divide-line text-sm",
					children: (data.stories || []).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex flex-wrap justify-between gap-2 py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium",
							children: s.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs uppercase text-mute",
							children: s.status
						})]
					}, s.id))
				})]
			}) : null,
			tab === "earnings" || tab === "withdraw" || tab === "payments" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-3 sm:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
								label: "Available",
								value: money(earningsAvailable)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
								label: "Unlocks (paid)",
								value: unlocksCount
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
								label: "Min withdraw",
								value: money(Number(settings?.minWithdrawCents || 0))
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashCard, {
						title: "Commission history",
						description: "Only verified paid unlocks create earnings. Pending STK does not credit.",
						children: payments.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-mute",
							children: "No unlock payments yet."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "divide-y divide-line text-sm",
							children: payments.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex justify-between gap-2 py-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									money(p.amountCents),
									" · ",
									p.method || "pay",
									" · ",
									p.status
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-mute",
									children: String(p.createdAt || "").slice(0, 10)
								})]
							}, p.id))
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-mute",
						children: "Withdrawals are processed by the desk after you request payout from available earnings. Never marked paid until the actual transfer is confirmed."
					})
				]
			}) : null
		]
	});
}
//#endregion
export { HeartBridgeDashboardPage as component };

//# sourceMappingURL=heartbridge.dashboard-BH--ZOns.js.map