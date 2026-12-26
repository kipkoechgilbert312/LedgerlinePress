import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-B1b8maHg.js";
import { t as authMiddleware } from "./middleware-BNKjnEqW.js";
//#region src/lib/news/phase2-completion.server.ts
/**
* Phase-2 completion: Features desk, checkouts, leads, events, alerts send,
* attribution, auto-renew, partner feeds, saved-search alerts, email outbox.
*/
var adminListFeatureRegistryFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("988881c00ff2f85b627743e9a2a4724d4c84b8e4d9578d37489d6af05cbeb370"));
var adminSaveFeatureRegistryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("f571ae34fe2a401d62f1954e9822f0faa9bb10ae477b8600421410b740d08c65"));
var adminReorderNavFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("b56fc2f67b4fe9e5c32bb6e2105f9c5c25b28df94a84626de2f18aa6ffce030e"));
var adminSaveFeatureTermsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("82300512f13fceede2591b52fddece5fe76a1738e9b778110b038e0823d9dd78"));
var adminSetFeaturePaymentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("2a7de36acd28ffb252872422020113e96194a344a5eba1e0ab1aa191f86eb982"));
var startCourseCheckoutFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("f04394cf3c9749ca2558679e9c45238a46cbeb165309c930ab656ff4e15eb9b6"));
var fulfillCourseCheckoutFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("0a5b66efb6f21dca355b5f63445fe3273a27c048a14165e7d27cf0be2cde7920"));
var startNewsletterCheckoutFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("bf44efe4246835f1c4e2f793dc64b5122ed4ab6eb0dc43d9f220c773af38b871"));
var fulfillNewsletterCheckoutFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("dcbd92b3a824241d54e5995f02b00a97a25ba0c30c9d31c57d5663d41e028dca"));
var startTipCheckoutFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("93210903c0bcbbdcd9bdf839b948851bdce30e761e86182d5bfeff5e836c4ec8"));
var fulfillTipCheckoutFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("1fe4c8b051901722203549e645fa22f45f6e1062b0f562f24d88d6df72f2f75d"));
var startPremiumCheckoutFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("6b6842fab31fbb9f1208467d583852f53a074b333bc518b11f476f2325ecce47"));
var fulfillPremiumCheckoutFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("488cf2ebb6fd96530c0c2aa4c3bdb718a3d5def77a00f8e6a67de76558c9f2f5"));
var listEventsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("70c150341920e413545cdf7be645e5b38c057c940a4cb2f50bf9dae7bcc4f91b"));
var buyEventTicketsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("96dc2229f7a43cf1e0b2647342a8997233a5fbbf4de152c4797653b9fac03931"));
var fulfillEventTicketsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("e58def9cebca3567e47968505c6dc2b951dbdcacfeedc8f376b3869a3c16dfc5"));
var getLeadFormPublicFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("514395aae30937d9a6420750ce54b0c434ee6331ecb69d386578fc46e66a41b7"));
var exportLeadCrmFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d || {}).handler(createSsrRpc("e4514eedfdf73207b246403eaae6f89b268339ed2b929293e8a803f10eec5a5f"));
var adminSaveAlertProviderFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("fa9a8785281b0aaacf6803a2136e93cb1c35a9fd6078991da1c65ccc0174bd40"));
var queueAlertSendFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("f020bbc8f63fc8e65d5e86193dca92cbec0a94f44f6f8af1ac50193f81691c42"));
var processAlertQueueFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("4fa629fcc8681909eb5eaf28bc7a474122e213791bccc0544ded03e2def7b972"));
var queueEmailFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("28e725c90d3e9686acc5e0962c317b109f6d045d62ee9447f285341b3ef8a3cd"));
var processEmailOutboxFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("be6d97fb1bda3506440e195f89d6e95ac3e13c9de9cce3a29431988f58ca8537"));
var runAutoRenewFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("1bfecddaca6ee6c023ee89a4bd2540e67eed4153c309ac44556578eea31ec0f1"));
var scheduleAutoRenewFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("0b63b98b91b666f0fadf378505f6b89670e262e5ff8dd62466045b55c87dd6bc"));
var adminListPartnerFeedsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("4088f783787e85f6b85d9ea4941a73e354c5d885c150b02ce9c6f7b4684867e4"));
var adminSavePartnerFeedFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("d9bb6d6339c07c10e31bc1bdd47f5b02ab36ec9d77a3ec994e34a585186238f3"));
var adminFetchPartnerFeedFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("9e644ac175973ebaaba84fdbac74540b3cace07ada67eabfc0503d1bfb35090a"));
var subscribeSavedSearchFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("7ece974d8b5c3831d14f05ba1e257b21740d10a8642282a571afaf94dd3aa290"));
var fulfillSavedSearchFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("3e75513d6cae4b9423e95ba7124d92c24321d125cb050f10cde426ff38d16a13"));
var fulfillPhase2PaymentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("98abbe90a59bf5fffa8a06a024f7c8f248d969df372db487cee47d70a7b99563"));
//#endregion
export { adminFetchPartnerFeedFn, adminListFeatureRegistryFn, adminListPartnerFeedsFn, adminReorderNavFn, adminSaveAlertProviderFn, adminSaveFeatureRegistryFn, adminSaveFeatureTermsFn, adminSavePartnerFeedFn, adminSetFeaturePaymentFn, buyEventTicketsFn, exportLeadCrmFn, fulfillCourseCheckoutFn, fulfillEventTicketsFn, fulfillNewsletterCheckoutFn, fulfillPhase2PaymentFn, fulfillPremiumCheckoutFn, fulfillSavedSearchFn, fulfillTipCheckoutFn, getLeadFormPublicFn, listEventsFn, processAlertQueueFn, processEmailOutboxFn, queueAlertSendFn, queueEmailFn, runAutoRenewFn, scheduleAutoRenewFn, startCourseCheckoutFn, startNewsletterCheckoutFn, startPremiumCheckoutFn, startTipCheckoutFn, subscribeSavedSearchFn };

//# sourceMappingURL=phase2-completion.server-Dof1Cp00.js.map