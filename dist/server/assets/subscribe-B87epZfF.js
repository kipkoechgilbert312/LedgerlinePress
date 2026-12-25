import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass, t as Field } from "./ui-DouVoCoB.js";
import { n as SiteFrame } from "./site-frame-B5nxQ-na.js";
//#region src/routes/subscribe.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function SubscribePage() {
	const [email, setEmail] = (0, import_react.useState)("");
	const [service, setService] = (0, import_react.useState)("newsletter");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	async function onSubmit(e) {
		e.preventDefault();
		setBusy(true);
		setMsg("");
		setErr("");
		try {
			const api = await import("./api-functions-fJfxkxHH.js").then((n) => n.r);
			if (typeof api.newsletterSubscribeFn === "function") await api.newsletterSubscribeFn({ data: {
				email: email.trim(),
				list: service
			} });
			else if (typeof api.subscribeEmailFn === "function") await api.subscribeEmailFn({ data: {
				email: email.trim(),
				service
			} });
			else await fetch("/api/newsletter/subscribe", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					email: email.trim(),
					service
				})
			}).catch(() => null);
			setMsg("You are subscribed. Watch your inbox to confirm if asked.");
			setEmail("");
		} catch (ex) {
			setErr(ex instanceof Error ? ex.message : "Could not subscribe. Try again.");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-lg px-4 py-14",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold uppercase tracking-[0.16em] text-claret",
				children: "Readers"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-serif text-3xl font-semibold tracking-tight",
				children: "Subscribe by email"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-3 text-sm leading-relaxed text-mute",
				children: [
					"No password and no contributor dashboard. Enter your email to follow newsletters and service alerts. Creators register under",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/register",
						className: "font-semibold text-claret hover:underline",
						children: "contributor registration"
					}),
					"."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit,
				className: "mt-8 space-y-4 rounded-3xl border border-line bg-card p-6 shadow-sm",
				children: [
					msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900",
						children: msg
					}) : null,
					err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800",
						children: err
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Email address",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass + " h-11",
							type: "email",
							required: true,
							value: email,
							onChange: (e) => setEmail(e.target.value),
							placeholder: "you@example.com",
							autoComplete: "email"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Service",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: inputClass + " h-11",
							value: service,
							onChange: (e) => setService(e.target.value),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "newsletter",
									children: "Daily / weekly newsletter"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "alerts",
									children: "Breaking alerts"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "jobs",
									children: "Jobs & CareerBridge alerts"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "savings",
									children: "Savings product updates"
								})
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: btnClass + " h-11 w-full rounded-xl",
						disabled: busy,
						children: busy ? "Subscribing…" : "Subscribe"
					})
				]
			})
		]
	}) });
}
//#endregion
export { SubscribePage as component };

//# sourceMappingURL=subscribe-B87epZfF.js.map