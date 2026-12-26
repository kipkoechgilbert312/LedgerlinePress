import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/seo-intelligence-function.ts?tss-serverfn-split
var getSeoIntelligenceSettingsFn_createServerFn_handler = createServerRpc({
	id: "716ab3c791b41f23e69fa25992533103eb13b878a715fce7c3587beec9418bac",
	name: "getSeoIntelligenceSettingsFn",
	filename: "src/lib/news/seo-intelligence-function.ts"
}, (opts) => getSeoIntelligenceSettingsFn.__executeServer(opts));
var getSeoIntelligenceSettingsFn = createServerFn({ method: "GET" }).handler(getSeoIntelligenceSettingsFn_createServerFn_handler, async () => (await import("./seo-intelligence.server-DwkbtFz-.js")).getSeoIntelligenceSettingsFn());
var saveSeoIntelligenceSettingsFn_createServerFn_handler = createServerRpc({
	id: "961d9dfddac690c210b82e94b9691d219612857b3eb1104ef55fcdc6e381d8ed",
	name: "saveSeoIntelligenceSettingsFn",
	filename: "src/lib/news/seo-intelligence-function.ts"
}, (opts) => saveSeoIntelligenceSettingsFn.__executeServer(opts));
var saveSeoIntelligenceSettingsFn = createServerFn({ method: "POST" }).validator((data) => data).handler(saveSeoIntelligenceSettingsFn_createServerFn_handler, async ({ data }) => (await import("./seo-intelligence.server-DwkbtFz-.js")).saveSeoIntelligenceSettingsFn({ data }));
var syncGscFn_createServerFn_handler = createServerRpc({
	id: "03f1feda15dd0b1e285406566d803bcfa3284125bb0a5741609c9a61c887ed35",
	name: "syncGscFn",
	filename: "src/lib/news/seo-intelligence-function.ts"
}, (opts) => syncGscFn.__executeServer(opts));
var syncGscFn = createServerFn({ method: "POST" }).handler(syncGscFn_createServerFn_handler, async () => (await import("./seo-intelligence.server-DwkbtFz-.js")).syncGscFn());
var runPageSpeedFn_createServerFn_handler = createServerRpc({
	id: "eea834811ed94765a3e2f743c308f301638d065a822acd8f0cf2603147dc71d2",
	name: "runPageSpeedFn",
	filename: "src/lib/news/seo-intelligence-function.ts"
}, (opts) => runPageSpeedFn.__executeServer(opts));
var runPageSpeedFn = createServerFn({ method: "POST" }).validator((data) => data).handler(runPageSpeedFn_createServerFn_handler, async ({ data }) => (await import("./seo-intelligence.server-DwkbtFz-.js")).runPageSpeedFn({ data }));
var runInternalSeoAuditFn_createServerFn_handler = createServerRpc({
	id: "cc7c566662ab92ba5f918b7a76f1b00163926d472ccf6e65bf00bc76d77d5012",
	name: "runInternalSeoAuditFn",
	filename: "src/lib/news/seo-intelligence-function.ts"
}, (opts) => runInternalSeoAuditFn.__executeServer(opts));
var runInternalSeoAuditFn = createServerFn({ method: "POST" }).handler(runInternalSeoAuditFn_createServerFn_handler, async () => (await import("./seo-intelligence.server-DwkbtFz-.js")).runInternalSeoAuditFn());
var listSeoDashboardFn_createServerFn_handler = createServerRpc({
	id: "c30d4d005adc837d05b77ae1b6df9c9e8b85693d6aad3cda8a9c5f67f7dc6685",
	name: "listSeoDashboardFn",
	filename: "src/lib/news/seo-intelligence-function.ts"
}, (opts) => listSeoDashboardFn.__executeServer(opts));
var listSeoDashboardFn = createServerFn({ method: "GET" }).handler(listSeoDashboardFn_createServerFn_handler, async () => (await import("./seo-intelligence.server-DwkbtFz-.js")).listSeoDashboardFn());
var generateSeoRecommendationsFn_createServerFn_handler = createServerRpc({
	id: "8484a0d54317a5a6bf47bfb4e960ecd2510ac0ab74a0bcf68bbab3659c58c4a0",
	name: "generateSeoRecommendationsFn",
	filename: "src/lib/news/seo-intelligence-function.ts"
}, (opts) => generateSeoRecommendationsFn.__executeServer(opts));
var generateSeoRecommendationsFn = createServerFn({ method: "POST" }).handler(generateSeoRecommendationsFn_createServerFn_handler, async () => (await import("./seo-intelligence.server-DwkbtFz-.js")).generateSeoRecommendationsFn());
//#endregion
export { generateSeoRecommendationsFn_createServerFn_handler, getSeoIntelligenceSettingsFn_createServerFn_handler, listSeoDashboardFn_createServerFn_handler, runInternalSeoAuditFn_createServerFn_handler, runPageSpeedFn_createServerFn_handler, saveSeoIntelligenceSettingsFn_createServerFn_handler, syncGscFn_createServerFn_handler };

//# sourceMappingURL=seo-intelligence-function-B8x4erGE.js.map