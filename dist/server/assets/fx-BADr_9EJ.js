import { r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-C7qUdH9W.js";
import { t as authMiddleware } from "./middleware-2arGZ1M_.js";
//#region src/lib/news/fx.ts
var fx_exports = /* @__PURE__ */ __exportAll({
	refreshFxRatesFn: () => refreshFxRatesFn,
	saveManualFxRatesFn: () => saveManualFxRatesFn
});
createServerFn({ method: "GET" }).handler(createSsrRpc("c922656151903a0d02fd8c17c02fe34f25b2a17f8414528c787044d0f36c50d5"));
var refreshFxRatesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("f4a73d2a21f81c57317cbc31d943d80f2c0bc1a6bf2a6cb0730be149a11467fb"));
var saveManualFxRatesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({ ratesJson: String(input?.ratesJson || "{}").slice(0, 8e3) })).handler(createSsrRpc("48d89c97e61e87bbf1565aaaad31b17ad018cc121242ddc269c5fbdf615da7d3"));
//#endregion
export { fx_exports as t };

//# sourceMappingURL=fx-BADr_9EJ.js.map