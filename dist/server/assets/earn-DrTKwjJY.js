import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as btnLine, i as btnClass, o as inputClass, t as Field } from "./ui-DouVoCoB.js";
import { a as rotatingAdsFn } from "./ad-networks-9Jh0ARuz.js";
import { Dr as adSurfacesFn, Gr as requestAccountDeleteFn } from "./api-functions-CWfW-hv-.js";
import { l as startEarnDepositFn, o as requestReaderPayoutFn, r as readerDashboardFn } from "./reader-earn-yXe-aGMH.js";
import { a as setMyCountryFn } from "./payment-gateways-tbcl9lVY.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { n as AutoRotatingAd } from "./ad-slot-WPdq5yJH.js";
import { t as Route } from "./earn-IIo3JRgX.js";
import { n as SiteFrame } from "./site-frame-DwDrbvAp.js";
import { r as ReaderWallet } from "./finance-operations-DdS8kAkL.js";
import { t as ContentMonitorPanel } from "./content-monitor-panel-BjjU03X_.js";
import { a as getMyWalletFn, o as listEarningsProgrammesFn } from "./platform-core-function-B94EkSYf.js";
//#region src/components/dashboard-ad.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var STAFF = /* @__PURE__ */ new Set([
	"admin",
	"super_admin",
	"editor",
	"support",
	"accountant",
	"desk"
]);
/**
* Optional ad on user-facing dashboards (earn, author tools).
* Never shown to admin / super_admin / other staff roles.
* Never shows an empty Sponsored shell when no creatives exist.
*/
function DashboardAd({ surface = "earn" }) {
	const { user } = useCurrentUserState();
	const [ok, setOk] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		(async () => {
			try {
				const s = await adSurfacesFn();
				if (!s.adsEnabled) {
					setOk(false);
					return;
				}
				if (surface === "earn" && !s.earn) {
					setOk(false);
					return;
				}
				if (surface === "author" && !s.author) {
					setOk(false);
					return;
				}
				if (surface === "dashboard" && !s.dashboards) {
					setOk(false);
					return;
				}
				const role = user?.role || "";
				if (STAFF.has(role)) {
					setOk(false);
					return;
				}
				const items = ((await rotatingAdsFn({ data: { placement: "home" } }).catch(() => ({ items: [] })))?.items || []).filter((i) => i && i.kind && i.kind !== "empty");
				setOk(items.length > 0);
			} catch {
				setOk(false);
			}
		})();
	}, [surface, user]);
	if (!ok) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "my-4 overflow-hidden rounded-lg border border-line bg-card/80",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AutoRotatingAd, {
			placement: "home",
			slotIndex: 3,
			className: "px-2 py-2"
		})
	});
}
//#endregion
//#region src/components/earnings-eligibility-notice.tsx
/**
* Transparent earnings copy — never implies guaranteed or automatic income.
*/
function EarningsEligibilityNotice({ className = "", compact = false }) {
	if (compact) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-xs text-slate-500 " + className,
		children: "Earnings depend on eligible activity, programme rules, and available revenue — not on visiting the site alone. Rates and eligibility are set by LedgerlinePress."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 " + className,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-semibold text-slate-900",
			children: "How earnings work"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
			className: "mt-2 list-disc space-y-1 pl-5 text-slate-600",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Only qualifying activities under active programmes can create rewards." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Balances may be pending until review, fraud checks, and revenue availability." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Minimum payout thresholds and schedules are administrator-configured." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "LedgerlinePress does not pay simply for opening pages or creating empty accounts." })
			]
		})]
	});
}
//#endregion
//#region src/routes/earn.tsx?tsr-split=component
function money(cents, currency) {
	return `${(cents / 100).toFixed(2)} ${currency}`;
}
function EarnDashboardPage() {
	const { chrome } = Route.useLoaderData();
	const { user, isPending } = useCurrentUserState();
	const [data, setData] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [programmeList, setProgrammeList] = (0, import_react.useState)([]);
	const [wallet, setWallet] = (0, import_react.useState)(null);
	async function load() {
		try {
			const d = await readerDashboardFn();
			setData(d);
			setError("");
			const [progs, w] = await Promise.all([listEarningsProgrammesFn().catch(() => null), getMyWalletFn().catch(() => null)]);
			const list = Array.isArray(progs) ? progs : progs?.programmes;
			setProgrammeList(Array.isArray(list) ? list : []);
			setWallet(w);
		} catch (e) {
			setError(e instanceof Error ? e.message : "Could not load dashboard.");
			setData(null);
		}
	}
	(0, import_react.useEffect)(() => {
		if (user?.id) load();
	}, [user?.id]);
	const programmes = programmeList;
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "py-12 text-center text-mute",
			children: "Loading…"
		})
	});
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-lg px-4 py-12 text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-3xl",
					children: "Earn with Ledgerline"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-mute",
					children: "Sign in to see programmes you may qualify for — rewards follow eligible activity and admin rules, not visits alone."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/join",
					className: btnClass + " mt-6 inline-block",
					children: "Create account"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/login",
					className: btnLine + " mt-3 ml-2 inline-block",
					children: "Sign in"
				})
			]
		})
	});
	if (!data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-lg px-4 py-12",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-claret",
				children: error || "Loading your earnings…"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: btnLine + " mt-4",
				onClick: () => void load(),
				children: "Retry"
			})]
		})
	});
	const s = data.settings;
	const p = data.profile;
	const inviteUrl = typeof window !== "undefined" ? `${window.location.origin}/register/reader?ref=${p.referralCode}` : `/register/reader?ref=${p.referralCode}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteFrame, {
		chrome,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-2xl px-4 py-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-3xl",
					children: "Reader dashboard"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EarningsEligibilityNotice, {})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mt-6 rounded-2xl border bg-white p-5 shadow-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-semibold text-slate-900",
							children: "Active programmes"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-slate-500",
							children: "These are real administrator-configured programmes. Eligibility is required — nothing is paid for visiting alone."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-3 space-y-3",
							children: programmes.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "text-sm text-slate-500",
								children: "No active programmes right now. Check back after admin publishes one."
							}) : programmes.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "rounded-xl border border-slate-100 px-3 py-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "font-medium text-sm",
										children: [p.name, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "ml-2 text-xs text-slate-500",
											children: [(p.rewardCents / 100).toFixed(2), " KES base"]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-600",
										children: p.description
									}),
									p.rulesMd ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-[11px] text-slate-500 whitespace-pre-wrap",
										children: p.rulesMd
									}) : null
								]
							}, p.id))
						}),
						wallet ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 grid grid-cols-3 gap-2 text-center text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-lg bg-slate-50 p-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-500",
										children: "Pending"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-semibold",
										children: ((wallet.balance?.pendingCents || 0) / 100).toFixed(2)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-lg bg-slate-50 p-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-500",
										children: "Available"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-semibold",
										children: ((wallet.balance?.availableCents || 0) / 100).toFixed(2)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-lg bg-slate-50 p-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-500",
										children: "Paid"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-semibold",
										children: ((wallet.balance?.paidCents || 0) / 100).toFixed(2)
									})]
								})
							]
						}) : null
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "hidden" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mb-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContentMonitorPanel, {
						title: "Your activity & content",
						defaultDays: 30
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardAd, { surface: "earn" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-mute",
					children: "Simple view of reading rewards. Writers still use the full Desk for story earnings."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 rounded-lg border border-line bg-card p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm font-semibold",
						children: [
							"Account status:",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: p.earnStatus === "approved" ? "text-green-700" : "text-amber-700",
								children: p.earnStatus
							})
						]
					}), p.earnStatus !== "approved" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 space-y-3 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-mute",
								children: s.verifyInfo
							}),
							s.verifyDepositEnabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								className: "space-y-2",
								onSubmit: (e) => {
									e.preventDefault();
									setBusy(true);
									setNote("");
									startEarnDepositFn({ data: {
										purpose: "reader",
										phone
									} }).then((res) => {
										setNote(res.message);
										if (res.ok) load();
									}).finally(() => setBusy(false));
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: `M-Pesa number (deposit ${money(s.verifyDepositCents, s.currency)})`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: inputClass,
										value: phone,
										onChange: (e) => setPhone(e.target.value),
										placeholder: "07xxxxxxxx",
										required: true
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									className: btnClass,
									disabled: busy,
									children: "Pay deposit for instant approval"
								})]
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-mute",
								children: "Or wait for admin review. Admins approve from Desk → People → Earn approvals."
							})
						]
					}) : null]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 grid gap-3 sm:grid-cols-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-lg border border-line p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs uppercase text-mute",
								children: "Balance"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 font-serif text-2xl",
								children: money(data.balanceCents, s.currency)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-lg border border-line p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs uppercase text-mute",
								children: "Pending"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 font-serif text-2xl",
								children: money(data.pendingCents, s.currency)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-lg border border-line p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs uppercase text-mute",
								children: "Paid out"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 font-serif text-2xl",
								children: money(data.paidOutCents, s.currency)
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 grid gap-3 sm:grid-cols-4 text-center text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded border border-line p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-2xl font-semibold",
								children: data.articlesRead
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-mute",
								children: "Articles read"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded border border-line p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-2xl font-semibold",
								children: data.articlesShared
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-mute",
								children: "Shared"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded border border-line p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-2xl font-semibold",
								children: data.articlesLiked
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-mute",
								children: "Liked"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded border border-line p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-2xl font-semibold",
								children: data.articlesReacted
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-mute",
								children: "Reacted"
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderWallet, {})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 rounded-lg border border-line p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-semibold",
							children: "Withdraw to M-Pesa"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-sm text-mute",
							children: [
								"Minimum: ",
								money(s.minPayoutCents, s.currency),
								". Available when your account is approved."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							className: "mt-3 flex flex-wrap items-end gap-2",
							onSubmit: (e) => {
								e.preventDefault();
								setBusy(true);
								setNote("");
								requestReaderPayoutFn({ data: { mpesaPhone: phone } }).then((res) => {
									setNote(res.message);
									if (res.ok) load();
								}).finally(() => setBusy(false));
							},
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "M-Pesa phone",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									value: phone,
									onChange: (e) => setPhone(e.target.value),
									placeholder: "07xxxxxxxx",
									required: true
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: btnClass,
								disabled: busy || !data.canWithdraw,
								children: "Request withdrawal"
							})]
						})
					]
				}),
				s.inviteEnabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 rounded-lg border border-line p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-semibold",
							children: "Invite a friend"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-sm text-mute",
							children: [
								"Share your link. When they join and start using the site, you both get a bonus (you: ",
								money(s.inviteBonusCents, s.currency),
								", them: ",
								money(s.welcomeBonusCents, s.currency),
								")."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 flex flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass + " flex-1",
								readOnly: true,
								value: inviteUrl
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnLine,
								onClick: () => {
									navigator.clipboard?.writeText(inviteUrl);
									setNote("Invite link copied.");
								},
								children: "Copy link"
							})]
						})
					]
				}) : null,
				p.role === "author" || p.role === "subscriber" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 rounded-lg border border-line bg-card/50 p-4 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-semibold",
							children: "Authors"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-mute",
							children: s.authorVerifyInfo
						}),
						s.authorVerifyDepositEnabled && p.earnStatus !== "approved" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: btnLine + " mt-2",
							disabled: busy,
							onClick: () => {
								setBusy(true);
								startEarnDepositFn({ data: {
									purpose: "author",
									phone
								} }).then((res) => setNote(res.message)).finally(() => setBusy(false));
							},
							children: [
								"Author deposit (",
								money(s.authorVerifyDepositCents, s.currency),
								")"
							]
						}) : null
					]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "Recent activity"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 divide-y divide-line text-sm",
						children: (data.recent || []).length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "py-3 text-mute",
							children: "No earnings yet. Read an article to start."
						}) : data.recent.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex justify-between gap-2 py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [r.kind, r.title ? ` · ${r.title}` : ""] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "shrink-0 text-mute",
								children: money(r.amountCents, s.currency)
							})]
						}, i))
					})]
				}),
				note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-sm text-green-800",
					children: note
				}) : null,
				error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-claret",
					children: error
				}) : null
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-10 rounded-lg border border-line bg-card p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 rounded-lg border border-line bg-card p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-serif text-xl",
							children: "Payout country & methods"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-mute",
							children: "We show payment methods available for your country (M-Pesa in Kenya, Paystack in Nigeria, PayPal/bank/USDT worldwide, etc.)."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2 flex flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "earn-country",
								className: inputClass + " w-24",
								placeholder: "KE",
								defaultValue: "KE",
								maxLength: 2
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnClass,
								onClick: () => {
									const country = (document.getElementById("earn-country")?.value || "KE").toUpperCase();
									setMyCountryFn({ data: { country } }).then((r) => {
										alert(`Country ${r.country}. Methods: ${(r.methods || []).map((m) => m.name).join(", ")}`);
									});
								},
								children: "Save country"
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-serif text-xl",
					children: "Request account deletion"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-mute",
					children: "You cannot delete your account yourself. Submit a reason; LedgerlinePress staff will review."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: btnLine + " mt-2",
					onClick: () => {
						const reason = prompt("Why do you want your account deleted?");
						if (!reason) return;
						requestAccountDeleteFn({ data: { reason } }).then((m) => alert(String(m)));
					},
					children: "Request deletion"
				})
			]
		})]
	});
}
//#endregion
export { EarnDashboardPage as component };

//# sourceMappingURL=earn-DrTKwjJY.js.map