import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { Qn as placePredictionBetFn, Sr as subscribeRoomFn, Zn as listOpenMarketsFn, _r as postRoomMessageFn, gr as getRoomFn } from "./api-functions-1dd7BmeV.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { n as AutoRotatingAd } from "./ad-slot-D2TgUYh-.js";
import { t as Route } from "./rooms.football-DbFGkE67.js";
import { n as SiteFrame } from "./site-frame-D__CayXT.js";
import { t as MpesaStkPrompt } from "./mpesa-stk-prompt-IMxqyi_0.js";
//#region src/routes/rooms.football.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function FootballRoomPage() {
	const { chrome, room: initial } = Route.useLoaderData();
	const { user } = useCurrentUserState();
	const [room, setRoom] = (0, import_react.useState)(initial);
	const [body, setBody] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	const [markets, setMarkets] = (0, import_react.useState)([]);
	const [payBet, setPayBet] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		listOpenMarketsFn().then((r) => setMarkets(r.markets || [])).catch(() => []);
	}, []);
	async function refresh() {
		setRoom(await getRoomFn({ data: { kind: "football" } }));
	}
	if (!room) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "py-12 text-center text-mute",
			children: "Football room unavailable."
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto grid max-w-5xl gap-4 px-3 py-8 lg:grid-cols-[1fr_200px]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/how-it-works/football_room",
						className: "text-sm font-semibold text-claret",
						children: "Terms of use →"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-3xl text-claret",
					children: room.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm",
					children: room.description
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-mute",
					children: room.benefits
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-xs text-mute",
					children: [
						"Predictions are opinions, not betting services. Ledgerline does not operate gambling. Report scams.",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/terms",
							className: "text-claret underline",
							children: "Terms"
						}),
						"."
					]
				}),
				!user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-4 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/login",
						className: "font-semibold text-claret",
						children: "Sign in"
					}), " to participate."]
				}) : !room.canAccess ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: btnClass + " mt-4",
					onClick: () => void subscribeRoomFn({ data: { roomId: room.id } }).then((m) => {
						setNote(String(m));
						return refresh();
					}),
					children: [
						"Subscribe (",
						(room.priceCents / 100).toFixed(2),
						" / ",
						room.periodDays,
						" days)"
					]
				}) : room.commentsEnabled === false ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 rounded-lg border border-line bg-card px-3 py-3 text-sm text-mute",
					children: room.commentsNote || "Comments are currently turned off for this room. Check back later or follow match updates above."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4 max-h-[480px] space-y-2 overflow-y-auto rounded-lg border border-line bg-card p-3",
					children: room.messages?.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg bg-paper px-3 py-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold text-claret",
								children: m.authorName
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: m.body }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageActions, {
								id: m.id,
								roomKind: "football"
							})
						]
					}, m.id))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "mt-3 flex gap-2",
					onSubmit: (e) => {
						e.preventDefault();
						postRoomMessageFn({ data: {
							roomId: room.id,
							body
						} }).then(() => {
							setBody("");
							return refresh();
						}).catch((err) => setNote(String(err?.message || err)));
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " flex-1",
						value: body,
						onChange: (e) => setBody(e.target.value),
						placeholder: "Match talk, prediction, or notice…"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: btnClass,
						children: "Post"
					})]
				})] }),
				note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-green-800",
					children: note
				}) : null
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "hidden lg:block",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mx-auto max-w-3xl px-3 py-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-serif text-xl text-claret",
							children: "Predict matches"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-mute",
							children: "Room is open to read. Predicting requires sign-in and a stake set for each market. Outcomes and payouts follow published rules."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 space-y-3",
							children: [markets.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-line bg-card p-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "font-semibold text-sm",
										children: [
											m.home_team,
											" vs ",
											m.away_team
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-mute",
										children: [
											m.title,
											" · Stake KSh ",
											(m.stake_cents / 100).toLocaleString(),
											" · Win KSh ",
											(m.payout_cents / 100).toLocaleString()
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-2 flex flex-wrap gap-2",
										children: (m.options || []).map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "rounded-lg border border-claret/30 px-3 py-1.5 text-xs font-semibold text-claret",
											onClick: () => {
												if (!user) {
													setNote("Sign in to place a prediction.");
													return;
												}
												placePredictionBetFn({ data: {
													marketId: m.id,
													optionKey: o.key
												} }).then((r) => {
													setNote(r.message);
													setPayBet({
														betId: r.betId,
														amount: r.stakeCents
													});
												}).catch((e) => setNote(String(e?.message || e)));
											},
											children: o.label
										}, o.key))
									})
								]
							}, m.id)), !markets.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-mute",
								children: "No open markets yet."
							}) : null]
						}),
						payBet ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4 max-w-md",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MpesaStkPrompt, {
								featureKey: "predictions",
								amountCents: payBet.amount,
								refId: payBet.betId,
								description: "Match prediction"
							})
						}) : null
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AutoRotatingAd, {
					placement: "rail",
					slotIndex: 3,
					className: "rounded-lg border border-line p-2"
				})]
			})]
		})
	});
}
function MessageActions({ id, roomKind }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-1 flex gap-2 text-xs",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "text-mute hover:text-claret",
			onClick: () => void import("./api-functions-1dd7BmeV.js").then((n) => n.r).then((m) => m.reactRoomMessageFn({ data: {
				messageId: id,
				reaction: "like"
			} })),
			children: "Like"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "text-mute hover:text-claret",
			onClick: () => void import("./api-functions-1dd7BmeV.js").then((n) => n.r).then((m) => m.reactRoomMessageFn({ data: {
				messageId: id,
				reaction: "fire"
			} })),
			children: "🔥"
		})]
	});
}
//#endregion
export { FootballRoomPage as component };

//# sourceMappingURL=rooms.football-CLNzw3kF.js.map