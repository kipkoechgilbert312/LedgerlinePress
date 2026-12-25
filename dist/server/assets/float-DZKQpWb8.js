import { r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-CnqLOFf8.js";
import { t as createSsrRpc } from "./createSsrRpc-DDHr-Na6.js";
import { t as authMiddleware } from "./middleware-BafaKAkN.js";
//#region src/lib/news/float.ts
/**
* Newsroom float / receiving-account balances.
* Admin tops up any account; dashboard shows all balances and low-float alerts.
*/
var float_exports = /* @__PURE__ */ __exportAll({
	creditInboundDeposit: () => creditInboundDeposit,
	floatAccountMetaFn: () => floatAccountMetaFn,
	floatAccountsFn: () => floatAccountsFn,
	floatAdjustFn: () => floatAdjustFn,
	floatCreateAccountFn: () => floatCreateAccountFn,
	floatLedgerFn: () => floatLedgerFn,
	floatTopupFn: () => floatTopupFn,
	recordFloatMovement: () => recordFloatMovement,
	resolveMpesaFloatAccount: () => resolveMpesaFloatAccount,
	syncFloatIdentifiersFromSettings: () => syncFloatIdentifiersFromSettings
});
function text(v) {
	return v == null ? "" : String(v);
}
function num(v) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : 0;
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
/**
* Top up or adjust a float account.
* amountCents > 0 = money in (topup / sponsorship / claim)
* amountCents < 0 = money out (payout / fee / transfer)
*/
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
/**
* Credit a receiving account from an external payment (idempotent on source+ref).
* Returns null if this deposit was already recorded.
*/
async function creditInboundDeposit(input) {
	const sql = await getSql();
	const ref = text(input.externalRef).slice(0, 120);
	const source = text(input.source).slice(0, 40);
	const amount = Math.round(input.amountCents);
	if (!ref || amount <= 0) return null;
	try {
		if ((await sql`select id from inbound_deposits where source = ${source} and external_ref = ${ref} limit 1`)[0]) return {
			balanceCents: 0,
			duplicate: true
		};
	} catch {}
	const movementKind = {
		mpesa_c2b: "mpesa_c2b",
		mpesa_stk: "mpesa_stk",
		paypal: "paypal_in",
		bank_claim: "bank_in",
		manual: "deposit_in"
	}[source] || "deposit_in";
	try {
		await sql`
      insert into inbound_deposits (id, source, external_ref, account_id, amount_cents, currency, payer, detail)
      values (
        ${crypto.randomUUID()}, ${source}, ${ref}, ${input.accountId},
        ${amount}, ${text(input.currency || "KES").slice(0, 8)},
        ${text(input.payer).slice(0, 120)}, ${text(input.detail).slice(0, 500)}
      )
    `;
	} catch (e) {
		if (String(e?.message || e).toLowerCase().includes("unique") || String(e?.code) === "23505") return {
			balanceCents: 0,
			duplicate: true
		};
	}
	return {
		balanceCents: (await recordFloatMovement({
			accountId: input.accountId,
			kind: movementKind,
			amountCents: amount,
			note: text(input.detail).slice(0, 500) || `${source} deposit`,
			ref,
			actorId: text(input.actorId) || "system"
		})).balanceCents,
		duplicate: false
	};
}
/** Pick float account for M-Pesa shortcode / till / paybill from settings + float rows. */
async function resolveMpesaFloatAccount(shortcode) {
	const sql = await getSql();
	const code = text(shortcode).trim();
	if (code) {
		const byId = await sql`
      select id from float_accounts
      where active = true and identifier ilike ${"%" + code + "%"}
        and kind in ('mpesa_till', 'mpesa_paybill', 'mpesa_phone')
      order by sort_order limit 1
    `;
		if (byId[0]) return text(byId[0].id);
	}
	try {
		const s = await sql`select receiving_mpesa_till, receiving_mpesa_paybill from site_settings where id = 1`;
		const till = text(s[0]?.receiving_mpesa_till);
		const paybill = text(s[0]?.receiving_mpesa_paybill);
		if (code && till && code === till) return "float-mpesa-till";
		if (code && paybill && code === paybill) return "float-mpesa-paybill";
	} catch {}
	for (const id of [
		"float-mpesa-paybill",
		"float-mpesa-till",
		"float-mpesa-phone"
	]) if ((await sql`select id from float_accounts where id = ${id} and active = true`)[0]) return id;
	return text((await sql`select id from float_accounts where active = true and kind like 'mpesa%' order by sort_order limit 1`)[0]?.id) || "float-mpesa-paybill";
}
var floatAccountsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("fba512b834f0b0ff6dd77bc0efc094f9ad778b76fd1adbb781e4b92c4ffe4b79"));
var floatLedgerFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("3bb8ca336facc588e4e80f6555d5a109d8153a07fa985cadb19a65530c979bbf"));
var floatTopupFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("b8482c143dc67a769efb424fd5c20b440dfc2e1a129ca8a98960a20b844328aa"));
var floatAdjustFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("9306186deb506798e4ffe88261ace5aac60266e20e15993a9e34450525dae4fb"));
var floatAccountMetaFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("0c654ca6ad2bdb595e327932bcf52f46301b438f5896f6b368ca8321e133065c"));
var floatCreateAccountFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("29b7b255fd77e39ae6f1bd0b1dd31b352df6b35cb45eeec6c4b09d9af4459742"));
//#endregion
export { floatLedgerFn as a, floatCreateAccountFn as i, floatAccountsFn as n, floatTopupFn as o, floatAdjustFn as r, float_exports as s, floatAccountMetaFn as t };

//# sourceMappingURL=float-DZKQpWb8.js.map