import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-DS-gcuwu.js";
import { t as authMiddleware } from "./middleware-8AWVJLYr.js";
//#region src/lib/news/finance-ops-function.ts
var myWalletFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("f124e925fdd1a3a5f2f35d0f759350cef886c780929af469f61cde308f2ab9c3"));
var myFinCampaignsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("d989989b574124edd8e44d3794a49d339d91be33cf61b08ed88d354758b4fb6c"));
var finOverviewFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("cabde1b80bf43c085d1bf9402797e97a03ac866c54d3b1b94ba6b56a71887b05"));
var finActFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(createSsrRpc("dc445127fba841c01c249c78c68dd111fb38a4d426b377b2f58cc34ac6794540"));
var myShareCodeFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("5ff30640617581416120e753cfe2fd53791d7baba5384fd31035c72e61a14aa1"));
var claimShareFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(createSsrRpc("edadcdc6ea136d770e83da591e90b3fd6348be99927b9bf6953fdf80781d3641"));
//#endregion
export { myShareCodeFn as a, myFinCampaignsFn as i, finActFn as n, myWalletFn as o, finOverviewFn as r, claimShareFn as t };

//# sourceMappingURL=finance-ops-function-CdDYWl-W.js.map