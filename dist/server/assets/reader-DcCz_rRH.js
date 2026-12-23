import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { n as RoleRegisterPanel } from "./role-auth-panel-BT-TaimO.js";
import { n as SiteFrame } from "./site-frame-DGsKzucc.js";
//#region src/routes/register/reader.tsx?tsr-split=component
/**
* Reader registration — separate from author / contributor forms.
* Invite links: /register/reader?ref=CODE or /register/reader?invite=CODE
* Autofills invite + referral fields on the form.
*/
var import_jsx_runtime = require_jsx_runtime();
function Page() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleRegisterPanel, { kind: "subscriber" }) });
}
//#endregion
export { Page as component };

//# sourceMappingURL=reader-DcCz_rRH.js.map