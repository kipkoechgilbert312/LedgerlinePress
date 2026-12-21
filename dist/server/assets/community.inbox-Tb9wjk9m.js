import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { Nn as listMyThreadsFn, Sr as sendMessageFn, lr as listConversationsFn, ur as listMessagesFn } from "./api-functions-CAmKKfK4.js";
import { t as PUBLIC_CONTACT_HINT } from "./messaging-access-CYFD6lkH.js";
import { n as useCurrentUserState } from "./use-current-user-Co-LHYs9.js";
import { t as Route } from "./community.inbox-BfncbQks.js";
import { n as SiteFrame } from "./site-frame-CbKK8XgV.js";
//#region src/routes/community.inbox.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function InboxPage() {
	const { chrome } = Route.useLoaderData();
	const { user } = useCurrentUserState();
	const [convs, setConvs] = (0, import_react.useState)([]);
	const [active, setActive] = (0, import_react.useState)(null);
	const [messages, setMessages] = (0, import_react.useState)([]);
	const [body, setBody] = (0, import_react.useState)("");
	const [allowedMessaging, setAllowedMessaging] = (0, import_react.useState)(null);
	const [err, setErr] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (!user?.id) return;
		listMyThreadsFn().then((r) => setAllowedMessaging(r.allowed !== false)).catch(() => setAllowedMessaging(false));
		listConversationsFn().then(setConvs).catch((e) => setErr(String(e.message || e)));
	}, [user?.id]);
	(0, import_react.useEffect)(() => {
		if (!active || !user?.id) return;
		listMessagesFn({ data: { conversationId: active } }).then(setMessages).catch(() => setMessages([]));
	}, [active, user?.id]);
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "py-12 text-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/login",
				className: "text-[#1877f2] font-semibold",
				children: "Sign in"
			}), " to use inbox."]
		})
	});
	if (allowedMessaging === false) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-lg px-4 py-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-2xl text-claret",
					children: "Inbox"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-ink",
					children: PUBLIC_CONTACT_HINT
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-4 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/contact",
							className: "font-semibold text-claret underline",
							children: "Contact form"
						}),
						" · ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/help",
							className: "font-semibold text-claret underline",
							children: "Help"
						}),
						" · ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/support",
							className: "font-semibold text-claret underline",
							children: "Support"
						})
					]
				})
			]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto grid max-w-4xl gap-3 px-3 py-6 md:grid-cols-[240px_1fr]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "rounded-lg border border-line bg-card p-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-2 flex items-center justify-between px-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-semibold",
						children: "Inbox"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/community",
						className: "text-xs text-[#1877f2]",
						children: "Feed"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "max-h-[70vh] space-y-1 overflow-y-auto text-sm",
					children: [convs.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "p-2 text-mute",
						children: "No chats yet"
					}) : null, convs.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: `w-full rounded px-2 py-2 text-left hover:bg-[#f0f2f5] ${active === c.id ? "bg-[#e7f3ff]" : ""}`,
						onClick: () => setActive(c.id),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold",
							children: c.otherName
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "truncate text-xs text-mute",
							children: c.lastBody
						})]
					}) }, c.id))]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "flex min-h-[420px] flex-col rounded-lg border border-line bg-card",
				children: [!active ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "m-auto text-sm text-mute",
					children: "Select a conversation or message someone from their profile."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex-1 space-y-2 overflow-y-auto p-3",
					children: messages.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `max-w-[80%] rounded-2xl px-3 py-2 text-sm ${m.mine ? "ml-auto bg-[#1877f2] text-white" : "bg-[#f0f2f5]"}`,
						children: [!m.mine ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] font-semibold opacity-80",
							children: m.senderName
						}) : null, m.body]
					}, m.id))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "flex gap-2 border-t border-line p-2",
					onSubmit: (e) => {
						e.preventDefault();
						sendMessageFn({ data: {
							conversationId: active,
							body
						} }).then(() => {
							setBody("");
							return listMessagesFn({ data: { conversationId: active } }).then(setMessages);
						});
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
				})] }), err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "p-2 text-sm text-red-600",
					children: err
				}) : null]
			})]
		})
	});
}
//#endregion
export { InboxPage as component };

//# sourceMappingURL=community.inbox-Tb9wjk9m.js.map