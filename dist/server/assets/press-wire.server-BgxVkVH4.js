import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-qSZIx9kd.js";
import { t as authMiddleware } from "./middleware-Bs5R6fCj.js";
//#region src/lib/news/press-wire.server.ts
/**
* Press release wire — companies pay to distribute releases.
*/
var listPressPackagesFn = createServerFn({ method: "GET" }).handler(createSsrRpc("20fe730df27b6e6ceac0ea1195e6d8969f0025825d83ec8bc76ff54efc8b6823"));
var listPressReleasesFn = createServerFn({ method: "GET" }).validator((d = {}) => d).handler(createSsrRpc("9e7a5d6acaeee85de040408a4e3e35c570a589ad4fa968216d55edda0d76aa0f"));
var getPressReleaseFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("d0422eb5047d979bb4dd8e51a9bd4a4c8eca5a8e13baa5e46c08d6d5871177b5"));
var submitPressReleaseFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("0c296a74673a6a07995662ca84d8aaa3b1f56348c83aab5323842dc3327b958f"));
var confirmPressPaymentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("102b75e018974b7c1905e49fdd38be5981a0691086afbadd47ab2ebda1927f6e"));
var adminReviewPressReleaseFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("065d39746f44a55f08aa4174c54a10525fa7af9fdc594dbfa93f3c9cdc573208"));
//#endregion
export { adminReviewPressReleaseFn, confirmPressPaymentFn, getPressReleaseFn, listPressPackagesFn, listPressReleasesFn, submitPressReleaseFn };

//# sourceMappingURL=press-wire.server-BgxVkVH4.js.map