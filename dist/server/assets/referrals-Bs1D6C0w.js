import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as btnLine, i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { d as trackReferralVisitFn, o as myReferralDashboardFn } from "./growth-function-Cw_g6zzC.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { t as Route } from "./referrals-DmDxBeWr.js";
import { n as SiteFrame } from "./site-frame-DGsKzucc.js";
import { t as ShareButtons } from "./share-buttons-Ds_9IRXP.js";
//#region src/routes/referrals/index.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function money(cents, cur = "KES") {
	return `${cur} ${(cents / 100).toLocaleString(void 0, { minimumFractionDigits: 2 })}`;
}
function ReferralsPage() {
	const { chrome } = Route.useLoaderData();
	const search = Route.useSearch();
	const { user } = useCurrentUserState();
	const [data, setData] = (0, import_react.useState)(null);
	const [err, setErr] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (search.ref) trackReferralVisitFn({ data: {
			code: search.ref,
			path: "/referrals",
			visitorKey: typeof window !== "undefined" ? localStorage.getItem("vid") || "" : ""
		} });
	}, [search.ref]);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		myReferralDashboardFn().then(setData).catch((e) => setErr(String(e?.message || e)));
	}, [user]);
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-lg px-4 py-16 text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-2xl text-claret",
					children: "Refer & earn"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-mute",
					children: "Create an account to get your referral link and track earnings."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex justify-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/join",
						className: btnClass,
						children: "Register"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/login",
						className: btnLine,
						children: "Sign in"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-sm",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/how-it-works/$key",
						params: { key: "referrals" },
						className: "text-claret underline",
						children: "How it works"
					})
				})
			]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-3xl px-4 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-2xl text-claret",
					children: "Referral dashboard"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-mute",
					children: "Share your link. When people join or complete qualifying actions, you can earn (LedgerlinePress rates)."
				}),
				err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-red-700",
					children: err
				}) : null,
				data ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 rounded-xl border border-line bg-card p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold uppercase text-mute",
								children: "Your link"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-2 flex flex-wrap gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass + " flex-1 min-w-[200px]",
									readOnly: true,
									value: data.link
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: btnClass,
									onClick: () => void navigator.clipboard?.writeText(data.link),
									children: "Copy"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-xs text-mute",
								children: ["Code: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: data.code })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShareButtons, {
								className: "mt-4",
								url: data.link,
								title: "Join me on Ledgerline",
								entityType: "referral",
								entityId: data.code,
								referralCode: data.code
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 grid gap-3 sm:grid-cols-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-line bg-card p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs text-mute",
									children: "Visits"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xl font-bold",
									children: data.stats.visits
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-line bg-card p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs text-mute",
									children: "Conversions"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xl font-bold",
									children: data.stats.conversions
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-line bg-card p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs text-mute",
									children: "Viral coeff."
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xl font-bold",
									children: data.stats.viralCoefficient
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-line bg-card p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs text-mute",
									children: "Earned"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xl font-bold",
									children: money(data.stats.earnedCents, data.settings.currency)
								})]
							})
						]
					}),
					data.settings.enabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-3 text-sm text-mute",
						children: [
							"Bonuses (admin): signup ",
							money(data.settings.signupBonusCents, data.settings.currency),
							" · provider ",
							money(data.settings.providerBonusCents, data.settings.currency),
							" · customer ",
							money(data.settings.customerBonusCents, data.settings.currency)
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-sm text-amber-800",
						children: "Referral program is currently paused by LedgerlinePress."
					}),
					data.features?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-4 text-xs text-mute",
						children: data.features.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							f.label,
							": ",
							f.enabled ? "on" : "off"
						] }, f.key))
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-semibold",
							children: "Recent activity"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "mt-2 space-y-1 text-sm",
							children: [(data.recent || []).map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "rounded border border-line bg-card px-3 py-2",
								children: [
									r.path || "/",
									" · ",
									r.converted ? `converted (${r.convertType})` : "visit",
									" ·",
									" ",
									r.createdAt ? new Date(r.createdAt).toLocaleString() : ""
								]
							}, i)), !data.recent?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "text-mute",
								children: "No visits yet — share your link."
							}) : null]
						})]
					})
				] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-8 text-mute",
					children: "Loading dashboard…"
				})
			]
		})
	});
}
//#endregion
export { ReferralsPage as component };

//# sourceMappingURL=referrals-Bs1D6C0w.js.map