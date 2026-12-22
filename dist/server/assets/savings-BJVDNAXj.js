import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass, t as Field } from "./ui-DouVoCoB.js";
import { r as previewAuthFetchOptions, t as authClient } from "./client-y9ixMd4p.js";
import { n as SiteFrame } from "./site-frame-D6kHQdLt.js";
//#region src/routes/register/savings.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function SavingsRegisterPage() {
	const [name, setName] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)("");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-md px-4 py-12",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold uppercase tracking-widest text-claret",
				children: "Savings"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-serif text-3xl text-ink",
				children: "Create a savings account"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-sm text-mute",
				children: [
					"This registration is only for locking savings and managing deposits. It is",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "not" }),
					" an author or newsroom account. Writers should use",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/register/author",
						className: "text-claret underline",
						children: "author registration"
					}),
					"."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-8 space-y-4",
				onSubmit: (e) => {
					e.preventDefault();
					setError("");
					setBusy(true);
					(async () => {
						try {
							const result = await authClient.signUp.email({
								email: email.trim(),
								password,
								name: name.trim() || email.split("@")[0],
								fetchOptions: previewAuthFetchOptions({ onSuccess: () => {} })
							});
							if (result.error) {
								setError(result.error.message || "Could not create account.");
								return;
							}
							try {
								const { ensureProfileFn } = await import("./api-functions-DNmF6Jwo.js").then((n) => n.r);
								await ensureProfileFn({ data: {
									referralCode: "",
									inviteCode: "",
									preferredRole: "subscriber",
									phone: phone.trim()
								} });
							} catch {}
							window.location.href = "/savings";
						} catch (err) {
							setError(err instanceof Error ? err.message : "Registration failed.");
						} finally {
							setBusy(false);
						}
					})();
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Full name",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							value: name,
							onChange: (e) => setName(e.target.value),
							required: true
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Email",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							type: "email",
							value: email,
							onChange: (e) => setEmail(e.target.value),
							required: true,
							autoComplete: "email"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Phone (used to protect your savings account)",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							value: phone,
							onChange: (e) => setPhone(e.target.value),
							placeholder: "+254…",
							autoComplete: "tel"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Password",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							type: "password",
							value: password,
							onChange: (e) => setPassword(e.target.value),
							required: true,
							minLength: 8,
							autoComplete: "new-password"
						})
					}),
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-amber-800",
						children: error
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: btnClass + " w-full",
						disabled: busy,
						children: busy ? "Creating account…" : "Create savings account"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-6 text-center text-sm text-mute",
				children: [
					"Already have a savings login?",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/login",
						search: { redirect: "/savings" },
						className: "font-semibold text-claret",
						children: "Sign in"
					})
				]
			})
		]
	}) });
}
//#endregion
export { SavingsRegisterPage as component };

//# sourceMappingURL=savings-BJVDNAXj.js.map