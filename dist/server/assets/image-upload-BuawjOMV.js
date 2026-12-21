import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-qSZIx9kd.js";
import { t as authMiddleware } from "./middleware-Bs5R6fCj.js";
import "node:fs/promises";
import "node:path";
//#region src/lib/news/image-upload.ts
var imageUploadSettingsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("fcb37f173e26297283a9987d34d3d63bc0458e6cfeffad63f806f5687c75bd51"));
var uploadImageFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("e74933127811c6f7d999a460e413c23dec6503a9e67fa4d91c0717e68d0d1687"));
//#endregion
export { uploadImageFn as n, imageUploadSettingsFn as t };

//# sourceMappingURL=image-upload-BuawjOMV.js.map