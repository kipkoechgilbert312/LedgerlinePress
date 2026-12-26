import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import "./ui-DouVoCoB.js";
import { n as myVerificationStatusFn } from "./verification-function-X5Lyvtyj.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { t as Route } from "./account-DgWaiXPj.js";
import { n as SiteFrame } from "./site-frame-BnTsK9W6.js";
import { o as unifiedUserDashboardFn, r as openSupportTicketFn } from "./publisher-finance-function-CnzeFfKJ.js";
//#region src/routes/account.tsx?tsr-split=component
/**
* Unified user dashboard (feature 37)
*/
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function AccountPage() {
	const { chrome } = Route.useLoaderData();
	const user = useCurrentUserState();
	const [data, setData] = (0, import_react.useState)(null);
	const [subject, setSubject] = (0, import_react.useState)("");
	const [body, setBody] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [verif, setVerif] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (user.user) myVerificationStatusFn().then(setVerif).catch(() => {});
	}, [user.user]);
	async function load() {
		try {
			const d = await unifiedUserDashboardFn();
			setData(d);
		} catch (e) {
			setMsg(e.message);
		}
	}
	async function ticket(e) {
		e.preventDefault();
		try {
			await openSupportTicketFn({ data: {
				subject,
				body
			} });
			setMsg("Support ticket opened.");
			setSubject("");
			setBody("");
			await load();
		} catch (err) {
			setMsg(err.message);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-3xl px-4 py-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-3xl font-bold",
					children: "My account"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-slate-600",
					children: "Wallet, memberships, payments, support — one place."
				}),
				!user.user && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/join",
						className: "text-teal-800 underline",
						children: "Sign in"
					})
				}),
				user.user && verif && !verif.dashboardActive && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-semibold text-amber-900",
							children: "Dashboard inactive"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-sm text-amber-800",
							children: ["Your elegant dashboard activates after LedgerlinePress verifies your account.", verif.settings?.verificationFeeCents > 0 ? ` A small fee of ${(verif.settings.verificationFeeCents / 100).toFixed(0)} KES may apply.` : ""]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/verify-account",
							className: "inline-flex h-11 items-center justify-center bg-claret px-4 text-sm font-semibold text-paper disabled:opacity-50 mt-3 inline-block bg-claret text-white",
							children: "Get verified"
						})
					]
				}),
				user.user && (!verif || verif.dashboardActive) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "inline-flex h-11 items-center justify-center bg-claret px-4 text-sm font-semibold text-paper disabled:opacity-50 mt-4",
						onClick: () => void load(),
						children: "Refresh"
					}),
					msg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm",
						children: msg
					}),
					data && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 space-y-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "rounded-xl border border-slate-200 p-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-semibold",
									children: "Wallet (KES)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-2 text-sm",
									children: [
										"Available: ",
										(Number(data.wallet?.available_cents || 0) / 100).toLocaleString(),
										" · Pending:",
										" ",
										(Number(data.wallet?.pending_cents || 0) / 100).toLocaleString(),
										" · Reserved:",
										" ",
										(Number(data.wallet?.reserved_cents || 0) / 100).toLocaleString(),
										" · Withdrawn:",
										" ",
										(Number(data.wallet?.withdrawn_cents || 0) / 100).toLocaleString()
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "rounded-xl border border-slate-200 p-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-semibold",
									children: "Recent payments"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
									className: "mt-2 space-y-1 text-sm",
									children: [(data.payments || []).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
										String(p.purpose),
										" · ",
										Number(p.amount_cents) / 100,
										" · ",
										String(p.status)
									] }, String(p.id))), !data.payments?.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
										className: "text-slate-500",
										children: "None yet"
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "rounded-xl border border-slate-200 p-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-semibold",
										children: "Support"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
										onSubmit: ticket,
										className: "mt-2 space-y-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none w-full",
												placeholder: "Subject",
												value: subject,
												onChange: (e) => setSubject(e.target.value),
												required: true
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
												className: "min-h-36 w-full border border-line bg-card px-3 py-3 text-base leading-relaxed text-ink outline-none w-full",
												rows: 3,
												value: body,
												onChange: (e) => setBody(e.target.value),
												required: true
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "submit",
												className: "inline-flex h-11 items-center justify-center bg-claret px-4 text-sm font-semibold text-paper disabled:opacity-50",
												children: "Open ticket"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "mt-3 text-sm",
										children: (data.tickets || []).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
											String(t.subject),
											" · ",
											String(t.status)
										] }, String(t.id)))
									})
								]
							})
						]
					})
				] })
			]
		})
	});
}
//#endregion
export { AccountPage as component };

//# sourceMappingURL=account-DcKamYVR.js.map