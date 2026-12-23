import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as Route } from "./guide-511bRtC9.js";
import { t as InfoPage } from "./info-page-C4qkNp5t.js";
//#region src/routes/guide.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
var SplitComponent = function Guide() {
	const data = Route.useLoaderData();
	if (!data) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InfoPage, {
		data,
		showRates: true
	});
};
//#endregion
export { SplitComponent as component };

//# sourceMappingURL=guide-BYXYl_Jl.js.map