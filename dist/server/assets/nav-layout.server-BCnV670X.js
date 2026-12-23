import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-BFhDUYAI.js";
import { t as authMiddleware } from "./middleware-DWfcLciA.js";
//#region src/lib/news/nav-layout.server.ts
/**
* Admin nav + chrome: reorder, enable/disable, move top↔footer, add items,
* sticky / hide top & footer bars.
*/
var getChromeSettingsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("4c6c0ca6a4a471688f50558171b3c9ebd4c88b861b5560e12af0aac07d622c5b"));
var adminSaveChromeSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("94ebc206f33201ee38b64824a8387700923fbbed1a219487fb8a73187414dbba"));
var adminListAllNavLinksFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("6402cee7d2df186554054ae29f10cd721e6e3dcdb59536872e6e48de477c69a8"));
/** Public: only enabled links for a location (top includes location in top|both). */
var listPublicNavFn = createServerFn({ method: "GET" }).validator((d) => d || {}).handler(createSsrRpc("617e0f4018b56b7a69de3211bb49935f4d5357a655b3345cd4219599317ee769"));
var adminSaveNavLinkFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("f93f4e2689f97b7b8fecc38912eec7c6ddb2d000d4368f1170136a3602c78674"));
var adminDeleteNavLinkFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("a2a0b114d47a7ef000497f9ef9a17017afcd77136b9b487e0594bea6d62c396a"));
/** Reorder + optional move location in one shot (drag-and-drop save). */
var adminReorderNavLinksFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("fad6e375c9821099a098a05a256f8e0c90904aeaab13d8843e451de22afb5d58"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("3c26c597f6e83273b4c2c33c8f525630fd08eae67a57656914e71e46c1394324"));
//#endregion
export { adminDeleteNavLinkFn, adminListAllNavLinksFn, adminReorderNavLinksFn, adminSaveChromeSettingsFn, adminSaveNavLinkFn, getChromeSettingsFn, listPublicNavFn };

//# sourceMappingURL=nav-layout.server-BCnV670X.js.map