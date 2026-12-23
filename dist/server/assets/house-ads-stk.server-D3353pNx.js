import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-BFhDUYAI.js";
import { t as authMiddleware } from "./middleware-DWfcLciA.js";
//#region src/lib/news/house-ads-stk.server.ts
/**
* Admin & self-serve house ads (Google-like) + M-Pesa STK prompts for enabled services.
*/
var getHouseAdsForPlacementFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("b216330a0c28a5178f4cab72be3b91ed487cdb9d4f8f1cbf434c607ab336cac4"));
var recordHouseAdClickFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("2ab56522cff27f8e79ea502680b3ef40716f030aafe14f0e2106410e99abd17c"));
var recordHouseAdImpressionFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("9a1f051371200c05ce51de174b481f68523d0df2d12c254c083bef95c7bd71e7"));
var adminSaveHouseAdFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("6c2cceaadeac8a26e4c6c22e5fe394d6b5501c848b8fb4b73798404e917d43f7"));
var adminListHouseAdsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("dcff8004133b03dec4d957e633e199c3fa4d4dbf2f85f6d6a402f1268ba5fb4d"));
var listAdPackagesFn = createServerFn({ method: "GET" }).handler(createSsrRpc("62e5081e0804e3cdeda9cc9de7ff57f3c5980d67f52ca1f4c19561a2a2d3ef52"));
/** Public: submit ad creative for review (free or after package intent) */
var submitHouseAdFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("4fa69ce13ee2eaa191a267dd011a8d8c1ecd43652b277cd857be0a99e839205c"));
var getStkEnabledFeaturesFn = createServerFn({ method: "GET" }).handler(createSsrRpc("fa5175596db936e7dce022757f60063d834070082f03af498419792b8c8af10c"));
var adminSetStkFeatureFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("0ae4f6074679e59934ce97c592cb0a201eba0c9855ee58620fa207b006d0d2cd"));
/**
* Prompt M-Pesa STK: user enters phone, system pushes payment request
* only if feature_key is enabled by LedgerlinePress.
*/
var promptMpesaStkFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("1bf6add20e468dce7c774a9169ff3d7a8b5d08413b4446b200569ceb5ce5439d"));
/**
* Admin-only manual STK confirm.
* Legitimate payment confirmation must come from /api/mpesa/stk-callback (Safaricom).
* Ordinary authenticated users cannot mark payments as paid.
*/
var confirmStkPaidFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("536b4ea6e79bd4e073e48c4926a223e5b3e4f9e96a61f550b8c1bdb5b476e9aa"));
//#endregion
export { adminListHouseAdsFn, adminSaveHouseAdFn, adminSetStkFeatureFn, confirmStkPaidFn, getHouseAdsForPlacementFn, getStkEnabledFeaturesFn, listAdPackagesFn, promptMpesaStkFn, recordHouseAdClickFn, recordHouseAdImpressionFn, submitHouseAdFn };

//# sourceMappingURL=house-ads-stk.server-D3353pNx.js.map