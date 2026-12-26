import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-RUbJNqVS.js";
import { t as authMiddleware } from "./middleware-2arGZ1M_.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/employer.ts?tss-serverfn-split
/**
* Employer premium dashboard, job expiry, applicant stats, auto shortlist/reject helpers.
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
async function getEmployerJobSettings() {
	const r = (await (await getSql())`
    select
      employer_premium_enabled, employer_premium_plans,
      job_default_expiry_days, job_near_expiry_days,
      auto_shortlist_enabled, auto_shortlist_min_score, auto_reject_below_score,
      auto_reject_email_enabled, auto_shortlist_email_enabled,
      reject_email_template, shortlist_email_template, currency
    from site_settings where id = 1
  `)[0] || {};
	let plans = [];
	try {
		plans = JSON.parse(String(r.employer_premium_plans || "[]"));
	} catch {
		plans = [];
	}
	if (!plans.length) plans = [
		{
			id: "month",
			label: "1 month",
			days: 30,
			priceCents: 5e5
		},
		{
			id: "quarter",
			label: "3 months",
			days: 90,
			priceCents: 12e5
		},
		{
			id: "year",
			label: "12 months",
			days: 365,
			priceCents: 4e6
		}
	];
	return {
		premiumEnabled: r.employer_premium_enabled === void 0 || r.employer_premium_enabled === null ? true : flag(r.employer_premium_enabled),
		plans,
		defaultExpiryDays: num(r.job_default_expiry_days) || 30,
		nearExpiryDays: num(r.job_near_expiry_days) || 7,
		autoShortlist: r.auto_shortlist_enabled === void 0 || r.auto_shortlist_enabled === null ? true : flag(r.auto_shortlist_enabled),
		shortlistMinScore: num(r.auto_shortlist_min_score) || 70,
		rejectBelowScore: num(r.auto_reject_below_score) || 65,
		rejectEmailEnabled: r.auto_reject_email_enabled === void 0 || r.auto_reject_email_enabled === null ? true : flag(r.auto_reject_email_enabled),
		shortlistEmailEnabled: r.auto_shortlist_email_enabled === void 0 || r.auto_shortlist_email_enabled === null ? true : flag(r.auto_shortlist_email_enabled),
		rejectTemplate: text(r.reject_email_template),
		shortlistTemplate: text(r.shortlist_email_template),
		currency: text(r.currency) || "KES"
	};
}
async function userHasEmployerPremium(userId) {
	const until = (await (await getSql())`
    select employer_premium_until from profiles where user_id = ${userId}
  `)[0]?.employer_premium_until;
	if (!until) return false;
	return new Date(String(until)).getTime() > Date.now();
}
async function expireStaleJobs() {
	return (await (await getSql())`
    update jobs
    set status = 'closed', updated_at = now()
    where status = 'published'
      and (
        (expires_at is not null and expires_at < now())
        or (deadline is not null and deadline < current_date)
      )
    returning id
  `).length;
}
async function listNearExpiryJobs(userId, isAdmin) {
	const sql = await getSql();
	const days = (await getEmployerJobSettings()).nearExpiryDays;
	if (isAdmin) return (await sql`
      select j.id, j.title, j.slug, j.expires_at, j.deadline, j.status, j.application_count,
             coalesce(nullif(p.company_name, ''), p.display_name, 'Company') as company_name
      from jobs j
      left join profiles p on p.user_id = j.company_id
      where j.status = 'published'
        and (
          (j.expires_at is not null and j.expires_at <= now() + (${days} || ' days')::interval)
          or (j.deadline is not null and j.deadline <= current_date + ${days})
        )
      order by coalesce(j.expires_at, j.deadline::timestamptz) asc
      limit 50
    `).map(mapNear);
	if (!userId) return [];
	return (await sql`
    select j.id, j.title, j.slug, j.expires_at, j.deadline, j.status, j.application_count,
           coalesce(nullif(p.company_name, ''), p.display_name, 'Company') as company_name
    from jobs j
    left join profiles p on p.user_id = j.company_id
    where j.status = 'published'
      and j.company_id = ${userId}
      and (
        (j.expires_at is not null and j.expires_at <= now() + (${days} || ' days')::interval)
        or (j.deadline is not null and j.deadline <= current_date + ${days})
      )
    order by coalesce(j.expires_at, j.deadline::timestamptz) asc
    limit 50
  `).map(mapNear);
}
function mapNear(r) {
	return {
		id: text(r.id),
		title: text(r.title),
		slug: text(r.slug),
		expiresAt: r.expires_at ? text(r.expires_at) : null,
		deadline: r.deadline ? text(r.deadline) : null,
		status: text(r.status),
		applicationCount: num(r.application_count),
		companyName: text(r.company_name)
	};
}
async function employerApplicantStats(userId, isAdmin) {
	const sql = await getSql();
	await expireStaleJobs();
	if (isAdmin) {
		const rows = await sql`
      select
        count(*)::int as total,
        count(*) filter (where status = 'shortlisted' or auto_decision = 'shortlisted')::int as shortlisted,
        count(*) filter (where status = 'rejected' or auto_decision = 'rejected')::int as rejected,
        count(*) filter (where status in ('applied', 'pending'))::int as pending
      from job_applications
    `;
		const near = await listNearExpiryJobs(null, true);
		return {
			...rows[0],
			nearExpiry: near,
			premium: true
		};
	}
	const premium = await userHasEmployerPremium(userId);
	const rows = await sql`
    select
      count(*)::int as total,
      count(*) filter (where a.status = 'shortlisted' or a.auto_decision = 'shortlisted')::int as shortlisted,
      count(*) filter (where a.status = 'rejected' or a.auto_decision = 'rejected')::int as rejected,
      count(*) filter (where a.status in ('applied', 'pending', 'submitted'))::int as pending
    from job_applications a
    join jobs j on j.id = a.job_id
    join profiles p on p.user_id = j.company_id
    where j.company_id = ${userId}
  `;
	const near = premium ? await listNearExpiryJobs(userId, false) : [];
	return {
		total: num(rows[0]?.total),
		shortlisted: num(rows[0]?.shortlisted),
		rejected: num(rows[0]?.rejected),
		pending: num(rows[0]?.pending),
		nearExpiry: near,
		premium
	};
}
async function activateEmployerPremium(userId, planId, paymentRef) {
	const sql = await getSql();
	const settings = await getEmployerJobSettings();
	const plan = settings.plans.find((p) => p.id === planId);
	if (!plan) throw new Error("Unknown plan.");
	const id = crypto.randomUUID();
	const starts = /* @__PURE__ */ new Date();
	new Date(starts.getTime() + plan.days * 864e5);
	const existing = await sql`select employer_premium_until from profiles where user_id = ${userId}`;
	let startFrom = starts;
	if (existing[0]?.employer_premium_until) {
		const cur = new Date(String(existing[0].employer_premium_until));
		if (cur.getTime() > Date.now()) startFrom = cur;
	}
	const endsAt = new Date(startFrom.getTime() + plan.days * 864e5);
	await sql`
    insert into employer_premium_orders (
      id, user_id, plan_id, plan_label, days, amount_cents, currency, status, payment_ref, starts_at, ends_at
    ) values (
      ${id}, ${userId}, ${plan.id}, ${plan.label}, ${plan.days}, ${plan.priceCents},
      ${settings.currency}, 'paid', ${paymentRef || ""}, ${starts.toISOString()}, ${endsAt.toISOString()}
    )
  `;
	await sql`
    update profiles set
      employer_premium_until = ${endsAt.toISOString()},
      employer_premium_plan = ${plan.id}
    where user_id = ${userId}
  `;
	return {
		endsAt: endsAt.toISOString(),
		plan
	};
}
var employerSettingsFn_createServerFn_handler = createServerRpc({
	id: "6c81f775a5d4200fecb9958d23f71ac111530bb4b7970b0711d6f541be63c36b",
	name: "employerSettingsFn",
	filename: "src/lib/news/employer.ts"
}, (opts) => employerSettingsFn.__executeServer(opts));
var employerSettingsFn = createServerFn({ method: "GET" }).handler(employerSettingsFn_createServerFn_handler, async () => {
	return await getEmployerJobSettings();
});
var employerStatsFn_createServerFn_handler = createServerRpc({
	id: "09ef9f7b6fb4043077cbd6a9ca8a922f339a8300dcab059c5044484736ba6d53",
	name: "employerStatsFn",
	filename: "src/lib/news/employer.ts"
}, (opts) => employerStatsFn.__executeServer(opts));
var employerStatsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(employerStatsFn_createServerFn_handler, async ({ context }) => {
	const sql = await getSql();
	const uid = context.userId;
	const rows = await sql`select role from profiles where user_id = ${uid}`;
	return employerApplicantStats(uid, String(rows[0]?.role) === "admin");
});
var purchaseEmployerPremiumFn_createServerFn_handler = createServerRpc({
	id: "32c3e4bfc038d9db1796a8a3f3b98ba4f34969f3241e76516be70ad016c9b0b9",
	name: "purchaseEmployerPremiumFn",
	filename: "src/lib/news/employer.ts"
}, (opts) => purchaseEmployerPremiumFn.__executeServer(opts));
var purchaseEmployerPremiumFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(purchaseEmployerPremiumFn_createServerFn_handler, async ({ context, data }) => {
	return activateEmployerPremium(context.userId, data.planId, data.paymentRef);
});
var expireJobsFn_createServerFn_handler = createServerRpc({
	id: "9a628aad38483af44e11b9cc454e32a868d2be2c9ea945613a93347ff68bce6b",
	name: "expireJobsFn",
	filename: "src/lib/news/employer.ts"
}, (opts) => expireJobsFn.__executeServer(opts));
var expireJobsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(expireJobsFn_createServerFn_handler, async ({ context }) => {
	const rows = await (await getSql())`select role from profiles where user_id = ${context.userId}`;
	if (String(rows[0]?.role) !== "admin") throw new Error("Admins only.");
	return { expired: await expireStaleJobs() };
});
//#endregion
export { employerSettingsFn_createServerFn_handler, employerStatsFn_createServerFn_handler, expireJobsFn_createServerFn_handler, purchaseEmployerPremiumFn_createServerFn_handler };

//# sourceMappingURL=employer-DHRJJpC7.js.map