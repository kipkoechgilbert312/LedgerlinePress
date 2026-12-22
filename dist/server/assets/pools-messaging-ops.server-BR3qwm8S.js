import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-Bu5UYf1G.js";
import { t as authMiddleware } from "./middleware-rGmy9K0m.js";
//#region src/lib/news/pools-messaging-ops.server.ts
/**
* Prediction pools, savings products/shares, messaging, idle/auth gates, error log.
* Site URL default: https://www.ledgerlinepress.com
*/
var getSiteAuthGatesFn = createServerFn({ method: "GET" }).handler(createSsrRpc("987beb9d8bb56f946d002f339c703bbbf757c19b1a29836a030da2fff6ddf76a"));
var adminSetAuthGatesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("9b6038fee93fb3f9e0175af770139ef9f93fd15b47b04e97917a4f1e6828fa6e"));
var listFixturesFn = createServerFn({ method: "GET" }).validator((d = {}) => d).handler(createSsrRpc("dafaad36e6784187789ed18d053abef6cf95ca58c55a3efef356cd53031f700e"));
var listOpenMarketsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("dd8c66875b4ff6691e6cbba6664b33a721a9627495785ccd6ff0fe00d77b7035"));
var adminSaveFixtureFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("4771d16c7d5ab523bd72677a9903c9320dc2868b3def21a6d1847a9ee4620155"));
var adminCreateMarketFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("571617f499a2227e36196657f9029cd2305a48eb6672612cf0960409791197cf"));
/** Place a paid prediction — requires login; payment via STK or other methods */
var placePredictionBetFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("a8e22a7dc56ecfcdf2c40f34318b3fc5237250679cb10479e249d6911e07065a"));
var settleMarketFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("a92d7232b5067e62d159bc182985c40847b616451d4615eeb54a09ea1340b9ee"));
/** Pull free public fixtures (football-data.org style placeholder; admin can also enter manually) */
var syncFixturesFromApiFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("3fa9100ac98a3d9f60fce0537832ae6d1f52ad596a3ad89c5f09e7ad4b5b65fd"));
var listSavingsProductsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("3eaf362869cea7f5b087e8e6caf0e4bf3ca948677c31ca5d236a579070fcd213"));
var buySharesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("69368cfb757da9972f6203c66395233aad755236f51177873296552496ced860"));
var adminSaveSavingsProductFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("8d8fdd793973d1747933968355e48f0c3203c46f7783c00c9b02546af99b8c7c"));
var listMyThreadsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("e01529bf8e8c7eac0e7e9e9063e90e69d45406efb3bc53d79d34db6d770445ba"));
var sendMessageFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("2c113865b7c50fc15bb9b22477e35a14f5c59f78d97d15051367b957f182adf4"));
var logSiteErrorFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("98dde99932fe482622d3e88fe2734e181325ccc8c1147fbef0de8cb02ca975c7"));
var adminListSiteErrorsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("15b7cb2a2024139c38dd4809497fb059b7d965a233a989c07bd2c76015319103"));
var adminResolveSiteErrorFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("2399ec673a908ba232e6340e3d76b79e3a67973ccce825950d7dc7f1f6311c1a"));
//#endregion
export { adminCreateMarketFn, adminListSiteErrorsFn, adminResolveSiteErrorFn, adminSaveFixtureFn, adminSaveSavingsProductFn, adminSetAuthGatesFn, buySharesFn, getSiteAuthGatesFn, listFixturesFn, listMyThreadsFn, listOpenMarketsFn, listSavingsProductsFn, logSiteErrorFn, placePredictionBetFn, sendMessageFn, settleMarketFn, syncFixturesFromApiFn };

//# sourceMappingURL=pools-messaging-ops.server-BR3qwm8S.js.map