import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-C7qUdH9W.js";
//#region src/lib/news/companies-public.server.ts
/**
* Public verified employer directory — admin verification only (employer_verified_at).
*/
var listVerifiedCompaniesFn = createServerFn({ method: "GET" }).validator((d = {}) => d).handler(createSsrRpc("cb4ec3c5309cefceb31608ab676ea625d86bfb22cf8e25640dcd7f74684abfa0"));
var getVerifiedCompanyFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("9f21acbb8e05bd3460a82e60266cb64ee330ecdc15b5d1210bedf24f7b13d78c"));
//#endregion
export { getVerifiedCompanyFn, listVerifiedCompaniesFn };

//# sourceMappingURL=companies-public.server-DP2QgTg5.js.map