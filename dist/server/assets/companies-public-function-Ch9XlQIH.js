import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/companies-public-function.ts?tss-serverfn-split
var server = () => import("./companies-public.server-CQRxSAEb.js");
var listVerifiedCompaniesFn_createServerFn_handler = createServerRpc({
	id: "e0ac124f155bf35d32792d94472fd78473155e3e83fa00bb330bdeb4976a8a15",
	name: "listVerifiedCompaniesFn",
	filename: "src/lib/news/companies-public-function.ts"
}, (opts) => listVerifiedCompaniesFn.__executeServer(opts));
var listVerifiedCompaniesFn = createServerFn({ method: "GET" }).validator((d = {}) => d).handler(listVerifiedCompaniesFn_createServerFn_handler, async ({ data }) => (await server()).listVerifiedCompaniesFn({ data }));
var getVerifiedCompanyFn_createServerFn_handler = createServerRpc({
	id: "6eb0e5a757e4581da61ad9a80aed1d16cfd0c2a8044be6717e123f2afaea78a5",
	name: "getVerifiedCompanyFn",
	filename: "src/lib/news/companies-public-function.ts"
}, (opts) => getVerifiedCompanyFn.__executeServer(opts));
var getVerifiedCompanyFn = createServerFn({ method: "GET" }).validator((d) => d).handler(getVerifiedCompanyFn_createServerFn_handler, async ({ data }) => (await server()).getVerifiedCompanyFn({ data }));
//#endregion
export { getVerifiedCompanyFn_createServerFn_handler, listVerifiedCompaniesFn_createServerFn_handler };

//# sourceMappingURL=companies-public-function-Ch9XlQIH.js.map