import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
//#region src/components/hub-category-bar.tsx
var import_jsx_runtime = require_jsx_runtime();
/**
* Horizontal category chips for hub feeds (admin-managed via hub_categories).
*/
function HubCategoryBar({ categories, active, onSelect }) {
	const list = categories.length ? categories : [{
		slug: "all",
		name: "All"
	}];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]",
		children: list.map((c) => {
			const on = active === c.slug || active === "" && c.slug === "all";
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => onSelect(c.slug === "all" ? "" : c.slug),
				className: "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition " + (on ? "bg-slate-900 text-white" : "border border-slate-200 bg-white text-slate-700 hover:border-slate-400"),
				children: c.name
			}, c.slug);
		})
	});
}
//#endregion
export { HubCategoryBar as t };

//# sourceMappingURL=hub-category-bar-dWp5N9vE.js.map