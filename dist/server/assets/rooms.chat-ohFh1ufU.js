import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { Gn as reactRoomMessageFn, Sr as subscribeRoomFn, _r as postRoomMessageFn, gr as getRoomFn } from "./api-functions-1dd7BmeV.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { n as AutoRotatingAd } from "./ad-slot-D2TgUYh-.js";
import { t as Route } from "./rooms.chat-Dyc49AVY.js";
import { n as SiteFrame } from "./site-frame-D__CayXT.js";
//#region src/routes/rooms.chat.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ChatRoomPage() {
	const { chrome, room: initial } = Route.useLoaderData();
	const { user } = useCurrentUserState();
	const [room, setRoom] = (0, import_react.useState)(initial);
	const [body, setBody] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	async function refresh() {
		const r = await getRoomFn({ data: { kind: "chat" } });
		setRoom(r);
	}
	if (!room) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "py-12 text-center text-mute",
			children: "Chat room is not available."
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
						href: "/how-it-works/chatroom",
						className: "text-sm font-semibold text-claret",
						children: "Terms of use →"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-3xl text-claret",
					children: room.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-ink",
					children: room.description
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-mute",
					children: room.benefits
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-xs text-mute",
					children: [
						"Adult content is prohibited. Ledgerline is not responsible for private deals between users. See",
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
					className: "mt-4 rounded-lg border border-line bg-card p-4 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/login",
						className: "font-semibold text-claret",
						children: "Sign in"
					}), " and verify your account to join the conversation."]
				}) : !room.canAccess ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 rounded-lg border border-line bg-card p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm",
						children: [
							"This room requires a subscription (",
							(room.priceCents / 100).toFixed(2),
							" for ",
							room.periodDays,
							" days)."
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass + " mt-2",
						onClick: () => void subscribeRoomFn({ data: { roomId: room.id } }).then((m) => {
							setNote(String(m));
							return refresh();
						}),
						children: "Get access"
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 max-h-[480px] space-y-2 overflow-y-auto rounded-lg border border-line bg-card p-3",
					children: [room.messages?.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg bg-paper px-3 py-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs font-semibold text-claret",
								children: [
									m.authorName,
									" · ",
									new Date(m.createdAt).toLocaleString()
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: m.body }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-1 flex gap-2 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "text-mute hover:text-claret",
									onClick: () => void reactRoomMessageFn({ data: {
										messageId: m.id,
										reaction: "like"
									} }),
									children: "Like"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "text-mute hover:text-claret",
									onClick: () => void reactRoomMessageFn({ data: {
										messageId: m.id,
										reaction: "fire"
									} }),
									children: "🔥"
								})]
							})
						]
					}, m.id)), !room.messages?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-mute",
						children: "No messages yet. Start a civil discussion."
					}) : null]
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
						}).catch((err) => setNote(String(err.message || err)));
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " flex-1",
						value: body,
						onChange: (e) => setBody(e.target.value),
						placeholder: "Message…"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: btnClass,
						children: "Send"
					})]
				})] }),
				note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-green-800",
					children: note
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-sm",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "text-claret",
						children: "← Home"
					})
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
				className: "hidden lg:block",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AutoRotatingAd, {
					placement: "rail",
					slotIndex: 2,
					className: "rounded-lg border border-line p-2"
				})
			})]
		})
	});
}
//#endregion
export { ChatRoomPage as component };

//# sourceMappingURL=rooms.chat-ohFh1ufU.js.map