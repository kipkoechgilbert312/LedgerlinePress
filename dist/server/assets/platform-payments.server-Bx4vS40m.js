import { r as getDb } from "./db-CnqLOFf8.js";
//#region src/lib/news/platform-payments.server.ts
async function q(sql, params = []) {
	const r = await (await getDb()).query(sql, params);
	return r?.rows ?? r ?? [];
}
async function q1(sql, params = []) {
	return (await q(sql, params))[0] ?? null;
}
function uid(ctx) {
	return ctx?.user?.id || ctx?.session?.userId || null;
}
async function getPaymentPolicy() {
	return await q1(`select * from platform_payment_policy where id = 1`).catch(() => null) || {
		force_platform_collect: true,
		allow_direct_receive_global: false,
		require_agreed_terms_for_direct: true,
		withdraw_enabled: true,
		withdraw_min_cents: 1,
		withdraw_max_cents: 5e7,
		withdraw_fee_bps: 0,
		withdraw_fee_flat_cents: 0,
		withdraw_auto_disburse: false,
		deposit_enabled: true
	};
}
/** Whether this profile may show direct payment details to other users */
async function canShowDirectReceive(userId) {
	const policy = await getPaymentPolicy();
	try {
		const { hasActivePartnerDirect } = await import("./partner-direct.server-Jsz8zPg0.js");
		if (await hasActivePartnerDirect(userId)) return true;
	} catch {}
	if (!policy.allow_direct_receive_global) return false;
	const p = await q1(`select allow_direct_receive, direct_receive_terms_accepted_at, partner_direct_until from profiles where user_id = $1 or id = $1`, [userId]);
	if (!p?.allow_direct_receive) return false;
	if (p?.partner_direct_until && new Date(p.partner_direct_until).getTime() < Date.now()) return false;
	if (policy.require_agreed_terms_for_direct && !p?.direct_receive_terms_accepted_at) return false;
	return true;
}
/** Public checkout always returns platform accounts — never user personal tills — unless direct allowed */
async function getCollectAccountsForCheckout(payeeUserId) {
	const policy = await getPaymentPolicy();
	if (payeeUserId && await canShowDirectReceive(payeeUserId)) {
		await q1(`select payment_phone, payment_method, market_pay_phone, market_pay_till, market_pay_method, display_name
       from profiles where user_id = $1 or id = $1`, [payeeUserId]);
		const pp = await q1(`select public_pay_method, public_pay_phone, public_pay_till, public_pay_paybill, public_pay_account, public_pay_note,
              market_pay_method, market_pay_phone, market_pay_till, payment_phone, payment_method, display_name
       from profiles where user_id = $1 or id = $1`, [payeeUserId]);
		const ident = pp?.public_pay_till || pp?.public_pay_phone || pp?.public_pay_paybill || pp?.market_pay_till || pp?.market_pay_phone || pp?.payment_phone || "";
		return {
			mode: "direct_allowed",
			message: "LedgerlinePress partner. Read buyer caution terms. You are paying the partner, not LedgerlinePress staff.",
			accounts: [{
				kind: pp?.public_pay_method || pp?.market_pay_method || pp?.payment_method || "mpesa_phone",
				label: `${pp?.display_name || "Partner"} (LedgerlinePress partner)`,
				identifier: ident,
				note: pp?.public_pay_note || ""
			}]
		};
	}
	const accounts = await q(`select id, kind, label, identifier, account_name, bank_name, instructions
     from platform_receive_accounts where active = true order by is_default desc, sort_order`).catch(() => []);
	return {
		mode: "platform",
		message: "All payments go through LedgerlinePress accounts. Your balance is credited after confirmation; withdraw to your preferred method anytime.",
		forcePlatform: !!policy.force_platform_collect,
		accounts
	};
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
async function debitWallet(input) {
	if (input.amountCents <= 0) return { ok: false };
	await ensureWallet(input.userId);
	const w = await q1(`select available_cents from user_wallets where user_id = $1`, [input.userId]);
	if (Number(w?.available_cents || 0) < input.amountCents) throw new Error("Insufficient wallet balance.");
	await q(`update user_wallets set available_cents = available_cents - $2, updated_at = now() where user_id = $1`, [input.userId, input.amountCents]);
	const after = await q1(`select available_cents from user_wallets where user_id = $1`, [input.userId]);
	await q(`insert into wallet_ledger (id, user_id, kind, amount_cents, balance_after_cents, ref_type, ref_id, note)
     values ($1,$2,$3,$4,$5,$6,$7,$8)`, [
		crypto.randomUUID(),
		input.userId,
		input.kind || "debit",
		input.amountCents,
		Number(after?.available_cents || 0),
		input.refType || "",
		input.refId || "",
		input.note || ""
	]).catch(() => null);
	return { ok: true };
}
function calcWithdrawFee(amount, policy) {
	const bps = Number(policy.withdraw_fee_bps) || 0;
	const flat = Number(policy.withdraw_fee_flat_cents) || 0;
	return Math.floor(amount * bps / 1e4) + flat;
}
/** Attempt M-Pesa B2C if configured; otherwise leave pending for staff */
async function tryAutoDisburse(phone, amountCents, ref) {
	const shortcode = process.env.MPESA_B2C_SHORTCODE || process.env.MPESA_SHORTCODE;
	const key = process.env.MPESA_CONSUMER_KEY;
	const secret = process.env.MPESA_CONSUMER_SECRET;
	if (!shortcode || !key || !secret || !phone) return {
		sent: false,
		reason: "b2c_not_configured"
	};
	console.info("[B2C intent]", {
		phone,
		amountCents,
		ref,
		shortcode
	});
	return {
		sent: false,
		reason: "b2c_queued_for_gateway",
		note: "Configure M-Pesa B2C credentials for automatic send."
	};
}
async function getMyWalletFn(opts) {
	const context = opts?.context;
	const userId = uid(context);
	if (!userId) throw new Error("Sign in required");
	await ensureWallet(userId);
	return {
		wallet: await q1(`select * from user_wallets where user_id = $1`, [userId]),
		ledger: await q(`select * from wallet_ledger where user_id = $1 order by created_at desc limit 30`, [userId]).catch(() => []),
		policy: await getPaymentPolicy(),
		withdrawProfile: await q1(`select withdraw_method, withdraw_phone, withdraw_till, withdraw_paybill, withdraw_account,
              withdraw_airtel_phone, withdraw_bank_name, withdraw_bank_account, allow_direct_receive
       from profiles where user_id = $1 or id = $1`, [userId])
	};
}
/** Withdraw destination — for receiving FROM LedgerlinePress only, not public pay-me details */
async function saveMyWithdrawDestinationFn(opts) {
	const data = opts?.data;
	const context = opts?.context;
	const userId = uid(context);
	if (!userId) throw new Error("Sign in required");
	await q(`update profiles set
         withdraw_method = $2,
         withdraw_phone = coalesce($3, withdraw_phone),
         withdraw_till = coalesce($4, withdraw_till),
         withdraw_paybill = coalesce($5, withdraw_paybill),
         withdraw_account = coalesce($6, withdraw_account),
         withdraw_airtel_phone = coalesce($7, withdraw_airtel_phone),
         withdraw_bank_name = coalesce($8, withdraw_bank_name),
         withdraw_bank_account = coalesce($9, withdraw_bank_account)
       where user_id = $1 or id = $1`, [
		userId,
		data.method,
		data.phone ?? null,
		data.till ?? null,
		data.paybill ?? null,
		data.account ?? null,
		data.airtelPhone ?? null,
		data.bankName ?? null,
		data.bankAccount ?? null
	]);
	return {
		ok: true,
		message: "Withdraw destination saved. This is only used when LedgerlinePress pays you — not shown to buyers unless the account is a LedgerlinePress partner."
	};
}
async function requestWalletWithdrawFn(opts) {
	const data = opts?.data;
	const context = opts?.context;
	const userId = uid(context);
	if (!userId) throw new Error("Sign in required");
	const policy = await getPaymentPolicy();
	if (!policy.withdraw_enabled) throw new Error("Withdrawals are temporarily disabled by LedgerlinePress.");
	const amount = Math.floor(Number(data.amountCents) || 0);
	try {
		const { assertMinWithdrawal } = await import("./manual-payments.server-E3L2e2XA.js");
		await assertMinWithdrawal(amount, "wallet");
	} catch (e) {
		if (e instanceof Error && e.message.includes("Minimum withdrawal")) throw e;
	}
	const minC = Number(policy.withdraw_min_cents) || 1;
	const maxC = Number(policy.withdraw_max_cents) || 5e7;
	if (amount < minC) throw new Error(`Minimum withdrawal is ${(minC / 100).toFixed(0)} KES.`);
	if (amount > maxC) throw new Error(`Maximum withdrawal is ${(maxC / 100).toFixed(0)} KES.`);
	const prof = await q1(`select withdraw_method, withdraw_phone, withdraw_till, withdraw_paybill, withdraw_account,
              withdraw_airtel_phone, withdraw_bank_name, withdraw_bank_account
       from profiles where user_id = $1 or id = $1`, [userId]);
	const method = String(prof?.withdraw_method || "mpesa_phone");
	const dest = {
		method,
		phone: prof?.withdraw_phone,
		till: prof?.withdraw_till,
		paybill: prof?.withdraw_paybill,
		account: prof?.withdraw_account,
		airtel: prof?.withdraw_airtel_phone,
		bankName: prof?.withdraw_bank_name,
		bankAccount: prof?.withdraw_bank_account
	};
	if (method === "mpesa_phone" && !dest.phone) throw new Error("Set your M-Pesa phone under withdraw destination first.");
	if (method === "airtel" && !dest.airtel) throw new Error("Set your Airtel Money number first.");
	const fee = calcWithdrawFee(amount, policy);
	if (amount <= fee) throw new Error("Amount too small after transaction fee.");
	const net = amount - fee;
	await debitWallet({
		userId,
		amountCents: amount,
		refType: "withdraw",
		note: `Withdraw request (fee ${fee} cents)`
	});
	if (fee > 0) await q(`insert into platform_revenue_ledger (id, source, ref_id, amount_cents, note)
         values ($1,'withdraw_fee',$2,$3,'User withdrawal fee') on conflict do nothing`, [
		crypto.randomUUID(),
		userId,
		fee
	]).catch(() => null);
	const id = crypto.randomUUID();
	let status = "pending";
	let disburseRef = "";
	if (policy.withdraw_auto_disburse && (method === "mpesa_phone" || method === "airtel")) {
		const phone = method === "airtel" ? dest.airtel : dest.phone;
		const result = await tryAutoDisburse(String(phone), net, id);
		if (result.sent) {
			status = "paid";
			disburseRef = "auto";
		} else {
			status = "approved";
			disburseRef = result.reason || "";
		}
	}
	await q(`insert into user_withdraw_requests
       (id, user_id, amount_cents, fee_cents, net_cents, method, details_json, status, destination_snapshot, disbursement_ref)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`, [
		id,
		userId,
		amount,
		fee,
		net,
		method,
		JSON.stringify(dest),
		status,
		JSON.stringify(dest),
		disburseRef
	]).catch(async () => {
		await q(`insert into user_withdraw_requests (id, user_id, amount_cents, method, details_json, status)
         values ($1,$2,$3,$4,$5,$6)`, [
			id,
			userId,
			amount,
			method,
			JSON.stringify(dest),
			status
		]);
	});
	return {
		ok: true,
		requestId: id,
		amountCents: amount,
		feeCents: fee,
		netCents: net,
		status,
		message: status === "paid" ? "Withdrawal sent to your preferred method." : "Withdrawal submitted. LedgerlinePress will send net amount to your preferred method."
	};
}
async function startWalletDepositFn(opts) {
	const data = opts?.data;
	const context = opts?.context;
	const userId = uid(context);
	if (!userId) throw new Error("Sign in required");
	if (!(await getPaymentPolicy()).deposit_enabled) throw new Error("Deposits disabled.");
	const amount = Math.floor(Number(data.amountCents) || 0);
	if (amount < 1) throw new Error("Minimum deposit is 1 cent.");
	const id = crypto.randomUUID();
	await q(`insert into user_deposit_intents (id, user_id, amount_cents, status, method)
       values ($1,$2,$3,'pending','mpesa_stk')`, [
		id,
		userId,
		amount
	]);
	return {
		ok: true,
		depositId: id,
		amountCents: amount,
		featureKey: "wallet_deposit",
		collect: await getCollectAccountsForCheckout(),
		message: "Pay LedgerlinePress to fund your wallet."
	};
}
//#endregion
export { creditWallet, getMyWalletFn, getPaymentPolicy, requestWalletWithdrawFn, saveMyWithdrawDestinationFn, startWalletDepositFn };

//# sourceMappingURL=platform-payments.server-Bx4vS40m.js.map