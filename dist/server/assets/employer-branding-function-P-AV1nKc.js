import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-C8tlcgO6.js";
import { t as authMiddleware } from "./middleware-B69DiLGW.js";
//#region src/lib/news/employer-branding-function.ts
var listFeaturedEmployersFn = createServerFn({ method: "GET" }).validator((d = {}) => d).handler(createSsrRpc("07ade6545dc8478d3c02ebe133519246cb662e7bf559a0718dcbb9ef6088f5d1"));
var listBrandingPacksFn = createServerFn({ method: "GET" }).handler(createSsrRpc("3f385c7539e7e0188e055bb7262a85968f0475b4e0723040433c227c40a97021"));
var myEmployerBrandingFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("1105a1e3c8dc72ef0c2d27a22f35599b104db8cddeff2b90a56bc134d169f07b"));
var updateCompanyBrandingFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("c4ee432a53e74d61fe45e86621d0fee0d91ed62cc3417303f82b01c9573d3c27"));
var purchaseBrandingPackFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("fd99c8d8299e4515de488cee00dbadbb08fb79cb0e03046f3e65e2ef6634ec32"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("a16f54dc72a7b94476c7d59089f67ef2a8612aa05f5ec370303bf26c67210979"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("625b8c1e5c2b710878a283aabbf208f1c8b48c859cf821144395d7ef6e6c9e0b"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("79d2754b09a433307e8d1a6607c197e462a7a24da016fbb1a0677ec83f6987fd"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("e32aa433e9e9f3a500fe07949603c7e35fd7ee5bb0b3391ca6f8aa06fa4cd3ef"));
//#endregion
export { updateCompanyBrandingFn as a, purchaseBrandingPackFn as i, listFeaturedEmployersFn as n, myEmployerBrandingFn as r, listBrandingPacksFn as t };

//# sourceMappingURL=employer-branding-function-P-AV1nKc.js.map