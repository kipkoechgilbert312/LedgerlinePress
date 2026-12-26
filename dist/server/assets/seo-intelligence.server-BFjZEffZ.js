import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-yeFC1zy8.js";
import { t as authMiddleware } from "./middleware-BgO7cHFO.js";
//#region src/lib/news/seo-intelligence.server.ts
/**
* SEO Intelligence — GSC (optional), PageSpeed Insights, internal audit, recommendations.
* Admin / super_admin only. Secrets never returned to the client.
*/
/** Block private / metadata hosts for server-side fetches */
var getSeoIntelligenceSettingsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("27ef912c3a3d0ce229a6a280aaa96640a7ab3daab7b1638fc23841504dbc86fd"));
var saveSeoIntelligenceSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("ab6179cc4b653b90fab765a1daacf9786749c06a04eadef4b374763091ab3d1c"));
var syncGscFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("63706c64a82be8b02e25b1970f87da853a474dd076b56a62ef3ea5a0351178c8"));
var runPageSpeedFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("ee5e58e57080e7b10186a23a72a745747e931cbb913a148de42fe3d656ea1f99"));
var runInternalSeoAuditFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("6c4cd435fc147820db3ad7555f87f4cedd316c71b7a39b383d4aa528b82df6cd"));
var listSeoDashboardFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("3b348a9bf68af4efb480c524eeaac8df967ef456ad3204c9beba2970d2380878"));
var generateSeoRecommendationsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("ad0ceaa12308b7b7a77c564c6f4cd1960398cc9465c65e2c9fb049330ef4c669"));
//#endregion
export { generateSeoRecommendationsFn, getSeoIntelligenceSettingsFn, listSeoDashboardFn, runInternalSeoAuditFn, runPageSpeedFn, saveSeoIntelligenceSettingsFn, syncGscFn };

//# sourceMappingURL=seo-intelligence.server-BFjZEffZ.js.map