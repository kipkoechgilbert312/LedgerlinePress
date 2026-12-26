import { r as getDb } from "./db-CQ_dS0bo.js";
//#region src/lib/news/service-offers.server.ts
async function q(sql, params = []) {
	const r = await (await getDb()).query(sql, params);
	return r?.rows ?? r ?? [];
}
function uid(ctx) {
	return ctx?.user?.id || ctx?.session?.userId || null;
}
async function adminListServiceOffersFn() {
	return {
		catalog: await q(`select * from service_offers_catalog order by sort_order, label`).catch(() => []),
		discounts: await q(`select * from service_discounts order by created_at desc limit 100`).catch(() => []),
		coupons: await q(`select * from service_coupons order by created_at desc limit 100`).catch(() => []),
		trials: await q(`select * from service_trials order by created_at desc limit 50`).catch(() => []),
		freeGrants: await q(`select * from service_free_grants order by created_at desc limit 50`).catch(() => [])
	};
}
async function adminUpsertCatalogPriceFn(opts) {
	const data = opts?.data;
	opts?.context;
	await q(`insert into service_offers_catalog (service_key, label, base_price_cents, enabled)
       values ($1, coalesce($2,$1), $3, coalesce($4,true))
       on conflict (service_key) do update set
         base_price_cents = $3,
         label = case when $2 is null or $2 = '' then service_offers_catalog.label else $2 end,
         enabled = coalesce($4, service_offers_catalog.enabled)`, [
		data.serviceKey,
		data.label || null,
		data.basePriceCents,
		data.enabled ?? null
	]);
	return { ok: true };
}
async function adminSaveDiscountFn(opts) {
	const data = opts?.data;
	const context = opts?.context;
	const id = data.id || crypto.randomUUID();
	const by = uid(context) || "admin";
	await q(`insert into service_discounts
       (id, service_key, name, discount_type, discount_value, starts_at, ends_at, active, stack_with_coupon, created_by)
       values ($1,$2,$3,$4,$5, coalesce($6::timestamptz, now()), $7::timestamptz, coalesce($8,true), coalesce($9,false), $10)
       on conflict (id) do update set
         service_key=$2, name=$3, discount_type=$4, discount_value=$5,
         starts_at=coalesce($6::timestamptz, service_discounts.starts_at),
         ends_at=$7::timestamptz, active=coalesce($8, service_discounts.active),
         stack_with_coupon=coalesce($9, service_discounts.stack_with_coupon),
         updated_at=now()`, [
		id,
		data.serviceKey,
		data.name || "",
		data.discountType,
		data.discountType === "free" ? 100 : data.discountValue,
		data.startsAt || null,
		data.endsAt || null,
		data.active ?? true,
		data.stackWithCoupon ?? false,
		by
	]);
	return {
		ok: true,
		id
	};
}
async function adminSaveCouponFn(opts) {
	const data = opts?.data;
	const context = opts?.context;
	const id = data.id || crypto.randomUUID();
	const code = String(data.code || "").trim().toUpperCase();
	if (!code) throw new Error("Coupon code required");
	await q(`insert into service_coupons
       (id, code, service_key, name, discount_type, discount_value, max_uses, per_user_limit,
        starts_at, ends_at, active, min_order_cents, created_by)
       values ($1,$2,$3,$4,$5,$6,$7,$8, coalesce($9::timestamptz, now()), $10::timestamptz, coalesce($11,true), $12, $13)
       on conflict (id) do update set
         code=$2, service_key=$3, name=$4, discount_type=$5, discount_value=$6,
         max_uses=$7, per_user_limit=$8, starts_at=coalesce($9::timestamptz, service_coupons.starts_at),
         ends_at=$10::timestamptz, active=coalesce($11, service_coupons.active), min_order_cents=$12`, [
		id,
		code,
		data.serviceKey || "",
		data.name || "",
		data.discountType,
		data.discountType === "free" ? 100 : data.discountValue,
		data.maxUses ?? 0,
		data.perUserLimit ?? 1,
		data.startsAt || null,
		data.endsAt || null,
		data.active ?? true,
		data.minOrderCents ?? 0,
		uid(context) || "admin"
	]);
	return {
		ok: true,
		id,
		code
	};
}
async function adminSaveTrialFn(opts) {
	const data = opts?.data;
	const context = opts?.context;
	const id = data.id || crypto.randomUUID();
	await q(`insert into service_trials
       (id, service_key, name, trial_days, active, starts_at, ends_at, max_starts, created_by)
       values ($1,$2,$3,$4, coalesce($5,true), coalesce($6::timestamptz, now()), $7::timestamptz, $8, $9)
       on conflict (id) do update set
         service_key=$2, name=$3, trial_days=$4, active=coalesce($5, service_trials.active),
         starts_at=coalesce($6::timestamptz, service_trials.starts_at), ends_at=$7::timestamptz, max_starts=$8`, [
		id,
		data.serviceKey,
		data.name || "",
		data.trialDays,
		data.active ?? true,
		data.startsAt || null,
		data.endsAt || null,
		data.maxStarts ?? 0,
		uid(context) || "admin"
	]);
	return {
		ok: true,
		id
	};
}
async function adminSaveFreeGrantFn(opts) {
	const data = opts?.data;
	const context = opts?.context;
	const id = data.id || crypto.randomUUID();
	await q(`insert into service_free_grants
       (id, service_key, user_id, name, starts_at, ends_at, active, created_by)
       values ($1,$2,$3,$4, coalesce($5::timestamptz, now()), $6::timestamptz, coalesce($7,true), $8)
       on conflict (id) do update set
         service_key=$2, user_id=$3, name=$4,
         starts_at=coalesce($5::timestamptz, service_free_grants.starts_at),
         ends_at=$6::timestamptz, active=coalesce($7, service_free_grants.active)`, [
		id,
		data.serviceKey,
		data.userId || "",
		data.name || "Free access",
		data.startsAt || null,
		data.endsAt || null,
		data.active ?? true,
		uid(context) || "admin"
	]);
	return {
		ok: true,
		id
	};
}
async function adminDeactivateOfferFn(opts) {
	const data = opts?.data;
	opts?.context;
	await q(`update ${data.kind === "discount" ? "service_discounts" : data.kind === "coupon" ? "service_coupons" : data.kind === "trial" ? "service_trials" : "service_free_grants"} set active = false where id = $1`, [data.id]);
	return { ok: true };
}
//#endregion
export { adminDeactivateOfferFn, adminListServiceOffersFn, adminSaveCouponFn, adminSaveDiscountFn, adminSaveFreeGrantFn, adminSaveTrialFn, adminUpsertCatalogPriceFn };

//# sourceMappingURL=service-offers.server-Dj-9PaVm.js.map