import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-DWfcLciA.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/ranking-engine-function.ts?tss-serverfn-split
var listRankingMethodsFn_createServerFn_handler = createServerRpc({
	id: "bcaa7109baaef1177038a81a4aba729574f919413c8d32b62f900e77414f0340",
	name: "listRankingMethodsFn",
	filename: "src/lib/news/ranking-engine-function.ts"
}, (opts) => listRankingMethodsFn.__executeServer(opts));
var listRankingMethodsFn = createServerFn({ method: "GET" }).handler(listRankingMethodsFn_createServerFn_handler, async () => {
	const mod = await import("./ranking-engine.server-npynJ2ph.js");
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
	const mod = await import("./ranking-engine.server-npynJ2ph.js");
	const { getSql } = await import("./db-CBaIh_i5.js").then((n) => n.t);
	const rows = await (await getSql())`select role from profiles where user_id = ${context.userId} limit 1`;
	const role = String(rows[0]?.role || "");
	if (![
		"admin",
		"super_admin",
		"editor"
	].includes(role)) throw new Error("Staff only");
	return mod.getRankingWeights();
});
var saveRankingWeightsFn_createServerFn_handler = createServerRpc({
	id: "beb8521f2ddafff3b97abd678b29c7d0f7c7fe9a6b389114e7fab22ca47c2e0d",
	name: "saveRankingWeightsFn",
	filename: "src/lib/news/ranking-engine-function.ts"
}, (opts) => saveRankingWeightsFn.__executeServer(opts));
var saveRankingWeightsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(saveRankingWeightsFn_createServerFn_handler, async ({ data, context }) => {
	const mod = await import("./ranking-engine.server-npynJ2ph.js");
	const { getSql } = await import("./db-CBaIh_i5.js").then((n) => n.t);
	const sql = await getSql();
	const userId = context.userId;
	const rows = await sql`select role from profiles where user_id = ${userId} limit 1`;
	const role = String(rows[0]?.role || "");
	if (![
		"admin",
		"super_admin",
		"editor"
	].includes(role)) throw new Error("Staff only");
	return mod.saveRankingWeights(data, userId);
});
var rankContentFn_createServerFn_handler = createServerRpc({
	id: "024a3ed8af1aed2356643054db167f5e28a161991f46d0818ca2644af15d24f1",
	name: "rankContentFn",
	filename: "src/lib/news/ranking-engine-function.ts"
}, (opts) => rankContentFn.__executeServer(opts));
var rankContentFn = createServerFn({ method: "GET" }).validator((d) => d).handler(rankContentFn_createServerFn_handler, async ({ data }) => {
	return (await import("./ranking-engine.server-npynJ2ph.js")).rankByMethod(data.method, {
		limit: data.limit,
		category: data.category
	});
});
//#endregion
export { getRankingWeightsFn_createServerFn_handler, listRankingMethodsFn_createServerFn_handler, rankContentFn_createServerFn_handler, saveRankingWeightsFn_createServerFn_handler };

//# sourceMappingURL=ranking-engine-function-k9uOyGmq.js.map