import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as btnLine, i as btnClass, o as inputClass, t as Field } from "./ui-DouVoCoB.js";
import { c as readDashCache, l as rememberDashUser, o as dashCacheKey, s as lastDashUser, u as writeDashCache } from "./client-y9ixMd4p.js";
import { a as savingsDepositFn, c as savingsPublicFn, l as savingsWithdrawFn, o as savingsMineFn, s as savingsOpenFn } from "./savings-qv7v0Xdz.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { n as SiteFrame } from "./site-frame-B55LzZUp.js";
import { n as DashStat } from "./dashboard-shell-ChG5f9KT.js";
import { n as PayoutMethodCard, r as usePayout, t as StudioShell } from "./studio-shell-C2E0A4m1.js";
import { n as RoleEnhancements } from "./role-dashboard-kit-CW0EH7CT.js";
//#region src/routes/savings/index.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function money(cents, currency = "KES") {
	return `${(Number(cents) / 100).toLocaleString(void 0, {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	})} ${currency}`;
}
function aprPct(bps) {
	return (Number(bps) / 100).toFixed(2);
}
/** Simple interest for lock period: principal * (apr) * (months/12) */
function estimateInterest(principalCents, aprBps, lockMonths, type) {
	const p = Math.max(0, principalCents);
	const years = Math.max(0, lockMonths) / 12;
	const rate = Math.max(0, aprBps) / 1e4;
	if (type === "none" || rate <= 0 || years <= 0) return 0;
	if (type === "compound") return Math.round(p * (Math.pow(1 + rate, years) - 1));
	return Math.round(p * rate * years);
}
function maturityDate(lockMonths) {
	const d = /* @__PURE__ */ new Date();
	d.setMonth(d.getMonth() + Math.max(1, lockMonths));
	return d.toISOString().slice(0, 10);
}
var NAV = [
	{
		id: "overview",
		label: "Dashboard",
		icon: "▦"
	},
	{
		id: "explore",
		label: "Products",
		icon: "✎"
	},
	{
		id: "portfolio",
		label: "My portfolio",
		icon: "☰"
	},
	{
		id: "deposit",
		label: "Deposit",
		icon: "◈"
	},
	{
		id: "withdraw",
		label: "Withdrawals",
		icon: "↓"
	},
	{
		id: "payments",
		label: "Payout method",
		icon: "💳"
	}
];
function WealthBuilderPage() {
	const { user, isPending } = useCurrentUserState();
	const [settings, setSettings] = (0, import_react.useState)(null);
	const [products, setProducts] = (0, import_react.useState)([]);
	const [accounts, setAccounts] = (0, import_react.useState)([]);
	const [deposits, setDeposits] = (0, import_react.useState)([]);
	const [withdrawals, setWithdrawals] = (0, import_react.useState)([]);
	const [tab, setTab] = (0, import_react.useState)("overview");
	const [selected, setSelected] = (0, import_react.useState)(null);
	const [calcAmount, setCalcAmount] = (0, import_react.useState)("10000");
	const [accept, setAccept] = (0, import_react.useState)(false);
	const [holderName, setHolderName] = (0, import_react.useState)("");
	const [holderPhone, setHolderPhone] = (0, import_react.useState)("");
	const [payoutDestination, setPayoutDestination] = (0, import_react.useState)("");
	const [refCode, setRefCode] = (0, import_react.useState)("");
	const [depAccount, setDepAccount] = (0, import_react.useState)("");
	const [depAmount, setDepAmount] = (0, import_react.useState)("");
	const [depMethod, setDepMethod] = (0, import_react.useState)("mpesa_stk");
	const [depPhone, setDepPhone] = (0, import_react.useState)("");
	const [depRef, setDepRef] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	const [mpesaOk, setMpesaOk] = (0, import_react.useState)(false);
	const currency = settings?.currency || "KES";
	const [returning, setReturning] = (0, import_react.useState)(false);
	const [mineLoaded, setMineLoaded] = (0, import_react.useState)(false);
	const signedIn = Boolean(user) || isPending && returning;
	(0, import_react.useEffect)(() => {
		const owner = lastDashUser();
		let warm = false;
		try {
			warm = Boolean(sessionStorage.getItem("ll-dash-warm"));
		} catch {}
		setReturning(Boolean(owner) || warm);
	}, []);
	(0, import_react.useEffect)(() => {
		const owner = user?.id || lastDashUser();
		const cached = owner ? readDashCache(dashCacheKey("savings", owner)) : null;
		if (cached) applyMine(cached);
		else if (user?.id) applyMine({});
	}, [user?.id]);
	function applyMine(r) {
		setAccounts(r.accounts || []);
		setDeposits(r.deposits || []);
		setWithdrawals(r.withdrawals || []);
		setMineLoaded(Boolean(r.accounts));
	}
	async function loadPublic() {
		const r = await savingsPublicFn();
		setSettings(r.settings || {});
		setProducts(Array.isArray(r.products) ? r.products : []);
	}
	async function loadMine() {
		if (!user) return null;
		const r = await savingsMineFn();
		applyMine({
			...r,
			accounts: r.accounts || []
		});
		rememberDashUser(user.id);
		writeDashCache(dashCacheKey("savings", user.id), {
			accounts: r.accounts || [],
			deposits: r.deposits || [],
			withdrawals: r.withdrawals || []
		});
		if (r.products?.length) setProducts(r.products);
		if (r.settings) setSettings((s) => ({
			...s,
			...r.settings
		}));
		return r;
	}
	(0, import_react.useEffect)(() => {
		loadPublic().catch(() => null);
	}, []);
	(0, import_react.useEffect)(() => {
		if (user) loadMine().catch(() => null);
	}, [user?.id]);
	(0, import_react.useEffect)(() => {
		setMpesaOk(true);
	}, []);
	const calcCents = Math.round(Number(calcAmount) * 100) || 0;
	const est = (0, import_react.useMemo)(() => {
		if (!selected) return {
			interest: 0,
			maturity: 0
		};
		const interest = estimateInterest(calcCents, selected.interestAprBps, selected.lockMonths, selected.interestType || "simple");
		return {
			interest,
			maturity: calcCents + interest
		};
	}, [selected, calcCents]);
	const portfolio = (0, import_react.useMemo)(() => {
		const active = accounts.filter((a) => a.status === "active" || a.status === "locked");
		return {
			principal: active.reduce((s, a) => s + (a.principalCents || 0), 0),
			accrued: active.reduce((s, a) => s + (a.interestAccruedCents || 0), 0),
			projected: active.reduce((s, a) => s + (a.projectedInterestCents || 0), 0),
			matured: accounts.filter((a) => a.isMature || a.status === "matured"),
			pendingDep: deposits.filter((d) => d.status === "pending" || d.status === "stk_sent"),
			active
		};
	}, [accounts, deposits]);
	async function openInvestment() {
		setBusy(true);
		setErr("");
		setMsg("");
		try {
			if (!user) throw new Error("Sign in to open an investment.");
			if (!selected) throw new Error("Select a product.");
			if (!accept) throw new Error("Accept the product terms to continue.");
			if (!holderName.trim() || !holderPhone.trim()) throw new Error("Enter holder name and phone.");
			const res = await savingsOpenFn({ data: {
				productId: selected.id,
				acceptTerms: true,
				referralCode: refCode || void 0,
				holderName: holderName.trim(),
				holderPhone: holderPhone.trim(),
				payoutDestination: payoutDestination.trim() || void 0
			} });
			setMsg(res.message || "Investment account opened. Make a verified deposit to fund it.");
			const mine = await loadMine();
			const id = res.account?.id || mine?.accounts?.[0]?.id;
			if (id) setDepAccount(id);
			setTab("deposit");
			setAccept(false);
		} catch (e) {
			setErr(e instanceof Error ? e.message : "Could not open investment.");
		} finally {
			setBusy(false);
		}
	}
	async function submitDeposit() {
		setBusy(true);
		setErr("");
		setMsg("");
		try {
			const cents = Math.round(Number(depAmount) * 100);
			if (!depAccount) throw new Error("Select an investment account.");
			if (!Number.isFinite(cents) || cents <= 0) throw new Error("Enter a valid amount.");
			const res = await savingsDepositFn({ data: {
				accountId: depAccount,
				amountCents: cents,
				method: depMethod,
				paymentRef: depRef || void 0,
				phone: depPhone || void 0
			} });
			setMsg(res.message || `Deposit ${res.status || "pending"}.`);
			setDepAmount("");
			setDepRef("");
			await loadMine();
		} catch (e) {
			setErr(e instanceof Error ? e.message : "Deposit failed.");
		} finally {
			setBusy(false);
		}
	}
	async function requestWithdraw(accountId) {
		setBusy(true);
		setErr("");
		setMsg("");
		try {
			const res = await savingsWithdrawFn({ data: {
				accountId,
				destination: payoutDestination || void 0
			} });
			setMsg(res.message || "Withdrawal requested.");
			await loadMine();
		} catch (e) {
			setErr(e instanceof Error ? e.message : "Withdrawal failed.");
		} finally {
			setBusy(false);
		}
	}
	const enabled = settings?.enabled !== false;
	const panels = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-900",
			children: msg
		}) : null,
		err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-900",
			children: err
		}) : null,
		tab === "explore" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			id: "wb-products",
			className: "space-y-8",
			children: [
				products.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-slate-600",
					children: "No products are published yet. The desk will list them here when ready."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-5 sm:grid-cols-2",
					children: products.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "flex flex-col rounded-2xl border bg-white p-5 shadow-sm transition " + (selected?.id === p.id ? "border-teal-500 ring-2 ring-teal-500/30" : "border-slate-200"),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] font-semibold uppercase tracking-wider text-teal-700",
								children: [
									p.lockMonths,
									" month",
									p.lockMonths === 1 ? "" : "s",
									" · ",
									aprPct(p.interestAprBps),
									"% APR"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "mt-1 font-serif text-2xl text-slate-900",
								children: p.name
							}),
							p.summary ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-slate-600",
								children: p.summary
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "mt-4 space-y-1 text-sm text-slate-700",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
										"Min ",
										money(p.minDepositCents || settings?.minDepositCents || 0, p.currency || currency),
										p.maxDepositCents > 0 ? ` · Max ${money(p.maxDepositCents, p.currency || currency)}` : ""
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Interest: ", p.interestType === "compound" ? "Compound" : p.interestType === "none" ? "None" : "Simple"] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Estimated maturity from today: ", maturityDate(p.lockMonths)] })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "mt-5 rounded-xl bg-[#0b1220] px-4 py-2.5 text-sm font-semibold text-white",
								onClick: () => {
									setSelected(p);
									setCalcAmount(String(Math.max((p.minDepositCents || 1e5) / 100, 1e3)));
								},
								children: "Select & estimate returns"
							})
						]
					}, p.id))
				}),
				selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl border border-slate-200 bg-white p-6 shadow-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-serif text-2xl text-slate-900",
							children: selected.name
						}),
						selected.description ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-600",
							children: selected.description
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-6 grid gap-4 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Investment amount",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									inputMode: "decimal",
									value: calcAmount,
									onChange: (e) => setCalcAmount(e.target.value)
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl bg-slate-50 p-4 text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-slate-500",
										children: "Estimated interest (illustrative)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-2xl font-semibold text-slate-900",
										children: money(est.interest, selected.currency || currency)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 text-slate-500",
										children: "Estimated maturity value"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-lg font-semibold text-teal-800",
										children: money(est.maturity, selected.currency || currency)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 text-xs text-slate-500",
										children: "Estimates are not a guarantee. Final interest follows product rules and confirmed deposits only."
									})
								]
							})]
						}),
						!signedIn ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-6 text-sm text-slate-600",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/login/savings",
									className: "font-semibold text-teal-800 underline",
									children: "Sign in"
								}),
								" ",
								"or",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/register/savings",
									className: "font-semibold text-teal-800 underline",
									children: "create a Wealth Builder account"
								}),
								" ",
								"to invest."
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-6 space-y-3 border-t border-slate-100 pt-6",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Account holder full name",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: inputClass,
										value: holderName,
										onChange: (e) => setHolderName(e.target.value)
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Phone",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: inputClass,
										value: holderPhone,
										onChange: (e) => setHolderPhone(e.target.value)
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Payout destination (optional)",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: inputClass,
										value: payoutDestination,
										onChange: (e) => setPayoutDestination(e.target.value),
										placeholder: "M-Pesa number or bank details"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Referral code (optional)",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: inputClass,
										value: refCode,
										onChange: (e) => setRefCode(e.target.value)
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex items-start gap-2 text-sm text-slate-700",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										className: "mt-1",
										checked: accept,
										onChange: (e) => setAccept(e.target.checked)
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "I accept the product terms and understand funds remain locked until maturity unless the product allows early withdrawal." })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: busy,
									className: "rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60",
									onClick: () => void openInvestment(),
									children: busy ? "Opening…" : "Open investment"
								})
							]
						})
					]
				}) : null,
				settings?.howItWorks || settings?.termsHtml ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4 sm:grid-cols-2",
					children: [settings?.howItWorks ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-slate-200 bg-white p-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-serif text-xl text-slate-900",
							children: "How it works"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 whitespace-pre-wrap text-sm text-slate-600",
							children: settings.howItWorks
						})]
					}) : null, settings?.termsHtml ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-slate-200 bg-white p-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-serif text-xl text-slate-900",
							children: "Terms"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 whitespace-pre-wrap text-sm text-slate-600",
							children: settings.termsHtml
						})]
					}) : null]
				}) : null
			]
		}) : null,
		tab === "portfolio" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "space-y-6",
			children: !signedIn ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-slate-600",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/login/savings",
						className: "font-semibold text-teal-800 underline",
						children: "Sign in"
					}),
					" ",
					"to view your portfolio."
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 gap-3 sm:grid-cols-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500",
								children: "Confirmed capital"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-lg font-semibold",
								children: money(portfolio.principal, currency)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500",
								children: "Accrued interest"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-lg font-semibold",
								children: money(portfolio.accrued, currency)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500",
								children: "Projected interest"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-lg font-semibold",
								children: money(portfolio.projected, currency)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500",
								children: "Pending deposits"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-lg font-semibold",
								children: portfolio.pendingDep.length
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl border border-slate-200 bg-white p-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-serif text-xl",
						children: "Active investments"
					}), accounts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-slate-600",
						children: "No investments yet."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-4 divide-y divide-slate-100",
						children: accounts.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex flex-wrap items-start justify-between gap-3 py-3 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold text-slate-900",
								children: a.productName || "Product"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-slate-500",
								children: [
									"Principal ",
									money(a.principalCents, a.currency),
									" · Matures",
									" ",
									String(a.maturesAt).slice(0, 10),
									" · ",
									a.status,
									a.isMature ? " · mature" : ""
								]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnLine + " text-xs",
								onClick: () => {
									setDepAccount(a.id);
									setTab("deposit");
								},
								children: "Deposit"
							})]
						}, a.id))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl border border-slate-200 bg-white p-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-serif text-xl",
						children: "Deposit history"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 space-y-2 text-sm",
						children: deposits.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "text-slate-500",
							children: "No deposits yet."
						}) : deposits.slice(0, 20).map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								money(d.amountCents || d.amount_cents, d.currency || currency),
								" · ",
								d.method,
								" ·",
								" ",
								d.status
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-slate-500",
								children: String(d.createdAt || d.created_at || "").slice(0, 10)
							})]
						}, d.id))
					})]
				})
			] })
		}) : null,
		tab === "deposit" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-lg space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-serif text-2xl",
					children: "Fund an investment"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-slate-600",
					children: "Confirmed balances update only after verified payment. STK Push initiation is not payment confirmation."
				}),
				!signedIn ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/login/savings",
					className: "font-semibold text-teal-800 underline",
					children: "Sign in to deposit"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Investment account",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: inputClass,
							value: depAccount,
							onChange: (e) => setDepAccount(e.target.value),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Select…"
							}), accounts.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: a.id,
								children: (a.productName || "Product") + " · " + money(a.principalCents, a.currency)
							}, a.id))]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Amount",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							inputMode: "decimal",
							value: depAmount,
							onChange: (e) => setDepAmount(e.target.value)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Payment method",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: inputClass,
							value: depMethod,
							onChange: (e) => setDepMethod(e.target.value),
							children: [
								mpesaOk ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "mpesa_stk",
									children: "M-Pesa STK Push"
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "mpesa",
									children: "M-Pesa (manual reference)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "bank",
									children: "Bank transfer"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "other",
									children: "Other"
								})
							]
						})
					}),
					depMethod === "mpesa_stk" || depMethod === "mpesa" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "M-Pesa phone",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							value: depPhone,
							onChange: (e) => setDepPhone(e.target.value),
							placeholder: "07… or 254…"
						})
					}) : null,
					depMethod !== "mpesa_stk" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Payment reference (optional until paid)",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							value: depRef,
							onChange: (e) => setDepRef(e.target.value)
						})
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: busy,
						className: "rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60",
						onClick: () => void submitDeposit(),
						children: busy ? "Submitting…" : depMethod === "mpesa_stk" ? "Send STK Push" : "Submit deposit"
					})
				] })
			]
		}) : null,
		tab === "withdraw" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-serif text-2xl",
					children: "Withdrawals"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-slate-600",
					children: "Locked principal is only withdrawable at maturity unless the product allows early exit. Admin processes payouts."
				}),
				!signedIn ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/login/savings",
					className: "font-semibold text-teal-800 underline",
					children: "Sign in"
				}) : accounts.filter((a) => a.isMature || a.status === "matured").length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-slate-600",
					children: "No matured investments available to withdraw yet."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-3",
					children: accounts.filter((a) => a.isMature || a.status === "matured").map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 py-3 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							a.productName,
							" · ",
							money(a.principalCents + a.interestAccruedCents, a.currency)
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: btnClass + " text-xs",
							disabled: busy,
							onClick: () => void requestWithdraw(a.id),
							children: "Request withdrawal"
						})]
					}, a.id))
				}),
				withdrawals.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pt-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
						className: "font-semibold",
						children: "Withdrawal history"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 space-y-1 text-sm text-slate-600",
						children: withdrawals.slice(0, 15).map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							money(w.totalCents || w.total_cents, w.currency || currency),
							" · ",
							w.status
						] }, w.id))
					})]
				}) : null
			]
		}) : null
	] });
	if (signedIn) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignedInStudio, {
		tab,
		setTab,
		name: holderName || user?.displayName || "Member",
		ready: mineLoaded,
		enabled,
		currency,
		portfolio,
		hasAccounts: accounts.length > 0,
		children: panels
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-[#f4f6f8]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "border-b border-slate-200 bg-gradient-to-br from-[#0b1220] via-[#122033] to-[#0f2744] text-white",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-5xl px-4 py-12 sm:py-16",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase tracking-[0.2em] text-teal-300/90",
						children: "Ledgerline Wealth"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-3 max-w-2xl font-serif text-4xl font-semibold tracking-tight sm:text-5xl",
						children: "Wealth Builder"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base",
						children: "Fixed-term products with clear rates, durations and maturity values. Choose a product, review estimated returns, deposit through verified payment channels, and track your portfolio."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-8 flex flex-wrap gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "rounded-xl bg-teal-500 px-5 py-2.5 text-sm font-semibold text-[#0b1220] hover:bg-teal-400",
							onClick: () => {
								setTab("explore");
								document.getElementById("wb-products")?.scrollIntoView({ behavior: "smooth" });
							},
							children: "Explore products"
						}), user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "rounded-xl border border-white/30 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10",
							onClick: () => setTab("portfolio"),
							children: "My portfolio"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/login/savings",
							className: "rounded-xl border border-white/30 px-5 py-2.5 text-sm font-semibold text-white no-underline hover:bg-white/10",
							children: "Sign in"
						})]
					})
				]
			})
		}), !enabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mx-auto max-w-5xl px-4 py-10",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950",
				children: "Wealth Builder is temporarily unavailable. Please check back later."
			})
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-5xl px-4 py-8 sm:py-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mb-6 flex flex-wrap gap-2",
					children: [
						["explore", "Products"],
						["portfolio", "Portfolio"],
						["deposit", "Deposit"],
						["withdraw", "Withdraw"]
					].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "rounded-full px-4 py-1.5 text-sm font-semibold transition " + (tab === id ? "bg-[#0b1220] text-white" : "bg-white text-slate-700 ring-1 ring-slate-200"),
						onClick: () => setTab(id),
						children: label
					}, id))
				}),
				panels,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-10 text-center text-xs text-slate-500",
					children: "Ledgerline Wealth is operated by LedgerlinePress. Product terms, rates and availability are set by the administrator. This is not a bank deposit guarantee unless stated in the product terms."
				})
			]
		})]
	}) });
}
/** Signed-in workspace: same layout as the reporter dashboard. */
function SignedInStudio({ tab, setTab, name, ready, enabled, currency, portfolio, hasAccounts, children }) {
	const payout = usePayout();
	const show = (cents) => ready ? money(cents, currency) : "—";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudioShell, {
		nav: NAV,
		subtitle: "Wealth Builder Studio",
		shortName: "WB",
		fallbackName: "Member",
		verifiedLabel: "Verified member",
		statusLabel: "Member",
		actionLabel: "+ New investment",
		onAction: () => setTab("explore"),
		active: tab,
		onTab: setTab,
		welcomeName: name,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-4",
			children: [
				!enabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-950",
					children: "Wealth Builder is temporarily unavailable. Please check back later."
				}) : null,
				tab === "overview" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-3 sm:grid-cols-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
								label: "Confirmed capital",
								value: show(portfolio.principal)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
								label: "Accrued interest",
								value: show(portfolio.accrued)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
								label: "Projected interest",
								value: show(portfolio.projected)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
								label: "Pending deposits",
								value: ready ? portfolio.pendingDep.length : "—"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnClass + " bg-claret text-sm text-white",
								onClick: () => setTab("explore"),
								children: "Explore products"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnClass + " text-sm",
								onClick: () => setTab("deposit"),
								children: "Deposit"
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
						title: "Get started",
						items: [
							{
								label: "Open your first investment",
								done: hasAccounts
							},
							{
								label: "Fund it with a verified deposit",
								done: portfolio.principal > 0
							},
							{
								label: "Add a payout method",
								done: payout.saved
							}
						]
					})
				] }) : null,
				tab === "payments" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PayoutMethodCard, { payout }) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					hidden: tab === "payments" || !enabled,
					children
				})
			]
		})
	});
}
//#endregion
export { WealthBuilderPage as component };

//# sourceMappingURL=savings-PlgplGXv.js.map