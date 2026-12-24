import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass } from "./ui-DouVoCoB.js";
import { t as Route } from "./acknowledge-BlrOapC-.js";
import { n as SiteFrame } from "./site-frame-Dr3BNUpV.js";
import { t as buyerAcknowledgeFn } from "./minishop-complete-function-iwkgYjXD.js";
//#region src/routes/market/acknowledge.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function AckPage() {
	const { token } = Route.useSearch();
	const [msg, setMsg] = (0, import_react.useState)("");
	const [done, setDone] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-md px-4 py-16 text-center space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-2xl text-claret",
				children: "Confirm delivery"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-mute",
				children: "Confirm you received your parcel. This marks the order as delivered and helps release the seller payout."
			}),
			!done ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: btnClass,
				disabled: !token,
				onClick: () => void buyerAcknowledgeFn({ data: { token } }).then((r) => {
					setMsg(r.message);
					setDone(true);
				}).catch((e) => setMsg(e?.message || "Failed")),
				children: "I received my parcel"
			}) : null,
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-teal-800",
				children: msg
			}) : null
		]
	}) });
}
//#endregion
export { AckPage as component };

//# sourceMappingURL=acknowledge-B9nGmJX1.js.map