import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-_h8THGMW.js";
//#region src/lib/news/companies-public-function.ts
var listVerifiedCompaniesFn = createServerFn({ method: "GET" }).validator((d = {}) => d).handler(createSsrRpc("e0ac124f155bf35d32792d94472fd78473155e3e83fa00bb330bdeb4976a8a15"));
var getVerifiedCompanyFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("6eb0e5a757e4581da61ad9a80aed1d16cfd0c2a8044be6717e123f2afaea78a5"));
//#endregion
export { listVerifiedCompaniesFn as n, getVerifiedCompanyFn as t };

//# sourceMappingURL=companies-public-function-z9xMQlwZ.js.map