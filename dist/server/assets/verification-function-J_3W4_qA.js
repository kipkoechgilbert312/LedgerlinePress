import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-C8tlcgO6.js";
import { t as authMiddleware } from "./middleware-B69DiLGW.js";
//#region src/lib/news/verification-function.ts
var siteActionSettingsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("6f4380661f349afc5e1579cf439c802bf12d8af4ec3b26008ae5974ac194b9bd"));
var myVerificationStatusFn = createServerFn({ method: "GET" }).handler(createSsrRpc("46535a0422eb6343bbb56d139a5125bf73a4821395c3b58caa7086da04697141"));
var submitVerificationRequestFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("80612750c9b0450dd01b28bad7dd675c50a41a247c0f77feea297261255d7af1"));
var markVerificationPaidFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("910c75c0982a0a0f444f5fb1276052356043f9279285ee9428a1b022a8cb5792"));
var setMyAvatarStyleFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("ea8ddc93bb98caf229986a730e03a41dbbb959e36156fc5c09194ddfa0eb2ba9"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("d0e94cfcc9e15583ba944afcb791b706224aa136702ed5a5f4aea6c1df41381d"));
createServerFn({ method: "GET" }).handler(createSsrRpc("92e14d75f612147bb1b170327513dc0d25b2c364ab255d10b4814834e347db20"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("e9fe17d579aaf78080551b4e2099fd2fe0b83203755efdd4e29057ebb8fd4710"));
//#endregion
export { submitVerificationRequestFn as a, siteActionSettingsFn as i, myVerificationStatusFn as n, setMyAvatarStyleFn as r, markVerificationPaidFn as t };

//# sourceMappingURL=verification-function-J_3W4_qA.js.map