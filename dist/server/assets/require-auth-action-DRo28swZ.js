import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { Jt as serviceAccessSettingsFn } from "./api-functions-CAmKKfK4.js";
import { i as siteActionSettingsFn } from "./verification-function-BgDXgoAQ.js";
import { n as useCurrentUserState } from "./use-current-user-Co-LHYs9.js";
import { n as AuthModalTrigger } from "./auth-modal-DmPiNb-b.js";
import "./gates-zGuhkLqV.js";
//#region src/components/require-auth-action.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var cachedSettings = null;
function useRequireSignIn() {
	const { user, isPending } = useCurrentUserState();
	const [settings, setSettings] = (0, import_react.useState)(cachedSettings);
	(0, import_react.useEffect)(() => {
		if (cachedSettings) return;
		Promise.all([siteActionSettingsFn().catch(() => ({ requireSignInForActions: true })), serviceAccessSettingsFn().catch(() => ({ requireRegistrationForServices: true }))]).then(([s, svc]) => {
			cachedSettings = {
				requireSignInForActions: s.requireSignInForActions !== false,
				requireRegistrationForServices: svc.requireRegistrationForServices !== false
			};
			setSettings(cachedSettings);
		}).catch(() => {
			cachedSettings = {
				requireSignInForActions: true,
				requireRegistrationForServices: true
			};
			setSettings(cachedSettings);
		});
	}, []);
	const require = settings?.requireSignInForActions !== false || settings?.requireRegistrationForServices !== false;
	return {
		user,
		isPending,
		requireSignIn: require,
		blocked: require && !user && !isPending,
		ready: settings != null || !require
	};
}
/** Button that only fires onClick when signed in (if site requires it). */
function RequireAuthButton({ children, onClick, disabled, signInLabel = "Sign in to continue", className = "", ...rest }) {
	const { blocked, isPending } = useRequireSignIn();
	if (blocked) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthModalTrigger, {
		mode: "login",
		kind: "author",
		className: `${className} opacity-70`,
		children
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		className,
		disabled: disabled || isPending,
		onClick,
		...rest,
		children
	});
}
/** Render children only when action is allowed; otherwise show sign-in prompt. */
function RequireAuthGate({ children, fallback }) {
	const { blocked, isPending } = useRequireSignIn();
	if (isPending) return null;
	if (blocked) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: fallback ?? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "text-sm text-mute",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/login",
				className: "text-claret underline",
				children: "Sign in"
			}),
			" ",
			"to like, comment, or post. Required by LedgerlinePress."
		]
	}) });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
}
//#endregion
export { RequireAuthGate as n, RequireAuthButton as t };

//# sourceMappingURL=require-auth-action-DRo28swZ.js.map