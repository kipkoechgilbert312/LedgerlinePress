import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { r as getDb } from "./db-DOpDkRS7.js";
import { t as createSsrRpc } from "./createSsrRpc-qSZIx9kd.js";
import { t as authMiddleware } from "./middleware-Bs5R6fCj.js";
//#region src/lib/news/platform-payments.server.ts
/**
* Platform-first payments for LedgerlinePress.
* - All customer/user payments collect to platform receive accounts by default.
* - Users do NOT publish personal payment details for others to pay them, unless allow_direct_receive.
* - Earnings credit internal wallet; users withdraw to M-Pesa / Airtel / bank (fee optional).
* - Withdraw amounts can be as low as 1 cent when policy allows.
*/
async function q(sql, params = []) {
	const r = await (await getDb()).query(sql, params);
	return r?.rows ?? r ?? [];
}
async function q1(sql, params = []) {
	return (await q(sql, params))[0] ?? null;
}
async function ensureWallet(userId) {
	await q(`insert into user_wallets (user_id, available_cents, pending_cents, currency)
     values ($1, 0, 0, 'KES') on conflict (user_id) do nothing`, [userId]).catch(() => null);
}
async function creditWallet(input) {
	if (input.amountCents <= 0) return { ok: false };
	await ensureWallet(input.userId);
	await q(`update user_wallets set available_cents = available_cents + $2, updated_at = now() where user_id = $1`, [input.userId, input.amountCents]);
	const w = await q1(`select available_cents from user_wallets where user_id = $1`, [input.userId]);
	await q(`insert into wallet_ledger (id, user_id, kind, amount_cents, balance_after_cents, ref_type, ref_id, note)
     values ($1,$2,'credit',$3,$4,$5,$6,$7)`, [
		crypto.randomUUID(),
		input.userId,
		input.amountCents,
		Number(w?.available_cents || 0),
		input.refType || "",
		input.refId || "",
		input.note || "Credit via LedgerlinePress"
	]).catch(() => null);
	return { ok: true };
}
createServerFn({ method: "GET" }).handler(createSsrRpc("0e3320df446190c0987ef9ecbc8fdf6f9777814f4500d50e5791a12529a23310"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("e313aff1bfdffaf6e1242e03041dfa8560d02c73cd70acdef38be23f35e05908"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("2538f54422d32c0dcc49e1615cd5f962cc45dd1e816a801a2ea8fd5a522ff5a8"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("15127f53085deac9e80a58e21b07521ee605f41e6a294d7c790c369ddedc9c8d"));
createServerFn({ method: "GET" }).validator((d) => d || {}).handler(createSsrRpc("e2c4cbaaef1ae284b5cf96d803b26e52edf44c5faa148d3415b3098c9a26dbbb"));
var getMyWalletFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("253e3523e93b3c045cab554029acd9d4fd350d2c0b0126b310659f67e9418dab"));
/** Withdraw destination — for receiving FROM LedgerlinePress only, not public pay-me details */
var saveMyWithdrawDestinationFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("f0ecffdf9af42643ac19f855ee3608019c8f644c8c722ae9a6a8414ed761811f"));
var requestWalletWithdrawFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("df7b503784db08cd83b4e2bb49bebaa9c43b670a548f8bfdaec6d2a76ffa6cb4"));
var startWalletDepositFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("8c918fb6af0244def6f95b1820b066a41b12373bf9cbc0f5bb4fdd9f56793d77"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("cca6a916f8e19dca75685f7e83d0bb7f7d6d534aac26315f8971cb28f13e4c96"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("6a9a57858c53a0a66bd9267fad4c901456c1689437519e00294439241c656528"));
//#endregion
export { creditWallet, getMyWalletFn, requestWalletWithdrawFn, saveMyWithdrawDestinationFn, startWalletDepositFn };

//# sourceMappingURL=platform-payments.server-C3gfwzpR.js.map