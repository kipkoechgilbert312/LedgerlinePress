import { a as getSql } from "./db-BOmPPaE0.js";
import { t as ensureRuntimeSchema } from "./runtime-schema.server-KWVtcQEy.js";
//#region src/lib/news/reward-policy.server.ts
/**
* Reader reward policy: author and reader pools, funding, ad revenue, fraud holds and reports.
* Every rate and percentage is stored in site_settings and edited in Desk -> Reader earn.
*/
var text = (v) => v == null ? "" : String(v);
var num = (v) => Number(v) || 0;
/**
* Holds a reader's reward when they exceed the hourly limit, and flags the account for review
* (one open flag per account per day). Returns the message to show, or null to continue.
*/
async function fraudHold(sql, userId, settings) {
	const max = settings.maxCreditsPerHour;
	if (!max || max <= 0) return null;
	if (num((await sql`select count(*)::int as n from reader_earn_events where user_id = ${userId} and created_at > now() - interval '1 hour'`)[0]?.n) < max) return null;
	if (!(await sql`select 1 from reward_flags where user_id = ${userId} and status = 'open' and created_at > now() - interval '24 hours' limit 1`)[0]) await sql`insert into reward_flags (id, user_id, reason, status) values (${crypto.randomUUID()}, ${userId}, ${`More than ${max} rewards in one hour`}, 'open')`;
	return "Your reward is on hold while we review recent activity.";
}
/** Admin: adds funding, split between the reader and author pools by the configured percentage. */
async function fundPools(adminId, cents, note, kind) {
	try {
		await ensureRuntimeSchema();
	} catch (err) {
		console.error("[funding] schema check failed; continuing", err);
	}
	const sql = await getSql();
	const me = await sql`select role from profiles where user_id = ${adminId}`;
	if (!me[0] || !["admin", "super_admin"].includes(text(me[0].role))) throw new Error("Only admins can add funding.");
	const amt = Math.round(Number(cents) || 0);
	if (amt <= 0) throw new Error("Enter an amount above zero.");
	const s = await sql`select reader_pool_share_percent from site_settings where id = 1`;
	const readerPct = Math.min(100, Math.max(0, num(s[0]?.reader_pool_share_percent ?? 80)));
	const readerPart = Math.round(amt * readerPct / 100);
	const authorPart = amt - readerPart;
	const clean = String(note || "").slice(0, 160);
	const lines = [
		{
			a: "bank_cash",
			s: "debit",
			c: amt
		},
		{
			a: "reader_pool",
			s: "credit",
			c: readerPart
		},
		{
			a: "author_pool",
			s: "credit",
			c: authorPart
		}
	].filter((l) => l.c > 0);
	await sql.query(`select fin_post('deposit','admin_deposit',$1,$2,$3,$4::jsonb)`, [
		`${kind}:${crypto.randomUUID()}`,
		clean || "Reward pool funding",
		adminId,
		JSON.stringify(lines)
	]);
	for (const [who, part] of [["reader", readerPart], ["author", authorPart]]) if (part > 0) await sql`insert into reward_pool_ledger (id, kind, amount_cents, note) values (${crypto.randomUUID()}, ${`${kind}:${who}`}, ${part}, ${clean})`;
	return {
		ok: true,
		readerCents: readerPart,
		authorCents: authorPart
	};
}
/** Admin: allocates the configured share of net advertising revenue to the pools. */
async function allocateAdRevenue(adminId, netRevenueCents, periodNote) {
	await ensureRuntimeSchema();
	const s = await (await getSql())`select reader_ad_revenue_percent from site_settings where id = 1`;
	const pct = Math.min(100, Math.max(0, num(s[0]?.reader_ad_revenue_percent ?? 20)));
	const revenue = Math.round(Number(netRevenueCents) || 0);
	if (revenue <= 0) throw new Error("Enter the net advertising revenue for the period.");
	const amount = Math.floor(revenue * pct / 100);
	return {
		...await fundPools(adminId, amount, `Ad revenue ${pct}%: ${periodNote}`.slice(0, 160), "ad_revenue"),
		revenueCents: revenue,
		percent: pct,
		allocatedCents: amount
	};
}
/** Admin: pools, 30-day credits by action, open flags and funding by source. */
async function rewardFinancialReport() {
	await ensureRuntimeSchema();
	const sql = await getSql();
	const { getReaderEarnSettings } = await import("./reader-earn-Db9Y7f1V.js").then((n) => n.a);
	const live = await getReaderEarnSettings();
	const row = {
		reader_pool_funded_cents: live.poolFundedCents,
		reader_pool_paid_cents: live.poolPaidCents,
		author_pool_funded_cents: live.authorPoolFundedCents,
		author_pool_paid_cents: live.authorPoolPaidCents
	};
	const credits = await sql`
    select kind, count(*)::int as n, coalesce(sum(amount_cents), 0)::int as total
    from reader_earn_events where created_at > now() - interval '30 days' group by kind order by total desc
  `;
	const sources = await sql`select kind, coalesce(sum(amount_cents), 0)::int as total from reward_pool_ledger group by kind order by total desc`;
	const flags = await sql`select count(*)::int as n from reward_flags where status = 'open'`;
	return {
		reader: {
			fundedCents: num(row.reader_pool_funded_cents),
			paidCents: num(row.reader_pool_paid_cents)
		},
		author: {
			fundedCents: num(row.author_pool_funded_cents),
			paidCents: num(row.author_pool_paid_cents)
		},
		credits30d: credits.map((c) => ({
			kind: text(c.kind),
			count: num(c.n),
			totalCents: num(c.total)
		})),
		fundingBySource: sources.map((c) => ({
			kind: text(c.kind),
			totalCents: num(c.total)
		})),
		openFlags: num(flags[0]?.n)
	};
}
/** Admin: open fraud flags, newest first. */
async function listRewardFlags() {
	await ensureRuntimeSchema();
	return (await (await getSql())`
    select f.id, f.user_id, f.reason, f.created_at, coalesce(p.display_name, p.handle, 'Member') as name
    from reward_flags f left join profiles p on p.user_id = f.user_id
    where f.status = 'open' order by f.created_at desc limit 50
  `).map((r) => ({
		id: text(r.id),
		userId: text(r.user_id),
		name: text(r.name),
		reason: text(r.reason),
		createdAt: r.created_at ? new Date(r.created_at).toISOString() : ""
	}));
}
/** Admin: clears a flag after review. */
async function clearRewardFlag(adminId, flagId) {
	const sql = await getSql();
	const me = await sql`select role from profiles where user_id = ${adminId}`;
	if (!me[0] || !["admin", "super_admin"].includes(text(me[0].role))) throw new Error("Admins only.");
	await sql`update reward_flags set status = 'cleared' where id = ${String(flagId || "").slice(0, 80)}`;
	return { ok: true };
}
//#endregion
export { allocateAdRevenue, clearRewardFlag, fraudHold, fundPools, listRewardFlags, rewardFinancialReport };

//# sourceMappingURL=reward-policy.server-vQjtLX6o.js.map