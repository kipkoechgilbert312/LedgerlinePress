import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as Route } from "./_code-yv5VKJMd.js";
//#region src/routes/go/$code.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var SplitComponent = function GoPage() {
	const { dest } = Route.useLoaderData();
	(0, import_react.useEffect)(() => {
		window.location.replace(dest);
	}, [dest]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		style: {
			fontFamily: "system-ui",
			padding: 24
		},
		children: "Redirecting…"
	});
};
//#endregion
export { SplitComponent as component };

//# sourceMappingURL=_code-D4xiLPP-.js.map