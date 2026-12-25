import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { i as requestEmailVerificationFn, t as confirmEmailVerificationFn } from "./verification-seo-function-D0hzX4b4.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { t as Route } from "./verify-email-DUOQaOYC.js";
import { n as SiteFrame } from "./site-frame-B5nxQ-na.js";
//#region src/routes/verify-email.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function VerifyEmailPage() {
	const { chrome } = Route.useLoaderData();
	const { token } = Route.useSearch();
	const { user } = useCurrentUserState();
	const [msg, setMsg] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!token) return;
		setBusy(true);
		confirmEmailVerificationFn({ data: { token } }).then((r) => setMsg(r.message)).catch((e) => setErr(String(e?.message || e))).finally(() => setBusy(false));
	}, [token]);
	async function request() {
		setBusy(true);
		setErr("");
		try {
			const r = await requestEmailVerificationFn({ data: { email } });
			setMsg(r.message);
		} catch (e) {
			setErr(String(e?.message || e));
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-md px-3 py-12",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-2xl text-claret",
					children: "Verify your email"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-mute",
					children: "Required for some services that need email or system verification before full access."
				}),
				token ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-sm",
					children: busy ? "Confirming…" : msg || err
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6 space-y-3",
					children: !user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/login",
							className: "text-claret font-semibold",
							children: "Sign in"
						}), " first."]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass,
						type: "email",
						placeholder: "Email (optional if account has one)",
						value: email,
						onChange: (e) => setEmail(e.target.value)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						disabled: busy,
						onClick: () => void request(),
						children: "Send verification link"
					})] })
				}),
				msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-green-800",
					children: msg
				}) : null,
				err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-claret",
					children: err
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/onboarding",
					className: "mt-6 inline-block text-sm text-claret underline",
					children: "Back to onboarding"
				})
			]
		})
	});
}
//#endregion
export { VerifyEmailPage as component };

//# sourceMappingURL=verify-email-Cvmhgm-a.js.map