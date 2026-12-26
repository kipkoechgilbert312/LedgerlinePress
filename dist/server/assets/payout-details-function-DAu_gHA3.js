import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-BNKjnEqW.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/payout-details-function.ts?tss-serverfn-split
/** The signed-in user's own saved payout details, for pre-filling the form. */
var myPayoutDetailsFn_createServerFn_handler = createServerRpc({
	id: "f7d20db51fdbd01dbf3bc5e38c9550e328ddcfa48225b3dea9af6fecaf5c4f71",
	name: "myPayoutDetailsFn",
	filename: "src/lib/news/payout-details-function.ts"
}, (opts) => myPayoutDetailsFn.__executeServer(opts));
var myPayoutDetailsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(myPayoutDetailsFn_createServerFn_handler, async ({ context }) => {
	const { getSql } = await import("./db-CQ_dS0bo.js").then((n) => n.t);
	const rows = await (await getSql())`
      select payment_method, payment_details from profiles where user_id = ${context.userId}
    `;
	let saved = {};
	try {
		saved = JSON.parse(rows[0]?.payment_details || "{}") || {};
	} catch {
		saved = {};
	}
	const field = (k) => String(saved[k] || "");
	return {
		method: String(rows[0]?.payment_method || ""),
		accountName: field("accountName"),
		bankName: field("bankName"),
		accountNumber: field("accountNumber"),
		branch: field("branch"),
		phone: field("phone"),
		paypalEmail: field("paypalEmail")
	};
});
//#endregion
export { myPayoutDetailsFn_createServerFn_handler };

//# sourceMappingURL=payout-details-function-DAu_gHA3.js.map