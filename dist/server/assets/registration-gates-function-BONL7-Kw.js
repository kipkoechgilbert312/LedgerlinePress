import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-Drz9awXo.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/registration-gates-function.ts?tss-serverfn-split
/** Public: which account types may register right now. */
var registrationGatesFn_createServerFn_handler = createServerRpc({
	id: "53249f48f3ccaba1e3da8d5235dbdec5fb38d82d6ef682d60f9a6f5be54a5886",
	name: "registrationGatesFn",
	filename: "src/lib/news/registration-gates-function.ts"
}, (opts) => registrationGatesFn.__executeServer(opts));
var registrationGatesFn = createServerFn({ method: "GET" }).handler(registrationGatesFn_createServerFn_handler, async () => {
	const mod = await import("./registration-gates.server-Cmlu9qVT.js");
	return {
		gates: await mod.getRegistrationGates(),
		list: mod.REGISTRATION_GATES
	};
});
var adminSetRegistrationGateFn_createServerFn_handler = createServerRpc({
	id: "ce3d38cdbea1093c43f640385d6909fda0da5eb1d55b526dbf116455dfb2dc04",
	name: "adminSetRegistrationGateFn",
	filename: "src/lib/news/registration-gates-function.ts"
}, (opts) => adminSetRegistrationGateFn.__executeServer(opts));
var adminSetRegistrationGateFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => ({
	key: String(d?.key ?? ""),
	enabled: d?.enabled === true
})).handler(adminSetRegistrationGateFn_createServerFn_handler, async ({ data, context }) => {
	const role = context?.user?.role;
	if (role !== "admin" && role !== "super_admin") throw new Error("Admins only");
	return (await import("./registration-gates.server-Cmlu9qVT.js")).setRegistrationGate(data.key, data.enabled);
});
//#endregion
export { adminSetRegistrationGateFn_createServerFn_handler, registrationGatesFn_createServerFn_handler };

//# sourceMappingURL=registration-gates-function-BONL7-Kw.js.map