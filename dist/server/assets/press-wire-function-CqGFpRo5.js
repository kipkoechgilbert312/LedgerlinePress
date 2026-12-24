import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/press-wire-function.ts?tss-serverfn-split
var listPressPackagesFn_createServerFn_handler = createServerRpc({
	id: "f39a378d3db2665606c487883c92907801fe3697f7f781cdf5a1dd8d7248b953",
	name: "listPressPackagesFn",
	filename: "src/lib/news/press-wire-function.ts"
}, (opts) => listPressPackagesFn.__executeServer(opts));
var listPressPackagesFn = createServerFn({ method: "GET" }).handler(listPressPackagesFn_createServerFn_handler, async () => (await import("./press-wire.server-DyIhdUv8.js")).listPressPackagesFn());
var listPressReleasesFn_createServerFn_handler = createServerRpc({
	id: "877fdebdb7a43a2618e6b201e2ad9f1841f40a5184d2a75275a634883587ebd0",
	name: "listPressReleasesFn",
	filename: "src/lib/news/press-wire-function.ts"
}, (opts) => listPressReleasesFn.__executeServer(opts));
var listPressReleasesFn = createServerFn({ method: "GET" }).validator((data = {}) => data).handler(listPressReleasesFn_createServerFn_handler, async ({ data }) => (await import("./press-wire.server-DyIhdUv8.js")).listPressReleasesFn({ data }));
var getPressReleaseFn_createServerFn_handler = createServerRpc({
	id: "92259105d341efd845167e70be322e1852c90cae64c4f6760cde0ea5e3042855",
	name: "getPressReleaseFn",
	filename: "src/lib/news/press-wire-function.ts"
}, (opts) => getPressReleaseFn.__executeServer(opts));
var getPressReleaseFn = createServerFn({ method: "GET" }).validator((data) => data).handler(getPressReleaseFn_createServerFn_handler, async ({ data }) => (await import("./press-wire.server-DyIhdUv8.js")).getPressReleaseFn({ data }));
var submitPressReleaseFn_createServerFn_handler = createServerRpc({
	id: "9cac75a38d7a111cb00cc65f7492ba9c6447b654a4327eaf2a65f7663b6e0c1f",
	name: "submitPressReleaseFn",
	filename: "src/lib/news/press-wire-function.ts"
}, (opts) => submitPressReleaseFn.__executeServer(opts));
var submitPressReleaseFn = createServerFn({ method: "POST" }).validator((data) => data).handler(submitPressReleaseFn_createServerFn_handler, async ({ data }) => (await import("./press-wire.server-DyIhdUv8.js")).submitPressReleaseFn({ data }));
var confirmPressPaymentFn_createServerFn_handler = createServerRpc({
	id: "590e343dfaed7a52a0588446a6b749cfb128ea09b4e9bf91564ea3ed3ebd64e2",
	name: "confirmPressPaymentFn",
	filename: "src/lib/news/press-wire-function.ts"
}, (opts) => confirmPressPaymentFn.__executeServer(opts));
var confirmPressPaymentFn = createServerFn({ method: "POST" }).validator((data) => data).handler(confirmPressPaymentFn_createServerFn_handler, async ({ data }) => (await import("./press-wire.server-DyIhdUv8.js")).confirmPressPaymentFn({ data }));
var adminReviewPressReleaseFn_createServerFn_handler = createServerRpc({
	id: "49490041a4678a3ca2249e3dbb454924f0f17b52440486b1813c560ab078297a",
	name: "adminReviewPressReleaseFn",
	filename: "src/lib/news/press-wire-function.ts"
}, (opts) => adminReviewPressReleaseFn.__executeServer(opts));
var adminReviewPressReleaseFn = createServerFn({ method: "POST" }).validator((data) => data).handler(adminReviewPressReleaseFn_createServerFn_handler, async ({ data }) => (await import("./press-wire.server-DyIhdUv8.js")).adminReviewPressReleaseFn({ data }));
//#endregion
export { adminReviewPressReleaseFn_createServerFn_handler, confirmPressPaymentFn_createServerFn_handler, getPressReleaseFn_createServerFn_handler, listPressPackagesFn_createServerFn_handler, listPressReleasesFn_createServerFn_handler, submitPressReleaseFn_createServerFn_handler };

//# sourceMappingURL=press-wire-function-CqGFpRo5.js.map