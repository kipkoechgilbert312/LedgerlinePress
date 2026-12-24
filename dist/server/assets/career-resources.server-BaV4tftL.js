import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-C8tlcgO6.js";
import { t as authMiddleware } from "./middleware-B69DiLGW.js";
//#region src/lib/news/career-resources.server.ts
/**
* Admin-managed Career Resources hub links (no hardcoded public items).
*/
var listCareerResourcesFn = createServerFn({ method: "GET" }).validator((d = {}) => d).handler(createSsrRpc("8bfc3ffb0f71345ed4310c4fc63ac11a1f2b5bd2ce2199b0b24d0ac3022f245c"));
var adminSaveCareerResourceFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("ece43c73a126e4f4e8311764f8aca2f014bf83afaf568807716bfeae362ef6f3"));
var adminDeleteCareerResourceFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("cf836ab3835f65b29e78b9ce8dc37eeb2350bc9323f234cd099b331878c611e5"));
//#endregion
export { adminDeleteCareerResourceFn, adminSaveCareerResourceFn, listCareerResourcesFn };

//# sourceMappingURL=career-resources.server-BaV4tftL.js.map