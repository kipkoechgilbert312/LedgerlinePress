import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as unlockPredictionFn } from "./predictions-ops-function-Bj0Bk3HD.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { t as Route } from "./predictions-CjLXbZK4.js";
import { n as SiteFrame } from "./site-frame-BiKwL-BA.js";
import { t as PaymentMethodBadges } from "./payment-method-badges-C_-4qWDX.js";
import { t as MpesaStkPrompt } from "./mpesa-stk-prompt-pzZXKLie.js";
import { t as PageAd } from "./page-ad-DjmYygA7.js";
//#region src/routes/predictions.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PredictionsPage() {
	const { chrome, predictions, featureEnabled, terms, logos } = Route.useLoaderData();
	const { user } = useCurrentUserState();
	const [payId, setPayId] = (0, import_react.useState)(null);
	const [payAmount, setPayAmount] = (0, import_react.useState)(0);
	const [note, setNote] = (0, import_react.useState)("");
	if (!featureEnabled) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "py-12 text-center text-mute",
			children: "Predictions are currently disabled by LedgerlinePress."
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-5xl px-3 py-6 sm:py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, {
					pageKey: "predictions",
					className: "mb-4"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-end justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-serif text-2xl text-claret sm:text-3xl",
						children: "Football predictions"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-mute",
						children: "Tips for upcoming matches. Premium rows unlock after payment."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/how-it-works/$key",
						params: { key: "predictions" },
						className: "rounded-lg border border-claret/40 bg-claret/5 px-3 py-1.5 text-sm font-semibold text-claret",
						children: "Click here to read how it works →"
					})]
				}),
				terms?.summary ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 rounded-lg border border-line bg-card px-3 py-2 text-sm text-mute",
					children: terms?.summary
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-xs text-mute",
					children: "Predictions are opinions only — not gambling services."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentMethodBadges, {
						logos,
						featureKey: "predictions"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6 overflow-x-auto rounded-xl border border-line shadow-sm",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full min-w-[640px] border-collapse text-left text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "bg-claret text-paper",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-3 font-semibold",
									children: "Match"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-3 font-semibold",
									children: "League"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-3 font-semibold",
									children: "Kick-off"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-3 font-semibold",
									children: "Tip"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-3 font-semibold",
									children: "Confidence"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-3 font-semibold",
									children: "Access"
								})
							]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [(predictions || []).map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: i % 2 === 0 ? "bg-card" : "bg-paper",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-3 font-semibold text-ink",
									children: p.home_team && p.away_team ? `${p.home_team} vs ${p.away_team}` : p.match_label
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-3 text-mute",
									children: p.league || "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-3 text-mute",
									children: p.kickoff_at ? new Date(p.kickoff_at).toLocaleString() : "TBC"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-3",
									children: p.locked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rounded bg-claret/10 px-2 py-0.5 text-xs font-semibold text-claret",
										children: "🔒 Premium"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold text-green-800",
										children: p.prediction
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-3",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-2 w-16 overflow-hidden rounded-full bg-line",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "h-full rounded-full bg-claret",
												style: { width: `${Math.min(100, p.confidence || 0)}%` }
											})
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs",
											children: [p.confidence, "%"]
										})]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-3",
									children: p.locked ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										className: "text-xs font-semibold text-claret underline",
										onClick: () => {
											setPayId(p.id);
											setPayAmount(p.price_cents || 5e3);
										},
										children: ["Unlock KSh ", ((p.price_cents || 5e3) / 100).toLocaleString()]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs text-green-700",
										children: "Open"
									})
								})
							]
						}, p.id)), !predictions?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							colSpan: 6,
							className: "px-3 py-8 text-center text-mute",
							children: "No live predictions yet. Check back soon."
						}) }) : null] })]
					})
				}),
				payId ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 max-w-md",
					children: [!user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/join",
								className: "font-semibold text-claret",
								children: "Register"
							}),
							" ",
							"to unlock."
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MpesaStkPrompt, {
						featureKey: "predictions",
						amountCents: payAmount,
						refId: payId,
						description: "Prediction unlock",
						onPrompted: () => {
							setNote("After PIN confirm, unlock will apply.");
							unlockPredictionFn({ data: {
								predictionId: payId,
								method: "mpesa"
							} });
						}
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "mt-2 text-xs underline",
						onClick: () => setPayId(null),
						children: "Cancel"
					})]
				}) : null,
				note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-green-800",
					children: note
				}) : null
			]
		})
	});
}
//#endregion
export { PredictionsPage as component };

//# sourceMappingURL=predictions-Bu7tG0nU.js.map