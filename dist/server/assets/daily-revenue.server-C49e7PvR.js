import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-C7qUdH9W.js";
import { t as authMiddleware } from "./middleware-2arGZ1M_.js";
//#region src/lib/news/daily-revenue.server.ts
/**
* Daily revenue suite: bumps, promoted posts, alerts, lead credits,
* jobseeker boost, live pins, daily quiz. Admin enable/disable + STK.
*/
var listDailyRevenueSettingsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("0cca1db21176f34873107b16893624f33c36e13b336476a584f68a1d6f84c191"));
var adminSetDailyRevenueSettingFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("561627c0b801c5eb577580de98191cba760c17239f1fd05064dbfd7d0beff5e8"));
var adminListDailyRevenueOrdersFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("e7b20f2221a2ffd3d798cde59a233d4ad8785bb3fdffec4f4606cf860810ce60"));
var bumpClassifiedFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("bd1eac2e8979822c31617953ad530f407ae8c75be0231d1979178e6a5148e98e"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("4bf1f32a7b825f9859ae776f6c01896c8bcea422bb103832456bccb1b0701fb6"));
var createPromotedPostFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("33453a166d3599682402254127347003828a1cb98b2d3a6be7a657c8e713b9c3"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("728a41a4faec7ebe39c5b0c5742fcc5964fc32bbb64a61215a8b52dd88bd5f7a"));
var listLivePromotedPostsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("c542bdafe7b90ceff45cf09973e38e3bd707d25cdbf80abf0f22331ceabd2523"));
var subscribeNewsAlertsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("2f7bb32142aec5ddb621c15b9e2c58c40b16d8d949a349eacf148fc4b76608ee"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("c3a5f3c62a98af3d7de754324de4ad42e94027f0f6bce6a19975498ec58dfa67"));
var buyLeadCreditsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("f2839c5281b5315c111873591708b531ff88867db1a7b9a6a3d063d221ab6ac2"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("cc9cd85a53926a386f2ac62099df0554bf864eaeec9d30d511be0f4ea0d476b4"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("a099332f18244700ce2cc1c4d346ca843af7e1a15db6bc735986be7e67bd04b3"));
var submitLeadFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("aa5024586730219d70439a343a4535c0d6cc69e05c7200e9c684a93ea7377ec3"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("7bd941ace45b87b5182ca31e1560d1806c010ca9af62ddfbd1adbf5f0f5a23f4"));
var purchaseJobseekerBoostFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("24be9c53f3cffdc48ab4d1468ec44e2a31f25ef7a8a684ddacffcef7e17ee030"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("1edc26bdafd9f613b107e62e94cfa04f4d647b77e05d490897d532f8bd9ba84f"));
var purchaseLivePinFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("52339d53835b7270db960e60bea7c8aa609d84268b507fec8321be1a41102baf"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("3f4f175dd632b2918cf40d4d5d9eafb94821e0cbca94cf56a31f57ddc5239efa"));
createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("c9b0acc1ab6bf3edee0707eb2efa6407f864f58516d93d8ed951ad9938b9530d"));
var getTodayQuizFn = createServerFn({ method: "GET" }).handler(createSsrRpc("d49019c43a7e9e5eb3259777a96fb0caab3b00bb073c8991ece8cda5561d4bd2"));
var enterDailyQuizFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("c9264e155f73ba96495a85492b59bebd7099291b21bc56874660251b19bfb20b"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("5e1236943d5d74223f48adc651bb91ad51fea0aab2dbfd84a5b0d8af0ad95f91"));
var adminSaveDailyQuizFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("1eb0f430064195f0d038e12fb068eb82aa05501997e0938876b058b425ef2ac8"));
var adminSettleDailyQuizFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("2b93953383adc385e82b87349e43eab9181b69018ed70d83516a8eda973d0b04"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("c647029adbe6692598e088bdea43cb033b3e3d6e7e29dc51489d35ffe23097ea"));
//#endregion
export { adminListDailyRevenueOrdersFn, adminSaveDailyQuizFn, adminSetDailyRevenueSettingFn, adminSettleDailyQuizFn, bumpClassifiedFn, buyLeadCreditsFn, createPromotedPostFn, enterDailyQuizFn, getTodayQuizFn, listDailyRevenueSettingsFn, listLivePromotedPostsFn, purchaseJobseekerBoostFn, purchaseLivePinFn, submitLeadFn, subscribeNewsAlertsFn };

//# sourceMappingURL=daily-revenue.server-C49e7PvR.js.map