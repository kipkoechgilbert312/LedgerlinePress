import { r as getDb } from "./db-dKBOLXm0.js";
import { getPaymentPolicy } from "./platform-payments.server-B5PPRkat.js";
//#region src/lib/news/partner-direct.server.ts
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
function isAdmin(ctx) {
	return ["admin", "super_admin"].includes(String(ctx?.user?.role || ""));
}
/** Active paid partner subscription within validity */
async function hasActivePartnerDirect(userId) {
	const p = await q1(`select partner_direct_until, allow_direct_receive from profiles where user_id = $1 or id = $1`, [userId]);
	if (!p?.allow_direct_receive) return false;
	const until = p?.partner_direct_until;
	if (!until) return !!await q1(`select 1 from partner_direct_subscriptions
       where user_id = $1 and status in ('paid','active')
         and valid_until is not null and valid_until > now()
       limit 1`, [userId]);
	return new Date(until).getTime() > Date.now();
}
async function getPartnerTermsFn() {
	const t = await q1(`select * from partner_terms where id = 1`).catch(() => null);
	const policy = await getPaymentPolicy();
	const caution = await q1(`select buyer_caution_md from platform_payment_policy where id = 1`).catch(() => null);
	return {
		terms: t,
		partnerFeeCents: Number(policy.partner_direct_fee_cents || 5e5),
		validityDays: Number(policy.partner_direct_validity_days || 30),
		requireApproval: policy.partner_require_admin_approval !== false,
		buyerCautionMd: caution?.buyer_caution_md || policy.buyer_caution_md || ""
	};
}
async function getBuyerCautionFn() {
	return { md: (await q1(`select buyer_caution_md from platform_payment_policy where id = 1`).catch(() => null))?.buyer_caution_md || "" };
}
/** Register as partner: pick activities + accept agreement */
async function submitPartnerAgreementFn(opts) {
	const data = opts?.data;
	const context = opts?.context;
	const userId = uid(context);
	if (!userId) throw new Error("Sign in required");
	const terms = await q1(`select version from partner_terms where id = 1`);
	if (data.termsVersion !== String(terms?.version || "1")) throw new Error("Accept the current LedgerlinePress partner agreement.");
	const id = crypto.randomUUID();
	await q(`insert into partner_agreements (id, user_id, activities_json, agreed_terms_version, statement, status)
       values ($1,$2,$3,$4,$5,'pending')`, [
		id,
		userId,
		JSON.stringify(data.activities || []),
		data.termsVersion,
		data.statement || ""
	]);
	return {
		ok: true,
		agreementId: id,
		message: "Agreement submitted. Pay the partner subscription, then LedgerlinePress will review and approve direct-receive."
	};
}
async function startPartnerDirectSubFn(opts) {
	const data = opts?.data;
	const context = opts?.context;
	const userId = uid(context);
	if (!userId) throw new Error("Sign in required");
	const policy = await getPaymentPolicy();
	const amount = Number(policy.partner_direct_fee_cents || 5e5);
	const id = crypto.randomUUID();
	await q(`insert into partner_direct_subscriptions (id, user_id, amount_cents, status, agreement_id)
       values ($1,$2,$3,'pending',$4)`, [
		id,
		userId,
		amount,
		data.agreementId || ""
	]);
	return {
		ok: true,
		subscriptionId: id,
		amountCents: amount,
		featureKey: "partner_direct_sub",
		message: "Pay LedgerlinePress the partner fee to unlock direct-receive after approval."
	};
}
async function activateDirectReceive(userId, days, agreementId) {
	await q(`update profiles set
       allow_direct_receive = true,
       direct_receive_terms_accepted_at = now(),
       partner_direct_until = now() + ($2 || ' days')::interval,
       partner_agreement_id = coalesce(nullif($3,''), partner_agreement_id)
     where user_id = $1 or id = $1`, [
		userId,
		String(days),
		agreementId
	]);
	await q(`update partner_direct_subscriptions set status = 'active'
     where user_id = $1 and status = 'paid'`, [userId]).catch(() => null);
	if (agreementId) await q(`update partner_agreements set status = 'approved', reviewed_at = now() where id = $1`, [agreementId]).catch(() => null);
}
async function adminReviewPartnerAgreementFn(opts) {
	const data = opts?.data;
	const context = opts?.context;
	if (!isAdmin(context)) throw new Error("LedgerlinePress staff only");
	const ag = await q1(`select * from partner_agreements where id = $1`, [data.agreementId]);
	if (!ag) throw new Error("Not found");
	const status = data.approve ? "approved" : "rejected";
	await q(`update partner_agreements set status=$2, admin_note=coalesce($3,''), reviewed_by=$4, reviewed_at=now() where id=$1`, [
		data.agreementId,
		status,
		data.note ?? "",
		uid(context)
	]);
	if (data.approve) {
		const policy = await getPaymentPolicy();
		const days = Number(policy.partner_direct_validity_days || 30);
		const sub = await q1(`select * from partner_direct_subscriptions
         where user_id = $1 and status in ('paid','active')
         order by created_at desc limit 1`, [ag.user_id]);
		if (!sub) throw new Error("Partner has not paid the subscription fee yet.");
		await activateDirectReceive(String(ag.user_id), days, data.agreementId);
		await q(`update partner_direct_subscriptions set status='active',
           valid_until = coalesce(valid_until, now() + ($2 || ' days')::interval)
         where id = $1`, [sub.id, String(days)]);
	}
	return { ok: true };
}
/** Publish personal pay details — only if active partner direct */
async function savePublicPayDetailsFn(opts) {
	const data = opts?.data;
	const context = opts?.context;
	const userId = uid(context);
	if (!userId) throw new Error("Sign in required");
	if (!await hasActivePartnerDirect(userId) && !isAdmin(context)) throw new Error("Publish personal till/phone only after paying the partner fee and LedgerlinePress approval. Use /wallet for withdraw destination instead.");
	await q(`update platform_payment_policy set allow_direct_receive_global = true where id = 1`).catch(() => null);
	await q(`update profiles set
         allow_direct_receive = true,
         public_pay_method = $2,
         public_pay_phone = coalesce($3, public_pay_phone),
         public_pay_till = coalesce($4, public_pay_till),
         public_pay_paybill = coalesce($5, public_pay_paybill),
         public_pay_account = coalesce($6, public_pay_account),
         public_pay_note = coalesce($7, public_pay_note)
       where user_id = $1 or id = $1`, [
		userId,
		data.method,
		data.phone ?? null,
		data.till ?? null,
		data.paybill ?? null,
		data.account ?? null,
		data.note ?? null
	]);
	return {
		ok: true,
		message: "Public payment details published for LedgerlinePress partner use. Buyers still see caution terms."
	};
}
async function listPendingPartnerAgreementsFn(opts) {
	const context = opts?.context;
	if (!isAdmin(context)) throw new Error("LedgerlinePress staff only");
	return q(`select a.*, p.display_name, p.email
       from partner_agreements a
       left join profiles p on p.user_id = a.user_id
       where a.status = 'pending'
       order by a.created_at desc limit 100`).catch(() => []);
}
async function adminPlatformWalletFn(opts) {
	const context = opts?.context;
	if (!isAdmin(context)) throw new Error("LedgerlinePress staff only");
	const bySource = await q(`select source, coalesce(sum(amount_cents),0)::int as total_cents, count(*)::int as n
       from platform_revenue_ledger
       group by source order by total_cents desc`).catch(() => []);
	const total = await q1(`select coalesce(sum(amount_cents),0)::int as total_cents from platform_revenue_ledger`).catch(() => ({ total_cents: 0 }));
	let floatBal = 0;
	try {
		const f = await q1(`select balance_cents from float_accounts where id = 'float-platform-revenue'`);
		floatBal = Number(f?.balance_cents || 0);
	} catch {}
	const receiveAccounts = await q(`select * from platform_receive_accounts where active = true order by sort_order`).catch(() => []);
	const recent = await q(`select * from platform_revenue_ledger order by created_at desc limit 50`).catch(() => []);
	const withdrawals = await q(`select * from platform_withdrawals order by created_at desc limit 20`).catch(() => []);
	return {
		totalCents: Number(total?.total_cents || 0),
		floatBalanceCents: floatBal,
		bySource,
		receiveAccounts,
		recent,
		withdrawals
	};
}
async function adminWithdrawPlatformFundsFn(opts) {
	const data = opts?.data;
	const context = opts?.context;
	if (!isAdmin(context)) throw new Error("LedgerlinePress staff only");
	const amount = Math.floor(Number(data.amountCents) || 0);
	if (amount < 1) throw new Error("Amount must be at least 1 cent.");
	let destSnap = "";
	if (data.destinationId) {
		const d = await q1(`select * from platform_payout_destinations where id = $1`, [data.destinationId]).catch(() => null);
		if (!d) {
			const r = await q1(`select * from platform_receive_accounts where id = $1`, [data.destinationId]);
			destSnap = JSON.stringify(r || {});
		} else destSnap = JSON.stringify(d);
	}
	try {
		const { recordFloatMovement } = await import("./float-V1b5yTNk.js").then((n) => n.s);
		await recordFloatMovement({
			accountId: "float-platform-revenue",
			kind: "debit",
			amountCents: amount,
			note: data.note || "Admin platform withdrawal",
			ref: crypto.randomUUID(),
			actorId: uid(context) || ""
		});
	} catch (e) {
		console.warn("[adminWithdrawPlatform]", e?.message);
	}
	const id = crypto.randomUUID();
	await q(`insert into platform_withdrawals (id, amount_cents, destination_id, destination_snapshot, status, note, actor_id)
       values ($1,$2,$3,$4,'completed',$5,$6)`, [
		id,
		amount,
		data.destinationId || "",
		destSnap,
		data.note || "Admin withdraw",
		uid(context)
	]).catch(async () => {
		await q(`insert into platform_withdrawals (id, amount_cents, destination_id, status, note, actor_id)
         values ($1,$2,$3,'completed',$4,$5)`, [
			id,
			amount,
			data.destinationId || "",
			data.note || "",
			uid(context)
		]);
	});
	return {
		ok: true,
		withdrawalId: id,
		message: "Platform withdrawal recorded."
	};
}
//#endregion
export { adminPlatformWalletFn, adminReviewPartnerAgreementFn, adminWithdrawPlatformFundsFn, getBuyerCautionFn, getPartnerTermsFn, hasActivePartnerDirect, listPendingPartnerAgreementsFn, savePublicPayDetailsFn, startPartnerDirectSubFn, submitPartnerAgreementFn };

//# sourceMappingURL=partner-direct.server-0Aypb3LN.js.map