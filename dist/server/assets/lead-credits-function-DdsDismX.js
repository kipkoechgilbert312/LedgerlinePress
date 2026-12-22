import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { r as getDb } from "./db-DOpDkRS7.js";
import { t as authMiddleware } from "./middleware-rGmy9K0m.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/lead-credits-function.ts?tss-serverfn-split
var myLeadCreditsFn_createServerFn_handler = createServerRpc({
	id: "9a5b4c33317b7b6efb6a97759920a0f5a3a54b5a5321a814c794549c9577d845",
	name: "myLeadCreditsFn",
	filename: "src/lib/news/lead-credits-function.ts"
}, (opts) => myLeadCreditsFn.__executeServer(opts));
var myLeadCreditsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(myLeadCreditsFn_createServerFn_handler, async ({ context }) => {
	const userId = context?.userId || null;
	if (!userId) return { balance: 0 };
	const row = (await (await getDb()).query("select balance from lead_credit_accounts where user_id = $1", [userId]))?.rows?.[0] ?? null;
	return { balance: Number(row?.balance || 0) };
});
//#endregion
export { myLeadCreditsFn_createServerFn_handler };

//# sourceMappingURL=lead-credits-function-DdsDismX.js.map