import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-CBaIh_i5.js";
import { t as authMiddleware } from "./middleware-DWfcLciA.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/float.ts?tss-serverfn-split
/**
* Newsroom float / receiving-account balances.
* Admin tops up any account; dashboard shows all balances and low-float alerts.
*/
function text(v) {
	return v == null ? "" : String(v);
}
function num(v) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : 0;
}
function flag(v) {
	return v === true || v === "t" || v === "true" || v === 1;
}
async function requireAdmin(userId) {
	const rows = await (await getSql())`select role from profiles where user_id = ${userId}`;
	if (String(rows[0]?.role) !== "admin") throw new Error("Admins only.");
}
/** Sync identifiers from site_settings into float_accounts labels (best-effort). */
async function syncFloatIdentifiersFromSettings() {
	const sql = await getSql();
	const s = (await sql`
    select receiving_mpesa_till, receiving_mpesa_paybill, receiving_mpesa_paybill_account,
           receiving_mpesa_phone, receiving_bank_name, receiving_bank_account_number,
           receiving_paypal_email
    from site_settings where id = 1
  `)[0] || {};
	const updates = [
		[
			"float-mpesa-till",
			text(s.receiving_mpesa_till),
			"M-Pesa Till"
		],
		[
			"float-mpesa-paybill",
			[text(s.receiving_mpesa_paybill), text(s.receiving_mpesa_paybill_account)].filter(Boolean).join(" / "),
			"M-Pesa Paybill"
		],
		[
			"float-mpesa-phone",
			text(s.receiving_mpesa_phone),
			"M-Pesa Phone"
		],
		[
			"float-bank",
			[text(s.receiving_bank_name), text(s.receiving_bank_account_number)].filter(Boolean).join(" · "),
			"Bank account"
		],
		[
			"float-paypal",
			text(s.receiving_paypal_email),
			"PayPal"
		]
	];
	for (const [id, identifier, label] of updates) {
		if (!identifier) continue;
		await sql`
      update float_accounts
      set identifier = ${identifier.slice(0, 120)},
          label = case when label = '' then ${label} else label end,
          updated_at = now()
      where id = ${id}
    `;
	}
}
async function listFloatAccounts() {
	const sql = await getSql();
	try {
		await syncFloatIdentifiersFromSettings();
	} catch {}
	return (await sql`
    select * from float_accounts
    where active = true
    order by sort_order, label
  `).map((r) => {
		const balance = num(r.balance_cents);
		const low = num(r.low_threshold_cents);
		return {
			id: text(r.id),
			kind: text(r.kind),
			label: text(r.label),
			identifier: text(r.identifier),
			currency: text(r.currency) || "KES",
			balanceCents: balance,
			lowThresholdCents: low,
			notes: text(r.notes),
			sortOrder: num(r.sort_order),
			active: flag(r.active),
			updatedAt: text(r.updated_at),
			isLow: low > 0 && balance < low
		};
	});
}
async function listFloatLedger(accountId, limit = 50) {
	const sql = await getSql();
	const lim = Math.min(200, Math.max(1, limit));
	return (accountId ? await sql`
        select * from float_ledger
        where account_id = ${accountId}
        order by created_at desc
        limit ${lim}
      ` : await sql`
        select * from float_ledger
        order by created_at desc
        limit ${lim}
      `).map((r) => ({
		id: text(r.id),
		accountId: text(r.account_id),
		kind: text(r.kind),
		amountCents: num(r.amount_cents),
		balanceAfterCents: num(r.balance_after_cents),
		note: text(r.note),
		ref: text(r.ref),
		actorId: text(r.actor_id),
		createdAt: text(r.created_at)
	}));
}
async function recordFloatMovement(input) {
	const sql = await getSql();
	const kind = text(input.kind) || "other";
	if (![
		"topup",
		"adjustment",
		"payout_out",
		"sponsorship_in",
		"claim_in",
		"transfer",
		"fee",
		"other",
		"deposit_in",
		"mpesa_c2b",
		"mpesa_stk",
		"paypal_in",
		"bank_in"
	].includes(kind)) throw new Error("Invalid movement kind.");
	const amount = Math.round(input.amountCents);
	if (amount === 0) throw new Error("Amount cannot be zero.");
	const acc = await sql`select id, balance_cents from float_accounts where id = ${input.accountId} and active = true`;
	if (!acc[0]) throw new Error("Float account not found.");
	const next = num(acc[0].balance_cents) + amount;
	if (next < 0) throw new Error("Insufficient float balance for this operation.");
	const id = crypto.randomUUID();
	await sql`
    update float_accounts
    set balance_cents = ${next}, updated_at = now()
    where id = ${input.accountId}
  `;
	await sql`
    insert into float_ledger (id, account_id, kind, amount_cents, balance_after_cents, note, ref, actor_id)
    values (
      ${id}, ${input.accountId}, ${kind}, ${amount}, ${next},
      ${text(input.note).slice(0, 500)}, ${text(input.ref).slice(0, 120)}, ${text(input.actorId)}
    )
  `;
	return { balanceCents: next };
}
async function updateFloatAccountMeta(input) {
	const sql = await getSql();
	if (!(await sql`select id from float_accounts where id = ${input.id}`)[0]) throw new Error("Account not found.");
	if (input.label != null) await sql`update float_accounts set label = ${text(input.label).slice(0, 80)}, updated_at = now() where id = ${input.id}`;
	if (input.identifier != null) await sql`update float_accounts set identifier = ${text(input.identifier).slice(0, 120)}, updated_at = now() where id = ${input.id}`;
	if (input.currency != null) await sql`update float_accounts set currency = ${text(input.currency).slice(0, 8)}, updated_at = now() where id = ${input.id}`;
	if (input.lowThresholdCents != null) await sql`update float_accounts set low_threshold_cents = ${Math.max(0, Math.round(input.lowThresholdCents))}, updated_at = now() where id = ${input.id}`;
	if (input.notes != null) await sql`update float_accounts set notes = ${text(input.notes).slice(0, 500)}, updated_at = now() where id = ${input.id}`;
	if (input.active != null) await sql`update float_accounts set active = ${Boolean(input.active)}, updated_at = now() where id = ${input.id}`;
}
async function createFloatAccount(input) {
	const sql = await getSql();
	const kind = text(input.kind);
	if (![
		"mpesa_till",
		"mpesa_paybill",
		"mpesa_phone",
		"bank",
		"paypal",
		"usdt",
		"other"
	].includes(kind)) throw new Error("Invalid account kind.");
	const id = `float-${crypto.randomUUID().slice(0, 12)}`;
	await sql`
    insert into float_accounts (id, kind, label, identifier, currency, balance_cents, low_threshold_cents, sort_order)
    values (
      ${id}, ${kind}, ${text(input.label).slice(0, 80) || kind},
      ${text(input.identifier).slice(0, 120)},
      ${text(input.currency).slice(0, 8) || "KES"},
      0,
      ${Math.max(0, Math.round(input.lowThresholdCents || 0))},
      100
    )
  `;
	return id;
}
var floatAccountsFn_createServerFn_handler = createServerRpc({
	id: "fba512b834f0b0ff6dd77bc0efc094f9ad778b76fd1adbb781e4b92c4ffe4b79",
	name: "floatAccountsFn",
	filename: "src/lib/news/float.ts"
}, (opts) => floatAccountsFn.__executeServer(opts));
var floatAccountsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(floatAccountsFn_createServerFn_handler, async ({ context }) => {
	await requireAdmin(context.userId);
	return listFloatAccounts();
});
var floatLedgerFn_createServerFn_handler = createServerRpc({
	id: "3bb8ca336facc588e4e80f6555d5a109d8153a07fa985cadb19a65530c979bbf",
	name: "floatLedgerFn",
	filename: "src/lib/news/float.ts"
}, (opts) => floatLedgerFn.__executeServer(opts));
var floatLedgerFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => input).handler(floatLedgerFn_createServerFn_handler, async ({ context, data }) => {
	await requireAdmin(context.userId);
	return listFloatLedger(data?.accountId, data?.limit);
});
var floatTopupFn_createServerFn_handler = createServerRpc({
	id: "b8482c143dc67a769efb424fd5c20b440dfc2e1a129ca8a98960a20b844328aa",
	name: "floatTopupFn",
	filename: "src/lib/news/float.ts"
}, (opts) => floatTopupFn.__executeServer(opts));
var floatTopupFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(floatTopupFn_createServerFn_handler, async ({ context, data }) => {
	const userId = context.userId;
	await requireAdmin(userId);
	const amount = Math.round(data.amountCents);
	if (amount <= 0) throw new Error("Top-up amount must be positive.");
	return recordFloatMovement({
		accountId: data.accountId,
		kind: data.kind || "topup",
		amountCents: amount,
		note: data.note,
		ref: data.ref,
		actorId: userId
	});
});
var floatAdjustFn_createServerFn_handler = createServerRpc({
	id: "9306186deb506798e4ffe88261ace5aac60266e20e15993a9e34450525dae4fb",
	name: "floatAdjustFn",
	filename: "src/lib/news/float.ts"
}, (opts) => floatAdjustFn.__executeServer(opts));
var floatAdjustFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(floatAdjustFn_createServerFn_handler, async ({ context, data }) => {
	const userId = context.userId;
	await requireAdmin(userId);
	return recordFloatMovement({
		accountId: data.accountId,
		kind: data.kind || "adjustment",
		amountCents: Math.round(data.amountCents),
		note: data.note,
		ref: data.ref,
		actorId: userId
	});
});
var floatAccountMetaFn_createServerFn_handler = createServerRpc({
	id: "0c654ca6ad2bdb595e327932bcf52f46301b438f5896f6b368ca8321e133065c",
	name: "floatAccountMetaFn",
	filename: "src/lib/news/float.ts"
}, (opts) => floatAccountMetaFn.__executeServer(opts));
var floatAccountMetaFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(floatAccountMetaFn_createServerFn_handler, async ({ context, data }) => {
	await requireAdmin(context.userId);
	await updateFloatAccountMeta(data);
	return { ok: true };
});
var floatCreateAccountFn_createServerFn_handler = createServerRpc({
	id: "29b7b255fd77e39ae6f1bd0b1dd31b352df6b35cb45eeec6c4b09d9af4459742",
	name: "floatCreateAccountFn",
	filename: "src/lib/news/float.ts"
}, (opts) => floatCreateAccountFn.__executeServer(opts));
var floatCreateAccountFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(floatCreateAccountFn_createServerFn_handler, async ({ context, data }) => {
	await requireAdmin(context.userId);
	return { id: await createFloatAccount(data) };
});
//#endregion
export { floatAccountMetaFn_createServerFn_handler, floatAccountsFn_createServerFn_handler, floatAdjustFn_createServerFn_handler, floatCreateAccountFn_createServerFn_handler, floatLedgerFn_createServerFn_handler, floatTopupFn_createServerFn_handler };

//# sourceMappingURL=float-DFBz_IsK.js.map