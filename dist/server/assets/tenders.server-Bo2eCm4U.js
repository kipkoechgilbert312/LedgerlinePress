import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-_h8THGMW.js";
import { t as authMiddleware } from "./middleware-rGmy9K0m.js";
//#region src/lib/news/tenders.server.ts
/**
* Tender / RFP board — listings + bidder subscriptions (M-Pesa / wallet / pending).
*/
var tenderSettingsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("6d18f82ff45d26bdee2584cc37620e8eafbb9a3e367c6c10620247d17569b263"));
var listTenderPlansFn = createServerFn({ method: "GET" }).handler(createSsrRpc("74cd859178884a7c1e6593427f6ce716f6cf5ee311560d0ec1bc64eda566f6af"));
var listTendersFn = createServerFn({ method: "GET" }).validator((d = {}) => d).handler(createSsrRpc("e621db6e1f8fb692e92dfdff0019a05db2badbe201e135ea2983f7e167551580"));
var getTenderFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("c4be9a03877107b07605e185f5a8068489b644b9bbab637ece5712c7dbe9e64c"));
var createTenderFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("749c2d3834ad4a3b238d152c94f0480f9168e59d84221ed957af43a0e384cae8"));
var subscribeTenderPlanFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("6aac0b597fe7f53512a2e54beafa60455b166bfd606d9de7b833858ddc023f86"));
var confirmTenderSubscriptionFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("e2b065143986dd333956e67a84ce90862be40d693f891cc27cc37c455d9101ff"));
var submitTenderBidFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("430ce670c7d276678872414c8d4936562a75b587884572e60a544849ea424aea"));
var myTenderAccountFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("ebf882ebba30c01e09b4f210579aca5894e6f67905f3e7ef08aa967477e42aa0"));
var adminSetTenderSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("85b744d042c5844026d89a22b305fccabc0b83d8401979c788b7c6a676869bcc"));
//#endregion
export { adminSetTenderSettingsFn, confirmTenderSubscriptionFn, createTenderFn, getTenderFn, listTenderPlansFn, listTendersFn, myTenderAccountFn, submitTenderBidFn, subscribeTenderPlanFn, tenderSettingsFn };

//# sourceMappingURL=tenders.server-Bo2eCm4U.js.map