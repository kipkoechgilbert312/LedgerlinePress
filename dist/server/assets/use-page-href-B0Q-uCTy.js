import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
//#region src/lib/use-page-href.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Current page URL for share links. Server and first client render use `fallback`,
* then the real URL is set after mount, so hydration never sees mismatched hrefs.
*/
function usePageHref(fallback = "") {
	const [href, setHref] = (0, import_react.useState)(fallback);
	(0, import_react.useEffect)(() => {
		setHref(window.location.href);
	}, []);
	return href;
}
//#endregion
export { usePageHref as t };

//# sourceMappingURL=use-page-href-B0Q-uCTy.js.map