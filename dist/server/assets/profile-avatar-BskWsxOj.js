import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
//#region src/components/profile-avatar.tsx
var import_jsx_runtime = require_jsx_runtime();
var sizes = {
	sm: "h-9 w-9 text-xs",
	md: "h-14 w-14 text-lg",
	lg: "h-16 w-16 text-xl",
	xl: "h-24 w-24 text-2xl"
};
function ProfileAvatar({ src, name = "?", style = "half", size = "md", className = "", verified = false }) {
	const box = sizes[size] || sizes.md;
	const rounded = style === "full" ? "rounded-2xl" : "rounded-full";
	const objectPos = style === "half" ? "object-[center_20%]" : "object-cover";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `relative shrink-0 ${box} ${className}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `h-full w-full overflow-hidden bg-sand ${rounded}`,
			children: src ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src,
				alt: name,
				className: `h-full w-full object-cover ${objectPos}`
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex h-full w-full items-center justify-center font-semibold text-mute",
				children: (name || "?")[0]?.toUpperCase()
			})
		}), verified ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-claret text-[9px] text-white",
			title: "Verified by LedgerlinePress",
			children: "✓"
		}) : null]
	});
}
//#endregion
export { ProfileAvatar as t };

//# sourceMappingURL=profile-avatar-BskWsxOj.js.map