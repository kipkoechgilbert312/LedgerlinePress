import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as Navigate } from "./useNavigate-OMjWysX7.js";
import { i as btnClass, o as inputClass, r as areaClass } from "./ui-DouVoCoB.js";
import { Er as sendMessageFn, Ln as listMyThreadsFn } from "./api-functions--Y-h8BAz.js";
import { t as PUBLIC_CONTACT_HINT } from "./messaging-access-CYFD6lkH.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { t as Route } from "./messages-BLWcAmjt.js";
import { n as SiteFrame } from "./site-frame-0HiG-PEz.js";
//#region src/routes/messages.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function MessagesPage() {
	const { chrome } = Route.useLoaderData();
	const { user, isPending } = useCurrentUserState();
	const [threads, setThreads] = (0, import_react.useState)([]);
	const [allowed, setAllowed] = (0, import_react.useState)(null);
	const [body, setBody] = (0, import_react.useState)("");
	const [subject, setSubject] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!user) {
			setAllowed(null);
			return;
		}
		listMyThreadsFn().then((r) => {
			setThreads(r.threads || []);
			setAllowed(r.allowed !== false);
		}).catch(() => {
			setThreads([]);
			setAllowed(false);
		});
	}, [user?.id]);
	if (!isPending && !user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, { to: "/login" });
	async function send(e) {
		e.preventDefault();
		if (!allowed) return;
		setBusy(true);
		setNote("");
		setErr("");
		try {
			await sendMessageFn({ data: {
				subject: subject || "Message to admin",
				body
			} });
			setNote("Message sent to LedgerlinePress admin. They will respond when available.");
			setBody("");
			setSubject("");
			const x = await listMyThreadsFn();
			setThreads(x.threads || []);
		} catch (error) {
			setErr(String(error?.message || error || "Could not send message"));
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-xl px-4 py-8",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-2xl text-claret",
				children: "Messages"
			}), allowed === false ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 space-y-4 rounded-2xl border border-line bg-card p-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-ink",
					children: PUBLIC_CONTACT_HINT
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "list-disc space-y-1 pl-5 text-sm text-mute",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/contact",
							className: "font-semibold text-claret hover:underline",
							children: "Contact form"
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/help",
							className: "font-semibold text-claret hover:underline",
							children: "Help"
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/support",
							className: "font-semibold text-claret hover:underline",
							children: "Support"
						}) }),
						chrome?.contactEmail ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							"Email:",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								className: "font-semibold text-claret hover:underline",
								href: `mailto:${chrome.contactEmail}`,
								children: chrome.contactEmail
							})
						] }) : null
					]
				})]
			}) : allowed === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-sm text-mute",
				children: "Checking access…"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-sm text-mute",
					children: [
						"Message box for chatting with ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "LedgerlinePress admin / desk staff only" }),
						". Authors cannot message other authors here — use this for support, payouts, and editorial questions."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: send,
					className: "mt-6 space-y-3 rounded-2xl border border-line bg-card p-5 shadow-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "mb-1 block text-xs font-semibold uppercase tracking-wider text-mute",
							children: "Subject"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							value: subject,
							onChange: (e) => setSubject(e.target.value),
							placeholder: "Subject"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "mb-1 block text-xs font-semibold uppercase tracking-wider text-mute",
							children: "Message"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: areaClass,
							rows: 5,
							required: true,
							value: body,
							onChange: (e) => setBody(e.target.value),
							placeholder: "Write your message to admin…"
						})] }),
						err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-red-700",
							children: err
						}) : null,
						note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-emerald-800",
							children: note
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: btnClass,
							disabled: busy || !body.trim(),
							children: busy ? "Sending…" : "Send to admin"
						})
					]
				}),
				threads.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-semibold text-ink",
						children: "Recent threads"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 space-y-2",
						children: threads.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded-lg border border-line bg-card px-3 py-2 text-sm",
							children: [
								t.subject || "Thread",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-mute",
									children: t.created_at ? String(t.created_at).slice(0, 10) : ""
								})
							]
						}, t.id))
					})]
				}) : null
			] })]
		})
	});
}
//#endregion
export { MessagesPage as component };

//# sourceMappingURL=messages-CtGBDccd.js.map