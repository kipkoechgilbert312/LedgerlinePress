import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-CZA2nk0J.js";
import { t as authMiddleware } from "./middleware-BaWlsr5r.js";
createServerFn({ method: "GET" }).validator((d) => d || {}).handler(createSsrRpc("9b9aca38d5bf3ca611ec84fd12e36ae19c97765c192f757aeb0cfbb1f1ecc354"));
var listTenantsAdminFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("d376b017dde020707908e646c9bc25458b594a3a109d7729efe59a333b6a7202"));
var createTenantAdminFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("e3e2a2ca01859ff254a04645b3be2d7c9b4af7f005effc3466def126b41ea408"));
var getTenantPublicFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("eef0069d89bc54779f616caa9780e9d61ef248ea500bc844fda9c5eac09283ec"));
//#endregion
export { getTenantPublicFn as n, listTenantsAdminFn as r, createTenantAdminFn as t };

//# sourceMappingURL=tenant-function-oKkiKLQG.js.map