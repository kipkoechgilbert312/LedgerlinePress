import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-BdfuYYEV.js";
import { t as authMiddleware } from "./middleware-BEb-VegT.js";
//#region src/lib/news/homepage-rules-function.ts
/** Public: the rules shape what every visitor sees. Contains no private data. */
var getHomepageRulesFn = createServerFn({ method: "GET" }).handler(createSsrRpc("fa20ffac5e59766cf0aa638792124e51540ccc9db7c8079bfa9b8f88995d326c"));
var saveHomepageRuleFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("246dfcaf771d0ffbde4aed9d9979e431a110398da38249aa50b7274a4013d081"));
var restoreDefaultHomepageFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("8ca43c7a1ca5d3c37310d7a938b122b304b4b5066e5d3d679bec5a21ef0abd88"));
//#endregion
export { restoreDefaultHomepageFn as n, saveHomepageRuleFn as r, getHomepageRulesFn as t };

//# sourceMappingURL=homepage-rules-function-DVzM5VR8.js.map