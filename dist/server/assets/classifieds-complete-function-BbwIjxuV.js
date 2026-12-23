import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/classifieds-complete-function.ts?tss-serverfn-split
var server = () => import("./classifieds-complete.server-2U-q5vEs.js");
var classifiedSellerDashboardFn_createServerFn_handler = createServerRpc({
	id: "69a21cfc702532d86fb366bac1af830351b04fe2bcbea21b7a24e9ddde16e0af",
	name: "classifiedSellerDashboardFn",
	filename: "src/lib/news/classifieds-complete-function.ts"
}, (opts) => classifiedSellerDashboardFn.__executeServer(opts));
var classifiedSellerDashboardFn = createServerFn({ method: "GET" }).handler(classifiedSellerDashboardFn_createServerFn_handler, async () => (await server()).classifiedSellerDashboardFn());
var listClassifiedPackagesFn_createServerFn_handler = createServerRpc({
	id: "cdf43e019c48cfef8be58c42a49e0551fc9122f75f45bd2923755f1fe74c37d1",
	name: "listClassifiedPackagesFn",
	filename: "src/lib/news/classifieds-complete-function.ts"
}, (opts) => listClassifiedPackagesFn.__executeServer(opts));
var listClassifiedPackagesFn = createServerFn({ method: "GET" }).handler(listClassifiedPackagesFn_createServerFn_handler, async () => (await server()).listClassifiedPackagesFn());
var startClassifiedPackageOrderFn_createServerFn_handler = createServerRpc({
	id: "dc41de79634d2c9db77483779bcd5b02f19c9f417213ab7f3746e6a56413dcb9",
	name: "startClassifiedPackageOrderFn",
	filename: "src/lib/news/classifieds-complete-function.ts"
}, (opts) => startClassifiedPackageOrderFn.__executeServer(opts));
var startClassifiedPackageOrderFn = createServerFn({ method: "POST" }).validator((d) => d).handler(startClassifiedPackageOrderFn_createServerFn_handler, async ({ data }) => (await server()).startClassifiedPackageOrderFn({ data }));
var startFeaturedListingFn_createServerFn_handler = createServerRpc({
	id: "15913ce60029d351620d25d0c8fcefd99e081afb5ab0ac9449b573cab85bc11f",
	name: "startFeaturedListingFn",
	filename: "src/lib/news/classifieds-complete-function.ts"
}, (opts) => startFeaturedListingFn.__executeServer(opts));
var startFeaturedListingFn = createServerFn({ method: "POST" }).validator((d) => d).handler(startFeaturedListingFn_createServerFn_handler, async ({ data }) => (await server()).startFeaturedListingFn({ data }));
var listDeductionRulesFn_createServerFn_handler = createServerRpc({
	id: "02686347c94af5fbf5699ac3ec74d342fe8eee0b9c933d84087ae5fdd6343f09",
	name: "listDeductionRulesFn",
	filename: "src/lib/news/classifieds-complete-function.ts"
}, (opts) => listDeductionRulesFn.__executeServer(opts));
var listDeductionRulesFn = createServerFn({ method: "GET" }).handler(listDeductionRulesFn_createServerFn_handler, async () => (await server()).listDeductionRulesFn());
var saveDeductionRuleFn_createServerFn_handler = createServerRpc({
	id: "a241eaf51aeb54faa5a0c465b59fb2ec0cc95f1bb488fe286ef18dc61da5bc12",
	name: "saveDeductionRuleFn",
	filename: "src/lib/news/classifieds-complete-function.ts"
}, (opts) => saveDeductionRuleFn.__executeServer(opts));
var saveDeductionRuleFn = createServerFn({ method: "POST" }).validator((d) => d).handler(saveDeductionRuleFn_createServerFn_handler, async ({ data }) => (await server()).saveDeductionRuleFn({ data }));
var getClassifiedTermsFn_createServerFn_handler = createServerRpc({
	id: "6183a2ea729dbb9e317319cb73f71f6d7481f5c0b3a99d7a5b7131df30aa7867",
	name: "getClassifiedTermsFn",
	filename: "src/lib/news/classifieds-complete-function.ts"
}, (opts) => getClassifiedTermsFn.__executeServer(opts));
var getClassifiedTermsFn = createServerFn({ method: "GET" }).handler(getClassifiedTermsFn_createServerFn_handler, async () => (await server()).getClassifiedTermsFn());
var adminSaveClassifiedPolicyFn_createServerFn_handler = createServerRpc({
	id: "2208f01897d2e625e7b1a3ba722bfc091139bf4e76358a5f9bbe4b9fe4fb2415",
	name: "adminSaveClassifiedPolicyFn",
	filename: "src/lib/news/classifieds-complete-function.ts"
}, (opts) => adminSaveClassifiedPolicyFn.__executeServer(opts));
var adminSaveClassifiedPolicyFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminSaveClassifiedPolicyFn_createServerFn_handler, async ({ data }) => (await server()).adminSaveClassifiedPolicyFn({ data }));
var adminClassifiedSettingsFn_createServerFn_handler = createServerRpc({
	id: "c710e2843688bbe230eb52c8da3e26946758e230736dbbd64949bf05bd1ede63",
	name: "adminClassifiedSettingsFn",
	filename: "src/lib/news/classifieds-complete-function.ts"
}, (opts) => adminClassifiedSettingsFn.__executeServer(opts));
var adminClassifiedSettingsFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminClassifiedSettingsFn_createServerFn_handler, async ({ data }) => (await server()).adminClassifiedSettingsFn({ data }));
//#endregion
export { adminClassifiedSettingsFn_createServerFn_handler, adminSaveClassifiedPolicyFn_createServerFn_handler, classifiedSellerDashboardFn_createServerFn_handler, getClassifiedTermsFn_createServerFn_handler, listClassifiedPackagesFn_createServerFn_handler, listDeductionRulesFn_createServerFn_handler, saveDeductionRuleFn_createServerFn_handler, startClassifiedPackageOrderFn_createServerFn_handler, startFeaturedListingFn_createServerFn_handler };

//# sourceMappingURL=classifieds-complete-function-BbwIjxuV.js.map