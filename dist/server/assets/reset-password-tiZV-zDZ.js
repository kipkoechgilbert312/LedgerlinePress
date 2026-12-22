import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass, t as Field } from "./ui-DouVoCoB.js";
import { t as authClient } from "./client-y9ixMd4p.js";
import { t as Route } from "./reset-password-DsPmEUiY.js";
//#region src/routes/reset-password.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ResetPasswordPage() {
	const { token: tokenFromSearch } = Route.useSearch();
	const token = (0, import_react.useMemo)(() => {
		if (tokenFromSearch) return tokenFromSearch;
		if (typeof window === "undefined") return "";
		return new URLSearchParams(window.location.search).get("token") || "";
	}, [tokenFromSearch]);
	const [password, setPassword] = (0, import_react.useState)("");
	const [confirm, setConfirm] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	const [done, setDone] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "flex min-h-screen items-center justify-center bg-paper px-6 py-12",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md space-y-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/",
					className: "text-sm font-semibold text-claret",
					children: "Ledgerline"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-3 font-serif text-4xl",
					children: "Set a new password"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-mute",
					children: "Choose a strong password (10+ characters, upper, lower, number, symbol)."
				})
			] }), done ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-semibold text-ink",
					children: "Password updated. You can sign in now."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/login",
					className: btnClass + " inline-block",
					children: "Sign in"
				})]
			}) : !token ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-semibold text-claret",
					children: "Missing reset token. Use the link from your email, or request a new one."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/login",
					className: "font-semibold text-claret",
					children: "Back to sign in"
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "space-y-4",
				onSubmit: (e) => {
					e.preventDefault();
					setError("");
					if (password !== confirm) {
						setError("Passwords do not match.");
						return;
					}
					if (password.length < 10) {
						setError("Password must be at least 10 characters.");
						return;
					}
					setBusy(true);
					(async () => {
						try {
							const { error: err } = await authClient.resetPassword({
								newPassword: password,
								token
							});
							if (err) setError(err.message || "Reset failed. Request a new link.");
							else setDone(true);
						} catch (err) {
							setError(err instanceof Error ? err.message : "Reset failed.");
						} finally {
							setBusy(false);
						}
					})();
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "New password",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "password",
							autoComplete: "new-password",
							minLength: 10,
							className: inputClass,
							value: password,
							onChange: (e) => setPassword(e.target.value),
							required: true
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Confirm password",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "password",
							autoComplete: "new-password",
							minLength: 10,
							className: inputClass,
							value: confirm,
							onChange: (e) => setConfirm(e.target.value),
							required: true
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: btnClass + " w-full",
						disabled: busy,
						children: busy ? "Saving…" : "Update password"
					}),
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-semibold text-claret",
						children: error
					}) : null
				]
			})]
		})
	});
}
//#endregion
export { ResetPasswordPage as component };

//# sourceMappingURL=reset-password-tiZV-zDZ.js.map