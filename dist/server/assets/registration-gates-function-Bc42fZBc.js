import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-C8Nnoz5L.js";
import { t as authMiddleware } from "./middleware-BgO7cHFO.js";
//#region src/lib/news/registration-gates-function.ts
/** Public: which account types may register right now. */
var registrationGatesFn = createServerFn({ method: "GET" }).handler(createSsrRpc("53249f48f3ccaba1e3da8d5235dbdec5fb38d82d6ef682d60f9a6f5be54a5886"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => ({
	key: String(d?.key ?? ""),
	enabled: d?.enabled === true
})).handler(createSsrRpc("ce3d38cdbea1093c43f640385d6909fda0da5eb1d55b526dbf116455dfb2dc04"));
//#endregion
export { registrationGatesFn };

//# sourceMappingURL=registration-gates-function-Bc42fZBc.js.map