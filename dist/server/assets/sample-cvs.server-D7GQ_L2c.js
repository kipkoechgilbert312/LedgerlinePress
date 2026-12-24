import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-C8tlcgO6.js";
import { t as authMiddleware } from "./middleware-B69DiLGW.js";
//#region src/lib/news/sample-cvs.server.ts
var listPublishedSampleCvsFn = createServerFn({ method: "GET" }).validator((d) => d || {}).handler(createSsrRpc("51d479f2d6f99e08221670fcd8cfddfe40fe6522275ed4d2ee93aa691aa1d760"));
var listManageSampleCvsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("44c9dd7fd0f860785861e8bc31bf31d6dc620afaca71adc9885cbf6fe1597926"));
var saveSampleCvFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("06a7e3b49978dda8c277fc7264dda73ac2a40794c55946f92ac8c68895a3cf5a"));
var deleteSampleCvFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("5b56e5c46254ae83b2b3e9ed658fbab1cb6f1b52b823d8c42e33e0154c07c27c"));
//#endregion
export { deleteSampleCvFn, listManageSampleCvsFn, listPublishedSampleCvsFn, saveSampleCvFn };

//# sourceMappingURL=sample-cvs.server-D7GQ_L2c.js.map