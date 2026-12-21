import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, n as Notice, o as inputClass, r as areaClass, t as Field } from "./ui-DouVoCoB.js";
import { n as useCurrentUserState } from "./use-current-user-Co-LHYs9.js";
import { n as SiteFrame } from "./site-frame-CBnJNGNe.js";
//#region src/routes/help.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function HelpPage() {
	const { user } = useCurrentUserState();
	const [chrome, setChrome] = (0, import_react.useState)(null);
	const [email, setEmail] = (0, import_react.useState)("");
	const [subject, setSubject] = (0, import_react.useState)("");
	const [body, setBody] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)("general");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	const [mine, setMine] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		(async () => {
			const { getHome } = await import("./api-functions-D9t_z3Fp.js").then((n) => n.r);
			setChrome((await getHome()).chrome);
		})();
	}, []);
	(0, import_react.useEffect)(() => {
		if (!user?.id) return;
		(async () => {
			try {
				const { mySupportTicketsFn } = await import("./api-functions-D9t_z3Fp.js").then((n) => n.r);
				setMine(await mySupportTicketsFn());
			} catch {}
		})();
	}, [user?.id]);
	if (!chrome) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "p-8 text-mute",
		children: "Loading…"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteFrame, {
		chrome,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-4xl",
				children: "Help & support"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-mute",
				children: "Customer care can help with registration, payments, and account access. Complex issues are escalated to the right team."
			}),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Notice, { note: msg })
			}) : null,
			err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-sm text-claret",
				children: err
			}) : null,
			!user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-6 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/login",
					className: "text-claret font-semibold",
					children: "Sign in"
				}), " to submit a support ticket."]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-8 max-w-xl space-y-3",
				onSubmit: (e) => {
					e.preventDefault();
					(async () => {
						setErr("");
						setMsg("");
						try {
							const { supportCreateTicketFn, mySupportTicketsFn } = await import("./api-functions-D9t_z3Fp.js").then((n) => n.r);
							await supportCreateTicketFn({ data: {
								email,
								subject,
								body,
								category
							} });
							setMsg("Ticket submitted. Customer care will respond on your desk messages and this page.");
							setSubject("");
							setBody("");
							setMine(await mySupportTicketsFn());
						} catch (ex) {
							setErr(ex instanceof Error ? ex.message : "Could not submit");
						}
					})();
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Email",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							value: email,
							onChange: (e) => setEmail(e.target.value),
							required: true
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Category",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: inputClass,
							value: category,
							onChange: (e) => setCategory(e.target.value),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "general",
									children: "General"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "registration",
									children: "Registration / login"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "payment",
									children: "Payment / payout"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "account",
									children: "Account"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "technical",
									children: "Technical"
								})
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Subject",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							value: subject,
							onChange: (e) => setSubject(e.target.value),
							required: true
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Describe the issue",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: areaClass,
							rows: 5,
							value: body,
							onChange: (e) => setBody(e.target.value),
							required: true
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: btnClass,
						children: "Submit ticket"
					})
				]
			}),
			mine.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-10",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-serif text-2xl",
					children: "Your tickets"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3 divide-y divide-line border-y border-line text-sm",
					children: mine.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "py-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold",
								children: t.subject
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-mute",
								children: [" · ", t.status]
							}),
							t.resolution ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-mute",
								children: t.resolution
							}) : null
						]
					}, t.id))
				})]
			}) : null
		]
	});
}
//#endregion
export { HelpPage as component };

//# sourceMappingURL=help-ZfBp7Mz5.js.map