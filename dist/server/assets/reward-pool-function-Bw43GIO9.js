import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { t as authMiddleware } from "./middleware-DHYMBJAw.js";
//#region src/lib/news/reward-pool-function.ts?tss-serverfn-split
/** Admin: add funding to the reader reward pool. */
var addRewardPoolFundingFn_createServerFn_handler = createServerRpc({
	id: "960ece72ceaf148b833d6964d33ba061642c4ad4cd4a000d20e5ac35f0d265d0",
	name: "addRewardPoolFundingFn",
	filename: "src/lib/news/reward-pool-function.ts"
}, (opts) => addRewardPoolFundingFn.__executeServer(opts));
var addRewardPoolFundingFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => ({
	cents: Number(d?.cents) || 0,
	note: String(d?.note ?? "").slice(0, 200)
})).handler(addRewardPoolFundingFn_createServerFn_handler, async ({ context, data }) => {
	return (await import("./reader-earn-DdpnYVMU.js").then((n) => n.a)).addRewardPoolFunding(context.userId, data.cents, data.note);
});
var rewardPoolLedgerFn_createServerFn_handler = createServerRpc({
	id: "952699aea53123d7144f8d59d066c29260546c9af95ee9ee61868c246d383367",
	name: "rewardPoolLedgerFn",
	filename: "src/lib/news/reward-pool-function.ts"
}, (opts) => rewardPoolLedgerFn.__executeServer(opts));
var rewardPoolLedgerFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(rewardPoolLedgerFn_createServerFn_handler, async ({ context }) => {
	const { getSql } = await import("./db-BSqunP1P.js").then((n) => n.t);
	const me = await (await getSql())`select role from profiles where user_id = ${context.userId} limit 1`;
	if (!["admin", "super_admin"].includes(String(me[0]?.role || ""))) throw new Error("Admins only");
	return (await import("./reader-earn-DdpnYVMU.js").then((n) => n.a)).listRewardPoolLedger();
});
//#endregion
export { addRewardPoolFundingFn_createServerFn_handler, rewardPoolLedgerFn_createServerFn_handler };

//# sourceMappingURL=reward-pool-function-Bw43GIO9.js.map