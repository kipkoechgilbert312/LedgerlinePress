import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
//#region src/components/optimized-image.tsx
var import_jsx_runtime = require_jsx_runtime();
/**
* Image helper tuned for Core Web Vitals:
* - width/height or aspect box to reduce CLS
* - lazy + async decode by default (eager when priority)
* - decoding=async
*/
function OptimizedImage({ src, alt = "", width, height, priority = false, aspectClass, className = "", ...rest }) {
	if (!src) return null;
	const img = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src,
		alt,
		width,
		height,
		loading: priority ? "eager" : "lazy",
		decoding: "async",
		fetchPriority: priority ? "high" : "auto",
		className: className || "h-full w-full object-cover",
		...rest
	});
	if (aspectClass) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "overflow-hidden bg-line/30 " + aspectClass,
		children: img
	});
	return img;
}
//#endregion
export { OptimizedImage as t };

//# sourceMappingURL=optimized-image-BnzAVL2t.js.map