import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
//#region src/components/ui.tsx
var import_jsx_runtime = require_jsx_runtime();
var inputClass = "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none";
var areaClass = "min-h-36 w-full border border-line bg-card px-3 py-3 text-base leading-relaxed text-ink outline-none";
var btnClass = "inline-flex h-11 items-center justify-center bg-claret px-4 text-sm font-semibold text-paper disabled:opacity-50";
var btnLine = "inline-flex h-11 items-center justify-center border border-ink bg-card px-4 text-sm font-semibold text-ink disabled:opacity-50";
function Field({ label, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "block space-y-1.5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-sm font-semibold text-ink",
			children: label
		}), children]
	});
}
function Notice({ error, note }) {
	if (!error && !note) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: error ? "text-sm font-semibold text-claret" : "text-sm font-semibold text-ink",
		role: "status",
		children: error || note
	});
}
//#endregion
export { btnLine as a, btnClass as i, Notice as n, inputClass as o, areaClass as r, Field as t };

//# sourceMappingURL=ui-DouVoCoB.js.map