import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-B1b8maHg.js";
import { t as authMiddleware } from "./middleware-BNKjnEqW.js";
//#region src/lib/news/revenue-all-complete.server.ts
/**
* Complete remaining daily-revenue features:
* homepage takeover, directory verified, newsletter sponsor, tender alerts,
* author memberships, application boost, CV upsell, API licenses, data reports,
* prediction contests, live gifts, affiliates.
* Admin manage + auto-approve flags + STK/PayPal/wallet wiring via fulfillAllRevenueFn.
*/
var adminGetRevenueAutomationFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("bd85ac48f962769279836b304fcfa6f659b50216210c4472194d95f268da763a"));
var adminSetRevenueAutomationFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("93ea0bc2b953a3d9ec508143310f49112097e40ee613a635fe18304f07759712"));
var startHomepageTakeoverFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("a2b2b4d88f37eff994855e5f45fe70e07a81d8c274db78efa344fb43a312f1a4"));
var fulfillHomepageTakeoverFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("7fe042e91d073b234fca9ccb3875a2f3d4f926f0ccb19a8a5230477f8aa41bf9"));
var getLiveHomepageTakeoverFn = createServerFn({ method: "GET" }).handler(createSsrRpc("187c470c085029b0a42d100d859766b48f02b5804fed42a0dddf15bdae740543"));
var adminScheduleTakeoverFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("4baebe67610f24127ccf6d8654951afe39d1adc937cf5cb41a4dac28d5061d09"));
var startDirectoryVerifiedFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("f5d36735c93ba13f1dc97cdc5a53cfa319d724e103fa199163735c9727b9fc03"));
var fulfillDirectoryVerifiedFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("875816c378193f39ccf6b1c25f25c1e2b12f8ee81fdda124c4b85441012b9532"));
var startNewsletterSponsorFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("d4e2763138ac2596580aaea0928679fbdd643d1f8f2e909106d795858d9bc8be"));
var fulfillNewsletterSponsorFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("b92b8b0514fab46db192eeda705f348821b96738cd6eaba7af30c9edad1391a4"));
var startTenderAlertsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("d96651a97bf0d420ec7186b1d562a3cb3134400cc122dc191f89cf3a54edbb0a"));
var fulfillTenderAlertsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("e4049bd910d3be6e085d7adf3d50bbdfb14efc002508b9d9ef5b1aa4f3e263d6"));
var startAuthorMembershipFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("c03b16e3a0d671e54f989f77a208329f57309705fa4c97be67beeb9fc5a85f53"));
var fulfillAuthorMembershipFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("b4cbcd73268ac3e98467dea996fac4bd240bf7b8e1a1b49f05e9af5013087ad2"));
var startApplicationBoostFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("488f77fcea428a802e0a79eeaf1708837e19770bfc24b6bdad42967e4cfbc9c9"));
var fulfillApplicationBoostFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("d3e33678c28cbbdb3e94aa36a19ee60c65a80a61259334aa6ceb444ffdad1862"));
var startCvUpsellFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("3d0a52af5181e3f391ffa1b1f2d273ceea5833fd43aa5006a27815c6c30a5b8a"));
var fulfillCvUpsellFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("d709c19418ea3dc1aa6025fbe5f41db4cb1c384bff783473841bedd3fa608b85"));
var startApiLicenseFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("166280bdb51048b12ee196c313b89c2e4bd141c8ea688635572b395edc4be735"));
var fulfillApiLicenseFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("0be3c4363380ba8727a6c3b5d30be0ce8918ad1861735b29d632acb3611ce61a"));
var listDataReportsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("a6c8a9ab746e929f8896c9157eccd4a991e7e276c21097ca60cd29bce196e1cc"));
var startDataReportPurchaseFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("820b36cfd6c4b1d28252908ffed692c7042ca3a10107c6eed00ae61b67fe1067"));
var fulfillDataReportPurchaseFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("685e4c84512332a0eb34c49734d23c137bc7e473378afed1f428488c6fa80cd0"));
var listOpenPredictionContestsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("cf684d8df9dbae300f2c6d954a0025461249e7ff36fa27e4263f77e120fd1dda"));
var enterPredictionContestFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("072bfbcb375112eb576e1e7f80dc6b0c3fb03bc4b2d9a89bb4c226528747fc44"));
var fulfillPredictionEntryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("78d751d551bc50a556d2f64de39e2ea6bbec586ad421023b6b4e5afeba1b9128"));
var adminSavePredictionContestFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("5f02638122a6491e6c2ec0ab1c78ce8e48306aa0d58ce64cc789c2e69f6b408e"));
var listLiveGiftsCatalogFn = createServerFn({ method: "GET" }).handler(createSsrRpc("3b9553319a55a7e544bce794aa0bb681e1ce0b22b8988f01e523a864b35a28b4"));
var sendLiveGiftFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("d5ebeba2dbdc4ada4b55b253224b6af200293a921b4d32d84a133315ca203ff9"));
var fulfillLiveGiftFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("80a55f89f42c5d2d9d7d2ee5c4cf09987c73100625be5d626405c8c1821aeae4"));
var trackAffiliateClickFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("8bb028cace793fdfc5ced4877a815cabf788d3b119e5d65e5a83ed121982bc5e"));
var recordAffiliateCommissionFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("9b7f376946ffd29ab2ee758c67552b6a0979e08e25a97d3d91f99a74992bd4f3"));
var fulfillAllRevenueFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("bcccb9ab2b35621268622dfb72d275ef729f3daa34fb20fe56fb427db5a2a490"));
//#endregion
export { adminGetRevenueAutomationFn, adminSavePredictionContestFn, adminScheduleTakeoverFn, adminSetRevenueAutomationFn, enterPredictionContestFn, fulfillAllRevenueFn, fulfillApiLicenseFn, fulfillApplicationBoostFn, fulfillAuthorMembershipFn, fulfillCvUpsellFn, fulfillDataReportPurchaseFn, fulfillDirectoryVerifiedFn, fulfillHomepageTakeoverFn, fulfillLiveGiftFn, fulfillNewsletterSponsorFn, fulfillPredictionEntryFn, fulfillTenderAlertsFn, getLiveHomepageTakeoverFn, listDataReportsFn, listLiveGiftsCatalogFn, listOpenPredictionContestsFn, recordAffiliateCommissionFn, sendLiveGiftFn, startApiLicenseFn, startApplicationBoostFn, startAuthorMembershipFn, startCvUpsellFn, startDataReportPurchaseFn, startDirectoryVerifiedFn, startHomepageTakeoverFn, startNewsletterSponsorFn, startTenderAlertsFn, trackAffiliateClickFn };

//# sourceMappingURL=revenue-all-complete.server-CqTT08yS.js.map