import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as btnLine, i as btnClass, o as inputClass, r as areaClass, t as Field } from "./ui-DouVoCoB.js";
import { Er as sendMessageFn, Jt as getMyAuthorProfileFn, Ln as listMyThreadsFn, Yt as updateMyAuthorProfileFn, Zt as myReporterDashboardFn } from "./api-functions-Bm_HFQTF.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { n as SiteFrame } from "./site-frame-B55LzZUp.js";
import { t as useDashData } from "./use-dash-data-Bo12uMDL.js";
import { n as DashStat, t as DashCard } from "./dashboard-shell-ChG5f9KT.js";
import { n as PayoutMethodCard, r as usePayout, t as StudioShell } from "./studio-shell-C2E0A4m1.js";
import { t as ContentMonitorPanel } from "./content-monitor-panel-BWSp7RqW.js";
import { n as RoleEnhancements, r as moneyFmt, t as RoleEarningsPanel } from "./role-dashboard-kit-CW0EH7CT.js";
//#region src/components/reporter-studio-shell.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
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
function ReporterStudioShell(props) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudioShell, {
		...props,
		nav: NAV,
		subtitle: "Community Reporter Studio",
		shortName: "CR",
		fallbackName: "Reporter",
		verifiedLabel: "Verified reporter",
		actionLabel: "+ Submit story",
		onAction: () => props.onTab("submit")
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
	if (!isPending && !user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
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
	const { data, error: loadError, reload } = useDashData("reporter", () => myReporterDashboardFn());
	const payout = usePayout();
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
	async function loadThreads() {
		try {
			const r = await listMyThreadsFn();
			setThreads(r.threads || []);
		} catch {
			setThreads([]);
		}
	}
	(0, import_react.useEffect)(() => {
		loadThreads();
		getMyAuthorProfileFn().then((p) => {
			setDisplayName(p.displayName || "");
			setHandle(p.handle || "");
			setEmail(p.email || "");
			setBio(p.bio || "");
			setAvatarUrl(p.avatarUrl || "");
		}).catch(() => null);
	}, []);
	async function saveProfile() {
		setProfileBusy(true);
		setMsg("");
		try {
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
			await reload();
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
			await sendMessageFn({ data: {
				subject: msgSubject || "Message from community reporter",
				body: msgBody
			} });
			setMsg("Message sent to LedgerlinePress admin.");
			setMsgBody("");
			setMsgSubject("");
			await loadThreads();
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
		statusLabel: !data ? "Member" : approved ? "Verified" : "Pending verification",
		children: [
			msg || loadError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-950",
				children: msg || loadError
			}) : null,
			data && !approved ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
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
							value: data ? posts.length : "—"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
							label: "Published",
							value: data ? published.length : "—"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
							label: "Pending review",
							value: data ? pending.length : "—"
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
							done: payout.saved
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
			tab === "payments" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PayoutMethodCard, { payout }) : null,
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

//# sourceMappingURL=reporters.dashboard-BU1ZzWRJ.js.map