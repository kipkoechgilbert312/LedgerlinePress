import { a as getSql } from "./db-dKBOLXm0.js";
import { randomBytes } from "node:crypto";
//#region src/lib/news/marketplace-pay.server.ts
/**
* Shared payment + marketplace fee for tips, paid DMs, shop, groups, invoices.
* Platform takes marketplace_fee_bps of each sale/tip (admin configurable).
*/
function text$1(v) {
	return v == null ? "" : String(v);
}
function num$1(v) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : 0;
}
function newId() {
	return randomBytes(12).toString("hex");
}
async function q$1(sql, params = []) {
	const anyDb = await getSql();
	if (typeof anyDb.unsafe === "function") return await anyDb.unsafe(sql, params);
	return await anyDb.query(sql, params);
}
async function resolvePayMethod(userId, requested) {
	const m = text$1(requested);
	if (m === "wallet" || m === "mpesa" || m === "pending" || m === "mark_paid") return m;
	try {
		const p = text$1((await q$1(`select coalesce(payment_method, 'mpesa') as m from profiles where user_id = $1 or id = $1 limit 1`, [userId]))[0]?.m);
		if (p === "wallet" || p === "mpesa") return p;
	} catch {}
	return "mpesa";
}
async function resolvePhone(userId, phone) {
	if (text$1(phone)) return text$1(phone).replace(/\s+/g, "");
	return text$1((await q$1(`select coalesce(payment_phone, mpesa_phone, phone, '') as phone
     from profiles where user_id = $1 or id = $1 limit 1`, [userId]).catch(() => []))[0]?.phone).replace(/\s+/g, "");
}
/**
* Collect payment from buyer. Returns status paid | pending_payment | pending.
* On paid wallet: debits buyer. On mpesa: STK push (caller stores checkout id).
*/
async function collectPayment(input) {
	const amount = Math.max(1, Math.round(input.amountCents));
	const payMethod = await resolvePayMethod(input.userId, input.payMethod);
	if (payMethod === "wallet") {
		if (num$1((await q$1(`select available_cents from user_wallets where user_id = $1`, [input.userId]).catch(() => []))[0]?.available_cents) < amount) throw new Error("Insufficient wallet balance. Choose M-Pesa instead.");
		await q$1(`update user_wallets set available_cents = available_cents - $2, updated_at = now() where user_id = $1`, [input.userId, amount]);
		return {
			status: "paid",
			payMethod,
			message: "Paid from wallet."
		};
	}
	if (payMethod === "mpesa") {
		const phone = await resolvePhone(input.userId, input.phone);
		if (!phone) throw new Error("Enter an M-Pesa phone number for the STK prompt.");
		const { getMpesaConfigFromSettings, stkPush } = await import("./mpesa-BNUmlvMD.js").then((n) => n.n);
		const cfg = await getMpesaConfigFromSettings();
		const amountKes = Math.max(1, Math.round(amount / 100));
		const base = process.env.SITE_URL || process.env.VITE_SITE_URL || process.env.BETTER_AUTH_URL || "";
		const callbackUrl = `${String(base).replace(/\/$/, "")}/api/mpesa/stk-callback`;
		const checkoutRequestId = text$1((await stkPush(cfg, phone, amountKes, input.accountRef.slice(0, 12), input.description.slice(0, 13), callbackUrl)).checkoutRequestId);
		if (!checkoutRequestId) throw new Error("M-Pesa STK failed. Try wallet or try again.");
		return {
			status: "pending_payment",
			payMethod,
			checkoutRequestId,
			phone,
			message: `M-Pesa prompt sent to ${phone}. Enter PIN to complete.`
		};
	}
	if (payMethod === "mark_paid") return {
		status: "paid",
		payMethod,
		message: "Marked paid."
	};
	return {
		status: "pending",
		payMethod: "pending",
		message: "Order pending. Complete payment; it activates after confirmation."
	};
}
/** Platform product sale (100% to platform, e.g. invoice sub, shop when no seller) */
async function recordPlatformSale(input) {
	try {
		const { recordPlatformTake } = await import("./platform-fee-tax.server-ChyXU0gK.js").then((n) => n.f);
		await recordPlatformTake({
			sourceType: input.sourceType,
			sourceId: input.sourceId,
			userId: input.userId,
			split: {
				grossCents: input.amountCents,
				feeCents: input.amountCents,
				taxCents: 0,
				netCents: 0,
				feeBps: 1e4,
				taxBps: 0
			},
			note: input.note
		});
	} catch {}
}
//#endregion
//#region src/lib/news/newsletter-tiers.server.ts
/**
* Premium newsletter tiers — daily brief, business, sports digests.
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
async function q(sql, params = []) {
	const anyDb = await getSql();
	if (typeof anyDb.unsafe === "function") return await anyDb.unsafe(sql, params);
	return await anyDb.query(sql, params);
}
function requireUser(context) {
	const userId = text(context.userId);
	if (!userId) throw new Error("Sign in required");
	return userId;
}
var STAFF = /* @__PURE__ */ new Set([
	"admin",
	"super_admin",
	"editor"
]);
async function requireStaff(userId) {
	const rows = await q(`select role from profiles where user_id = $1 or id = $1 limit 1`, [userId]);
	if (!STAFF.has(text(rows[0]?.role))) throw new Error("Staff only");
}
function mapPlan(r) {
	return {
		id: text(r.id),
		name: text(r.name),
		slug: text(r.slug),
		description: text(r.description),
		priceCents: num(r.price_cents),
		periodDays: num(r.period_days) || 30,
		currency: text(r.currency) || "KES",
		tier: text(r.tier) || "general",
		cadence: text(r.cadence) || "weekly"
	};
}
var listPremiumNewsletterPlans = async () => {
	return { plans: (await q(`select * from newsletter_plans where enabled = true order by sort_order, price_cents`).catch(() => [])).map(mapPlan) };
};
var subscribeNewsletterTierFn = async ({ data, context }) => {
	const userId = requireUser(context);
	const plans = await q(`select * from newsletter_plans where id = $1 and enabled = true`, [text(data.planId)]);
	if (!plans[0]) throw new Error("Plan not found");
	const plan = plans[0];
	const price = num(plan.price_cents);
	if (price <= 0) throw new Error("This plan is free — use the free signup form.");
	const subId = newId();
	const pay = await collectPayment({
		userId,
		amountCents: price,
		payMethod: data.payMethod,
		phone: data.phone,
		accountRef: `NL-${subId.slice(0, 8)}`,
		description: text(plan.name).slice(0, 13)
	});
	const starts = /* @__PURE__ */ new Date();
	const ends = new Date(starts.getTime() + (num(plan.period_days) || 30) * 864e5);
	const status = pay.status === "paid" ? "active" : "pending";
	const existing = await q(`select ends_at from newsletter_subscriptions
       where user_id = $1 and plan_id = $2 and status = 'active' and (ends_at is null or ends_at > now())
       order by ends_at desc nulls last limit 1`, [userId, text(plan.id)]).catch(() => []);
	let finalEnds = ends;
	if (existing[0]?.ends_at) {
		const e = new Date(String(existing[0].ends_at));
		if (e > starts) finalEnds = new Date(e.getTime() + (num(plan.period_days) || 30) * 864e5);
	}
	await q(`insert into newsletter_subscriptions
         (id, user_id, plan_id, status, starts_at, ends_at, payment_method, payment_ref)
       values ($1,$2,$3,$4,$5,$6,$7,$8)`, [
		subId,
		userId,
		text(plan.id),
		status,
		status === "active" ? starts.toISOString() : null,
		status === "active" ? finalEnds.toISOString() : null,
		pay.payMethod,
		pay.checkoutRequestId || ""
	]);
	if (status === "active") {
		await recordPlatformSale({
			userId,
			amountCents: price,
			sourceType: "newsletter_sub",
			sourceId: subId,
			note: text(plan.name)
		});
		try {
			const prof = await q(`select coalesce(newsletter_plan_ids, '[]') as ids from profiles where user_id = $1 or id = $1`, [userId]);
			let ids = [];
			try {
				ids = JSON.parse(text(prof[0]?.ids) || "[]");
			} catch {
				ids = [];
			}
			if (!ids.includes(text(plan.id))) ids.push(text(plan.id));
			await q(`update profiles set newsletter_plan_ids = $2 where user_id = $1 or id = $1`, [userId, JSON.stringify(ids)]);
		} catch {}
	}
	return {
		subscriptionId: subId,
		status: pay.status,
		message: pay.message,
		payment: pay,
		endsAt: status === "active" ? finalEnds.toISOString() : null
	};
};
var confirmNewsletterSubFn = async ({ data, context }) => {
	const userId = requireUser(context);
	const rows = await q(`select * from newsletter_subscriptions where id = $1`, [text(data.subscriptionId)]);
	if (!rows[0]) throw new Error("Not found");
	if (text(rows[0].user_id) !== userId) await requireStaff(userId);
	if (text(rows[0].status) === "active") return { ok: true };
	const plan = await q(`select period_days, name from newsletter_plans where id = $1`, [text(rows[0].plan_id)]);
	const days = num(plan[0]?.period_days) || 30;
	const ends = new Date(Date.now() + days * 864e5);
	await q(`update newsletter_subscriptions set status = 'active', starts_at = now(), ends_at = $2
       where id = $1`, [text(data.subscriptionId), ends.toISOString()]);
	await recordPlatformSale({
		userId: text(rows[0].user_id),
		amountCents: 0,
		sourceType: "newsletter_sub",
		sourceId: text(data.subscriptionId),
		note: text(plan[0]?.name) || "Newsletter"
	});
	return {
		ok: true,
		endsAt: ends.toISOString()
	};
};
var myNewsletterSubsFn = async ({ context }) => {
	return { subscriptions: (await q(`select s.*, p.name as plan_name, p.tier, p.slug as plan_slug
       from newsletter_subscriptions s
       left join newsletter_plans p on p.id = s.plan_id
       where s.user_id = $1
       order by s.created_at desc limit 20`, [requireUser(context)]).catch(() => [])).map((r) => ({
		id: text(r.id),
		planId: text(r.plan_id),
		planName: text(r.plan_name),
		tier: text(r.tier),
		slug: text(r.plan_slug),
		status: text(r.status),
		endsAt: text(r.ends_at)
	})) };
};
var listNewsletterIssuesFn = async ({ data }) => {
	const limit = Math.min(30, Math.max(1, num(data.limit) || 10));
	const tier = text(data.tier);
	let sql = `
      select id, title, slug, is_premium, tier, published_at
      from newsletter_issues
      where published_at is not null`;
	const params = [];
	if (tier) {
		sql += ` and tier = $1`;
		params.push(tier);
	}
	sql += ` order by published_at desc limit ${limit}`;
	return { issues: (await q(sql, params).catch(() => [])).map((r) => ({
		id: text(r.id),
		title: text(r.title),
		slug: text(r.slug),
		isPremium: flag(r.is_premium),
		tier: text(r.tier),
		publishedAt: text(r.published_at)
	})) };
};
var getNewsletterIssueFn = async ({ data, context }) => {
	const userId = requireUser(context);
	const rows = await q(`select * from newsletter_issues where slug = $1 limit 1`, [text(data.slug)]);
	if (!rows[0]) throw new Error("Issue not found");
	const issue = rows[0];
	if (flag(issue.is_premium)) {
		if (!(await q(`select s.id from newsletter_subscriptions s
         join newsletter_plans p on p.id = s.plan_id
         where s.user_id = $1 and s.status = 'active'
           and (s.ends_at is null or s.ends_at > now())
           and (p.tier = $2 or p.tier = 'general' or $2 = 'general')
         limit 1`, [userId, text(issue.tier) || "general"]).catch(() => []))[0]) try {
			await requireStaff(userId);
		} catch {
			throw new Error("Subscribe to this digest tier to read the full issue.");
		}
	}
	return { issue: {
		id: text(issue.id),
		title: text(issue.title),
		slug: text(issue.slug),
		bodyMd: text(issue.body_md),
		isPremium: flag(issue.is_premium),
		tier: text(issue.tier),
		publishedAt: text(issue.published_at)
	} };
};
var adminPublishNewsletterIssueFn = async ({ data, context }) => {
	await requireStaff(requireUser(context));
	const id = newId();
	const slug = text(data.slug) || text(data.title).toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 80) || id.slice(0, 8);
	await q(`insert into newsletter_issues (id, title, slug, body_md, is_premium, tier, published_at)
       values ($1,$2,$3,$4,$5,$6,now())
       on conflict (slug) do update set
         title = excluded.title,
         body_md = excluded.body_md,
         is_premium = excluded.is_premium,
         tier = excluded.tier,
         published_at = now()`, [
		id,
		text(data.title).slice(0, 200),
		slug,
		text(data.bodyMd).slice(0, 1e5),
		data.isPremium !== false,
		text(data.tier) || "general"
	]);
	return {
		id,
		slug
	};
};
//#endregion
export { adminPublishNewsletterIssueFn, confirmNewsletterSubFn, getNewsletterIssueFn, listNewsletterIssuesFn, listPremiumNewsletterPlans, listPremiumNewsletterPlans as listPremiumNewsletterPlansFn, myNewsletterSubsFn, subscribeNewsletterTierFn };

//# sourceMappingURL=newsletter-tiers.server-DwDywQKj.js.map