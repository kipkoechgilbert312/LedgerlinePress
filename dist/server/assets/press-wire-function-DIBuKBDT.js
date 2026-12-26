import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-GJGPx8Uo.js";
//#region src/lib/news/press-wire-function.ts
var listPressPackagesFn = createServerFn({ method: "GET" }).handler(createSsrRpc("f39a378d3db2665606c487883c92907801fe3697f7f781cdf5a1dd8d7248b953"));
var listPressReleasesFn = createServerFn({ method: "GET" }).validator((data = {}) => data).handler(createSsrRpc("877fdebdb7a43a2618e6b201e2ad9f1841f40a5184d2a75275a634883587ebd0"));
var getPressReleaseFn = createServerFn({ method: "GET" }).validator((data) => data).handler(createSsrRpc("92259105d341efd845167e70be322e1852c90cae64c4f6760cde0ea5e3042855"));
var submitPressReleaseFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("9cac75a38d7a111cb00cc65f7492ba9c6447b654a4327eaf2a65f7663b6e0c1f"));
createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("590e343dfaed7a52a0588446a6b749cfb128ea09b4e9bf91564ea3ed3ebd64e2"));
createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("49490041a4678a3ca2249e3dbb454924f0f17b52440486b1813c560ab078297a"));
//#endregion
export { submitPressReleaseFn as i, listPressPackagesFn as n, listPressReleasesFn as r, getPressReleaseFn as t };

//# sourceMappingURL=press-wire-function-DIBuKBDT.js.map