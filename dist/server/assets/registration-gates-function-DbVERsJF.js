import { r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-Ds-6jnEx.js";
import { t as authMiddleware } from "./middleware-DHYMBJAw.js";
//#region src/lib/news/registration-gates-function.ts
var registration_gates_function_exports = /* @__PURE__ */ __exportAll({
	adminSetRegistrationGateFn: () => adminSetRegistrationGateFn,
	registrationGatesFn: () => registrationGatesFn
});
/** Public: which account types may register right now. */
var registrationGatesFn = createServerFn({ method: "GET" }).handler(createSsrRpc("53249f48f3ccaba1e3da8d5235dbdec5fb38d82d6ef682d60f9a6f5be54a5886"));
/** Admin only: open or close registration for one account type. */
var adminSetRegistrationGateFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => ({
	key: String(d?.key ?? ""),
	enabled: d?.enabled === true
})).handler(createSsrRpc("ce3d38cdbea1093c43f640385d6909fda0da5eb1d55b526dbf116455dfb2dc04"));
//#endregion
export { registration_gates_function_exports as n, adminSetRegistrationGateFn as t };

//# sourceMappingURL=registration-gates-function-DbVERsJF.js.map