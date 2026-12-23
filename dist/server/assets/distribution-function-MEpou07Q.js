import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-CZA2nk0J.js";
import { t as authMiddleware } from "./middleware-BaWlsr5r.js";
//#region src/lib/news/distribution-function.ts
var getDistributionSettingsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("7a49d582f92a504dc120a90eb5f8734f17bd3ed8e7683ed5836df31e3b8ddde6"));
var adminSaveDistributionSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("2f4f31b792b4c5befe9aa9b6f7c9eedbcf783f453d2eee1563b4cf342771bd11"));
var resolvePlacementFeedFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("4c5c901b36be6b064540db5e30e1cb76937826ba8bcbc1483051aecf86d2ba49"));
var trackDistributionEventFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("3e2c6b14b77a2764888a5e4570c7a98ff2ef2ca1b61c03fce537f3b819b03545"));
var adminUpsertDistributionAdFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("5c16b97465f58dc188777dcf1514ec9a903ee249bd5445fe3b4a0f26f9e08128"));
var adminListDistributionAdsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("c12632960a8ffe0608d8e0fdbc79bd64c2316c97d93ef72835d74f6774775702"));
var listDistributionPlacementsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("6bbc4bb53a1beb6a7665aa7d72c2835d30f3d4b2f6bd6943d31830178a819a3f"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("5c00bb979f9e9e96b894d07dba86902bcc47c9c2f530aabcf75b4658eff2b0b9"));
//#endregion
export { listDistributionPlacementsFn as a, getDistributionSettingsFn as i, adminSaveDistributionSettingsFn as n, resolvePlacementFeedFn as o, adminUpsertDistributionAdFn as r, trackDistributionEventFn as s, adminListDistributionAdsFn as t };

//# sourceMappingURL=distribution-function-MEpou07Q.js.map