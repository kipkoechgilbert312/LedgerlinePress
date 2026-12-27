import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { t as authMiddleware } from "./middleware-Bo0GXmwY.js";
//#region src/lib/news/reward-policy-function.ts?tss-serverfn-split
/** Admin: the reward policy report, flags and the pool ledger. */
var rewardPolicyReportFn_createServerFn_handler = createServerRpc({
	id: "a073a13cb1e432a1ce7cdb6f3b5995e540d28b9d5385342346894262a3fb8822",
	name: "rewardPolicyReportFn",
	filename: "src/lib/news/reward-policy-function.ts"
}, (opts) => rewardPolicyReportFn.__executeServer(opts));
var rewardPolicyReportFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(rewardPolicyReportFn_createServerFn_handler, async ({ context }) => {
	const mod = await import("./reward-policy.server-DEG0kJxW.js");
	const { getSql } = await import("./db-D6pgub1F.js").then((n) => n.t);
	const me = await (await getSql())`select role from profiles where user_id = ${context.userId} limit 1`;
	if (!["admin", "super_admin"].includes(String(me[0]?.role || ""))) throw new Error("Admins only");
	const [report, flags] = await Promise.all([mod.rewardFinancialReport(), mod.listRewardFlags()]);
	return {
		report,
		flags
	};
});
var allocateAdRevenueFn_createServerFn_handler = createServerRpc({
	id: "ace76cc7e4c60f2f498503980c624029170cc27dfa659274c6338fe080bac1cd",
	name: "allocateAdRevenueFn",
	filename: "src/lib/news/reward-policy-function.ts"
}, (opts) => allocateAdRevenueFn.__executeServer(opts));
var allocateAdRevenueFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => ({
	netRevenueCents: Number(d?.netRevenueCents) || 0,
	period: String(d?.period ?? "").slice(0, 120)
})).handler(allocateAdRevenueFn_createServerFn_handler, async ({ context, data }) => {
	return (await import("./reward-policy.server-DEG0kJxW.js")).allocateAdRevenue(context.userId, data.netRevenueCents, data.period);
});
var clearRewardFlagFn_createServerFn_handler = createServerRpc({
	id: "f938df3e4df06a1a3d26dee6ae2500968ac844e9f58d9342dc0014c86d9a5739",
	name: "clearRewardFlagFn",
	filename: "src/lib/news/reward-policy-function.ts"
}, (opts) => clearRewardFlagFn.__executeServer(opts));
var clearRewardFlagFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => ({ flagId: String(d?.flagId ?? "").slice(0, 80) })).handler(clearRewardFlagFn_createServerFn_handler, async ({ context, data }) => {
	return (await import("./reward-policy.server-DEG0kJxW.js")).clearRewardFlag(context.userId, data.flagId);
});
//#endregion
export { allocateAdRevenueFn_createServerFn_handler, clearRewardFlagFn_createServerFn_handler, rewardPolicyReportFn_createServerFn_handler };

//# sourceMappingURL=reward-policy-function-Blp_H7B7.js.map