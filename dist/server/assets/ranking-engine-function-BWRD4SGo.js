import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-Drz9awXo.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/ranking-engine-function.ts?tss-serverfn-split
async function requireStaff(context) {
	const { getSql } = await import("./db-xlfG-JoR.js").then((n) => n.t);
	const sql = await getSql();
	const userId = context?.userId;
	if (!userId) throw new Error("Sign in required");
	const rows = await sql`select role from profiles where user_id = ${userId} limit 1`;
	const role = String(rows[0]?.role || "");
	if (![
		"admin",
		"super_admin",
		"editor"
	].includes(role)) throw new Error("Staff only");
	return userId;
}
var listRankingMethodsFn_createServerFn_handler = createServerRpc({
	id: "bcaa7109baaef1177038a81a4aba729574f919413c8d32b62f900e77414f0340",
	name: "listRankingMethodsFn",
	filename: "src/lib/news/ranking-engine-function.ts"
}, (opts) => listRankingMethodsFn.__executeServer(opts));
var listRankingMethodsFn = createServerFn({ method: "GET" }).handler(listRankingMethodsFn_createServerFn_handler, async () => {
	const mod = await import("./ranking-engine.server-BroD4K4W.js");
	return {
		meta: mod.rankingEngineMeta(),
		methods: mod.listRankingMethods()
	};
});
var getRankingWeightsFn_createServerFn_handler = createServerRpc({
	id: "dfbd226084ecc1f2d6cd9955bf9cce4d2d18b6436dc1327bb27df4a04d986ec7",
	name: "getRankingWeightsFn",
	filename: "src/lib/news/ranking-engine-function.ts"
}, (opts) => getRankingWeightsFn.__executeServer(opts));
var getRankingWeightsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getRankingWeightsFn_createServerFn_handler, async ({ context }) => {
	await requireStaff(context);
	return (await import("./ranking-engine.server-BroD4K4W.js")).getRankingWeights();
});
var getRankingSettingsFn_createServerFn_handler = createServerRpc({
	id: "744607c30e220710cbed0b3b83cfcfb96ad2d70c226974edce6543020d30f47e",
	name: "getRankingSettingsFn",
	filename: "src/lib/news/ranking-engine-function.ts"
}, (opts) => getRankingSettingsFn.__executeServer(opts));
var getRankingSettingsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getRankingSettingsFn_createServerFn_handler, async ({ context }) => {
	await requireStaff(context);
	return (await import("./ranking-engine.server-BroD4K4W.js")).getRankingSettings();
});
var saveRankingWeightsFn_createServerFn_handler = createServerRpc({
	id: "beb8521f2ddafff3b97abd678b29c7d0f7c7fe9a6b389114e7fab22ca47c2e0d",
	name: "saveRankingWeightsFn",
	filename: "src/lib/news/ranking-engine-function.ts"
}, (opts) => saveRankingWeightsFn.__executeServer(opts));
var saveRankingWeightsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(saveRankingWeightsFn_createServerFn_handler, async ({ data, context }) => {
	const userId = await requireStaff(context);
	return (await import("./ranking-engine.server-BroD4K4W.js")).saveRankingWeights(data, userId);
});
var saveRankingSettingsFn_createServerFn_handler = createServerRpc({
	id: "40317be5064b964b3af2d54722b8227995931200977f09113133375f3410fa09",
	name: "saveRankingSettingsFn",
	filename: "src/lib/news/ranking-engine-function.ts"
}, (opts) => saveRankingSettingsFn.__executeServer(opts));
var saveRankingSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(saveRankingSettingsFn_createServerFn_handler, async ({ data, context }) => {
	const userId = await requireStaff(context);
	return (await import("./ranking-engine.server-BroD4K4W.js")).saveRankingSettings(data, userId);
});
var rankContentFn_createServerFn_handler = createServerRpc({
	id: "024a3ed8af1aed2356643054db167f5e28a161991f46d0818ca2644af15d24f1",
	name: "rankContentFn",
	filename: "src/lib/news/ranking-engine-function.ts"
}, (opts) => rankContentFn.__executeServer(opts));
var rankContentFn = createServerFn({ method: "GET" }).validator((d) => d).handler(rankContentFn_createServerFn_handler, async ({ data }) => {
	return (await import("./ranking-engine.server-BroD4K4W.js")).rankByMethod(data.method, {
		limit: data.limit,
		category: data.category
	});
});
var getRankingAnalyticsFn_createServerFn_handler = createServerRpc({
	id: "3f383aa17ce9e3afea2ed1f7beb218cfaa405a2166bf0cc8c3de585738c6e2cf",
	name: "getRankingAnalyticsFn",
	filename: "src/lib/news/ranking-engine-function.ts"
}, (opts) => getRankingAnalyticsFn.__executeServer(opts));
var getRankingAnalyticsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d || {}).handler(getRankingAnalyticsFn_createServerFn_handler, async ({ data, context }) => {
	await requireStaff(context);
	const mod = await import("./ranking-engine.server-BroD4K4W.js");
	const method = data?.method || "todays-essential-reading";
	return mod.getRankingAnalytics(method, data?.limit || 15);
});
//#endregion
export { getRankingAnalyticsFn_createServerFn_handler, getRankingSettingsFn_createServerFn_handler, getRankingWeightsFn_createServerFn_handler, listRankingMethodsFn_createServerFn_handler, rankContentFn_createServerFn_handler, saveRankingSettingsFn_createServerFn_handler, saveRankingWeightsFn_createServerFn_handler };

//# sourceMappingURL=ranking-engine-function-BWRD4SGo.js.map