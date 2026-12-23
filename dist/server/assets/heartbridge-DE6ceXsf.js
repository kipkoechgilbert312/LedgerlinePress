import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { n as RoleRegisterPanel } from "./role-auth-panel-BT-TaimO.js";
import { n as SiteFrame } from "./site-frame-DGsKzucc.js";
//#region src/routes/register/heartbridge.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
function Page() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-lg px-4 py-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-center text-xs font-semibold uppercase tracking-[0.2em] text-rose-700",
				children: "HeartBridge"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 text-center font-serif text-3xl text-slate-900",
				children: "Create your account"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-center text-sm text-slate-600",
				children: "Dedicated HeartBridge registration — separate from author, employer and other site accounts."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleRegisterPanel, { kind: "heartbridge" })
			})
		]
	}) });
}
//#endregion
export { Page as component };

//# sourceMappingURL=heartbridge-DE6ceXsf.js.map