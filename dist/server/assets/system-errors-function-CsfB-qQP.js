import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-DDHr-Na6.js";
import { t as authMiddleware } from "./middleware-BafaKAkN.js";
//#region src/lib/news/system-errors-function.ts
var reportSystemErrorFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("b0bca25cab12754d930c04fc27c894b7b352be0d419b457105f410048f398ec3"));
var adminGetErrorWithCodeFn = createServerFn({ method: "GET" }).validator((data) => data).handler(createSsrRpc("a356dc4d7b14c78ac064d3da7b1ea0112c6fd22c12472e2f04988d833afdd3f3"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("cbb9735dfd4cf84c1545c2c5dcbc4f5148f74c742448a3e1a97c76bbab64b22b"));
createServerFn({ method: "GET" }).handler(createSsrRpc("a1dd67098974dd7d61fa5e98a58f02c3dd9d8b5a482063071f1064413ba3e8a7"));
createServerFn({ method: "GET" }).validator((data) => data).handler(createSsrRpc("15e90a4530c9b1d1d60a853b2f0809b6de671c0d42e64200431f7937572e7d63"));
//#endregion
export { reportSystemErrorFn as n, adminGetErrorWithCodeFn as t };

//# sourceMappingURL=system-errors-function-CsfB-qQP.js.map