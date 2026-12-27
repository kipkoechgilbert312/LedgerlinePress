import { a as getSql } from "./db-D6pgub1F.js";
//#region src/lib/news/fin-ledger.server.ts
/**
* Phase 1 financial ledger: append-only, double-entry, one account per pool.
* - Every posting balances (debits = credits) and is recorded in one statement.
* - No account can go below zero.
* - Entries are never edited or deleted; corrections are reversing entries.
* - Amounts are integer cents. KES input is rounded down to cents.
*/
var ACCOUNTS = [
	{
		code: "bank_cash",
		name: "Bank and M-Pesa cash",
		normal: "debit"
	},
	{
		code: "reader_pool",
		name: "Reader rewards pool",
		normal: "credit"
	},
	{
		code: "author_pool",
		name: "Author rewards pool",
		normal: "credit"
	},
	{
		code: "operating",
		name: "Operating costs",
		normal: "credit"
	},
	{
		code: "float_fund",
		name: "Operating float",
		normal: "credit"
	},
	{
		code: "revenue_collected",
		name: "Collected revenue awaiting allocation",
		normal: "credit"
	},
	{
		code: "reward_reserved",
		name: "Rewards on hold (pending)",
		normal: "credit"
	},
	{
		code: "reward_payable",
		name: "Rewards approved, awaiting payment",
		normal: "credit"
	},
	{
		code: "campaign_escrow",
		name: "Advertiser campaign escrow",
		normal: "credit"
	},
	{
		code: "payout_reserved",
		name: "Payments requested, not yet sent",
		normal: "credit"
	}
];
/** Operating pools a transfer may move money between. Other moves are refused. */
var TRANSFERABLE = ["operating", "float_fund"];
var COMPLIANCE_AREAS = [
	"tax",
	"payout",
	"advertising"
];
var COMPLIANCE_BASIS = [
	"accountant",
	"lawyer",
	"admin_self_review"
];
var DEFAULTS = {
	split_reader_percent: "20",
	split_author_percent: "50",
	split_operating_percent: "30",
	holding_hours: "72",
	approval_threshold_cents: "5000000",
	refund_days: "30"
};
var rowsOf = (r) => Array.isArray(r) ? r : r?.rows ?? [];
var text = (v) => v == null ? "" : String(v);
var cleanText = (v, max) => text(v).replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
var ready = null;
/** Creates the tables, the append-only guard, the accounts and the settings. Runs once per process. */
function ensureFinance() {
	ready ??= (async () => {
		const sql = await getSql();
		await sql.query(`create table if not exists ledger_accounts (code text primary key, name text not null, normal_side text not null)`);
		await sql.query(`create table if not exists ledger_journal (id text primary key, entry_type text not null, source text not null, reference text not null unique, description text not null default '', created_by text not null, amount_cents bigint not null, currency text not null default 'KES', created_at timestamptz not null default now())`);
		await sql.query(`create table if not exists ledger_lines (id text primary key, journal_id text not null, account_code text not null, side text not null, amount_cents bigint not null)`);
		await sql.query(`create table if not exists fin_settings (key text primary key, value text not null)`);
		await sql.query(`create table if not exists fin_compliance (area text primary key, status text not null default 'unconfirmed', basis text not null default '', advisor_reference text not null default '', notes text not null default '', confirmed_by text not null default '', confirmed_name text not null default '', confirmed_at timestamptz)`);
		for (const area of COMPLIANCE_AREAS) await sql.query(`insert into fin_compliance (area) values ($1) on conflict (area) do nothing`, [area]);
		for (const a of ACCOUNTS) await sql.query(`insert into ledger_accounts (code, name, normal_side) values ($1, $2, $3) on conflict (code) do nothing`, [
			a.code,
			a.name,
			a.normal
		]);
		for (const [k, v] of Object.entries(DEFAULTS)) await sql.query(`insert into fin_settings (key, value) values ($1, $2) on conflict (key) do nothing`, [k, v]);
		try {
			await sql.query(`create or replace function fin_block_mutation() returns trigger language plpgsql as $$ begin raise exception 'Financial records are append-only. Post a reversing entry instead.'; end $$`);
			await sql.query(`drop trigger if exists fin_journal_no_change on ledger_journal`);
			await sql.query(`create trigger fin_journal_no_change before update or delete on ledger_journal for each row execute function fin_block_mutation()`);
			await sql.query(`drop trigger if exists fin_lines_no_change on ledger_lines`);
			await sql.query(`create trigger fin_lines_no_change before update or delete on ledger_lines for each row execute function fin_block_mutation()`);
		} catch (err) {
			console.error("[finance] append-only guard not installed", err);
		}
	})().catch((err) => {
		ready = null;
		throw err;
	});
	return ready;
}
async function balanceOf(sql, code) {
	const row = rowsOf(await sql.query(`select a.normal_side,
            coalesce(sum(case when l.side = 'debit' then l.amount_cents else 0 end), 0)::bigint as dr,
            coalesce(sum(case when l.side = 'credit' then l.amount_cents else 0 end), 0)::bigint as cr
     from ledger_accounts a left join ledger_lines l on l.account_code = a.code
     where a.code = $1 group by a.normal_side`, [code]))[0];
	if (!row) return 0;
	const dr = Number(row.dr) || 0;
	const cr = Number(row.cr) || 0;
	return text(row.normal_side) === "debit" ? dr - cr : cr - dr;
}
/** Posts one balanced entry atomically. Refuses anything that would overdraw an account. */
async function postEntry(input) {
	await ensureFinance();
	const ref = cleanText(input.reference, 120);
	if (!ref) throw new Error("Enter a transaction reference.");
	if (!input.lines.length) throw new Error("Nothing to record.");
	let debits = 0;
	let credits = 0;
	for (const l of input.lines) {
		if (!Number.isInteger(l.amount) || l.amount <= 0) throw new Error("Amounts must be whole cents above zero.");
		if (l.side === "debit") debits += l.amount;
		else credits += l.amount;
	}
	if (debits !== credits) throw new Error("The entry does not balance.");
	const sql = await getSql();
	const codes = [...new Set(input.lines.map((l) => l.account))];
	const rows = rowsOf(await sql.query(`select code, normal_side from ledger_accounts where code = any($1::text[])`, [codes]));
	if (rows.length !== codes.length) throw new Error("Unknown account.");
	const normal = new Map(rows.map((r) => [text(r.code), text(r.normal_side)]));
	const effect = /* @__PURE__ */ new Map();
	for (const l of input.lines) {
		const n = normal.get(l.account);
		const e = l.side === n ? l.amount : -l.amount;
		effect.set(l.account, (effect.get(l.account) || 0) + e);
	}
	for (const [code, e] of effect) if (e < 0) {
		if (await balanceOf(sql, code) + e < 0) throw new Error(`Not enough funds in ${code}. Nothing was posted.`);
	}
	const id = crypto.randomUUID();
	const params = [
		id,
		input.type,
		input.source,
		ref,
		cleanText(input.description, 300),
		input.adminId,
		debits
	];
	const valueRows = [];
	for (const l of input.lines) {
		const b = params.length;
		params.push(crypto.randomUUID(), l.account, l.side, l.amount);
		valueRows.push(`($${b + 1}, $${b + 2}, $${b + 3}, $${b + 4}::bigint)`);
	}
	if (!rowsOf(await sql.query(`with j as (
       insert into ledger_journal (id, entry_type, source, reference, description, created_by, amount_cents)
       values ($1, $2, $3, $4, $5, $6, $7::bigint)
       on conflict (reference) do nothing
       returning id
     )
     insert into ledger_lines (id, journal_id, account_code, side, amount_cents)
     select v.id, j.id, v.account, v.side, v.amount from j
     cross join (values ${valueRows.join(", ")}) as v(id, account, side, amount)
     returning journal_id`, params)).length) throw new Error(`This transaction was already recorded (reference ${ref}). Nothing was posted again.`);
	return { id };
}
/** Moves money from one account to another (the source must cover it). */
function movement(from, to, amount, normal) {
	const fromNormal = normal.get(from) || "credit";
	const toNormal = normal.get(to) || "credit";
	const opposite = (s) => s === "debit" ? "credit" : "debit";
	return [{
		account: from,
		side: opposite(fromNormal),
		amount
	}, {
		account: to,
		side: toNormal,
		amount
	}];
}
var NORMAL = new Map(ACCOUNTS.map((a) => [a.code, a.normal]));
async function requireAdmin(sql, adminId) {
	const row = rowsOf(await sql.query(`select role from profiles where user_id = $1`, [adminId]))[0];
	if (!row || !["admin", "super_admin"].includes(text(row.role))) throw new Error("Only admins can post financial entries.");
}
/** Admin deposit of real money: into a pool, the operating costs, or the operating float. */
async function recordDeposit(adminId, target, kes, reference, note) {
	await ensureFinance();
	await requireAdmin(await getSql(), adminId);
	if (![
		"reader_pool",
		"author_pool",
		"operating",
		"float_fund"
	].includes(target)) throw new Error("Choose where the money goes.");
	const cents = Math.floor(Number(kes) * 100);
	if (!cents || cents <= 0) throw new Error("Enter an amount above zero.");
	return postEntry({
		type: "deposit",
		source: "admin_deposit",
		reference: reference || `deposit-${Date.now()}`,
		description: note || `Deposit to ${target}`,
		adminId,
		lines: [{
			account: "bank_cash",
			side: "debit",
			amount: cents
		}, {
			account: target,
			side: "credit",
			amount: cents
		}]
	});
}
/** Records collected advertising (or other) revenue, before it is allocated. */
async function recordRevenue(adminId, kes, reference, note) {
	await ensureFinance();
	await requireAdmin(await getSql(), adminId);
	const cents = Math.floor(Number(kes) * 100);
	if (!cents || cents <= 0) throw new Error("Enter an amount above zero.");
	return postEntry({
		type: "revenue",
		source: "advertiser_revenue",
		reference,
		description: note || "Collected revenue",
		adminId,
		lines: [{
			account: "bank_cash",
			side: "debit",
			amount: cents
		}, {
			account: "revenue_collected",
			side: "credit",
			amount: cents
		}]
	});
}
/** Allocates collected revenue to the three pools. Rounding goes to operating costs. */
async function allocateRevenue(adminId, kes, reference) {
	await ensureFinance();
	await requireAdmin(await getSql(), adminId);
	const s = await getFinSettings();
	const cents = Math.floor(Number(kes) * 100);
	if (!cents || cents <= 0) throw new Error("Enter an amount above zero.");
	const reader = Math.floor(cents * s.split_reader_percent / 100);
	const author = Math.floor(cents * s.split_author_percent / 100);
	const operating = cents - reader - author;
	const lines = [];
	for (const [to, amt] of [
		["reader_pool", reader],
		["author_pool", author],
		["operating", operating]
	]) if (amt > 0) lines.push(...movement("revenue_collected", to, amt, NORMAL));
	return postEntry({
		type: "allocation",
		source: "revenue_allocation",
		reference,
		description: `Allocated ${s.split_reader_percent}% reader, ${s.split_author_percent}% author, ${s.split_operating_percent}% operating`,
		adminId,
		lines
	});
}
/** Moves money between the operating pools only. */
async function transferFunds(adminId, from, to, kes, reference) {
	await ensureFinance();
	await requireAdmin(await getSql(), adminId);
	if (!TRANSFERABLE.includes(from) || !TRANSFERABLE.includes(to) || from === to) throw new Error("Transfers are allowed only between operating costs and the operating float.");
	const cents = Math.floor(Number(kes) * 100);
	if (!cents || cents <= 0) throw new Error("Enter an amount above zero.");
	return postEntry({
		type: "transfer",
		source: "internal_transfer",
		reference,
		description: `Transfer ${from} to ${to}`,
		adminId,
		lines: movement(from, to, cents, NORMAL)
	});
}
async function getFinSettings() {
	await ensureFinance();
	const rows = await (await getSql()).query(`select key, value from fin_settings`);
	const map = { ...DEFAULTS };
	for (const r of rowsOf(rows)) map[text(r.key)] = text(r.value);
	const n = (k) => Number(map[k]) || 0;
	return {
		split_reader_percent: n("split_reader_percent"),
		split_author_percent: n("split_author_percent"),
		split_operating_percent: n("split_operating_percent"),
		holding_hours: n("holding_hours"),
		approval_threshold_cents: n("approval_threshold_cents"),
		refund_days: n("refund_days")
	};
}
/** Admin: change settings. The three revenue shares must add up to 100. */
async function saveFinSettings(adminId, patch) {
	await ensureFinance();
	const sql = await getSql();
	await requireAdmin(sql, adminId);
	const next = {
		...await getFinSettings(),
		...patch
	};
	for (const k of Object.keys(DEFAULTS)) {
		const v = Number(next[k]);
		if (!Number.isFinite(v) || v < 0) throw new Error(`Invalid value for ${k}.`);
	}
	if (next.split_reader_percent + next.split_author_percent + next.split_operating_percent !== 100) throw new Error("The three revenue shares must add up to 100%.");
	if (next.holding_hours > 720) throw new Error("The holding period can be at most 720 hours (30 days).");
	if (next.refund_days < 1 || next.refund_days > 365) throw new Error("Refund period must be between 1 and 365 days.");
	for (const k of Object.keys(DEFAULTS)) await sql.query(`insert into fin_settings (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value`, [k, String(Math.round(next[k]))]);
	return getFinSettings();
}
/** Balances of every account, plus totals for the admin dashboard. */
async function financialPosition() {
	await ensureFinance();
	const sql = await getSql();
	const accounts = [];
	for (const a of ACCOUNTS) accounts.push({
		code: a.code,
		name: a.name,
		balanceCents: await balanceOf(sql, a.code)
	});
	const dep = await sql.query(`select coalesce(sum(amount_cents), 0)::bigint as total from ledger_journal where source = 'admin_deposit'`);
	const rev = await sql.query(`select coalesce(sum(amount_cents), 0)::bigint as total from ledger_journal where source = 'advertiser_revenue'`);
	const alloc = await sql.query(`select coalesce(sum(amount_cents), 0)::bigint as total from ledger_journal where entry_type = 'allocation'`);
	const first = (r) => Number(rowsOf(r)[0]?.total) || 0;
	return {
		accounts,
		totals: {
			depositsCents: first(dep),
			revenueCents: first(rev),
			allocatedCents: first(alloc)
		},
		reservedCents: accounts.find((a) => a.code === "reward_reserved")?.balanceCents ?? 0,
		pendingPaymentsCents: accounts.find((a) => a.code === "payout_reserved")?.balanceCents ?? 0,
		completedPaymentsCents: first(await sql.query(`select coalesce(sum(amount_cents), 0)::bigint as total from ledger_journal where entry_type = 'payout'`))
	};
}
/** Recent journal entries with their lines, newest first. */
async function recentJournal(limit = 50) {
	await ensureFinance();
	return rowsOf(await (await getSql()).query(`select j.id, j.entry_type, j.source, j.reference, j.description, j.amount_cents, j.created_by, j.created_at,
            coalesce(json_agg(json_build_object('account', l.account_code, 'side', l.side, 'amount', l.amount_cents))
              filter (where l.id is not null), '[]') as lines
     from ledger_journal j left join ledger_lines l on l.journal_id = j.id
     group by j.id order by j.created_at desc limit $1`, [Math.min(200, Math.max(1, limit))])).map((x) => ({
		id: text(x.id),
		type: text(x.entry_type),
		source: text(x.source),
		reference: text(x.reference),
		description: text(x.description),
		amountCents: Number(x.amount_cents) || 0,
		by: text(x.created_by),
		at: x.created_at ? new Date(x.created_at).toISOString() : "",
		lines: Array.isArray(x.lines) ? x.lines : []
	}));
}
/** The three obligations and whether each one has been confirmed. */
async function getCompliance() {
	await ensureFinance();
	const rows = rowsOf(await (await getSql()).query(`select * from fin_compliance order by area`));
	const byArea = new Map(rows.map((r) => [text(r.area), r]));
	const items = COMPLIANCE_AREAS.map((area) => {
		const r = byArea.get(area) || {};
		return {
			area,
			status: text(r.status) === "confirmed" ? "confirmed" : "unconfirmed",
			basis: text(r.basis),
			advisorReference: text(r.advisor_reference),
			notes: text(r.notes),
			confirmedBy: text(r.confirmed_name),
			confirmedAt: r.confirmed_at ? new Date(r.confirmed_at).toISOString() : ""
		};
	});
	return {
		items,
		paymentsAllowed: items.every((i) => i.status === "confirmed")
	};
}
/**
* Records an admin's confirmation of one obligation. An advisor's reference is recorded when there
* is one. A self-review needs written notes. The record is a confirmation by the admin, not legal advice.
*/
async function confirmCompliance(adminId, area, basis, advisorReference, notes) {
	await ensureFinance();
	const sql = await getSql();
	await requireAdmin(sql, adminId);
	if (!COMPLIANCE_AREAS.includes(area)) throw new Error("Unknown obligation.");
	if (!COMPLIANCE_BASIS.includes(basis)) throw new Error("Choose who reviewed this obligation.");
	const ref = cleanText(advisorReference, 120);
	const note = cleanText(notes, 1e3);
	if ((basis === "accountant" || basis === "lawyer") && !ref) throw new Error("Enter the advisor's reference, for example the engagement or invoice number.");
	if (basis === "admin_self_review" && note.length < 40) throw new Error("For a self-review, write at least 40 characters explaining what you checked and why.");
	const name = text(rowsOf(await sql.query(`select coalesce(nullif(display_name, ''), handle, 'Admin') as name from profiles where user_id = $1`, [adminId]))[0]?.name) || "Admin";
	await sql.query(`update fin_compliance set status = 'confirmed', basis = $2, advisor_reference = $3, notes = $4,
       confirmed_by = $5, confirmed_name = $6, confirmed_at = now() where area = $1`, [
		area,
		basis,
		ref,
		note,
		adminId,
		name
	]);
	return getCompliance();
}
/** Withdraws a confirmation (for example, when the advice changes). Payments are blocked again. */
async function revokeCompliance(adminId, area, reason) {
	await ensureFinance();
	const sql = await getSql();
	await requireAdmin(sql, adminId);
	if (!COMPLIANCE_AREAS.includes(area)) throw new Error("Unknown obligation.");
	await sql.query(`update fin_compliance set status = 'unconfirmed', notes = $2, confirmed_at = now() where area = $1`, [area, cleanText("Withdrawn: " + reason, 1e3)]);
	return getCompliance();
}
//#endregion
export { allocateRevenue, confirmCompliance, financialPosition, getCompliance, getFinSettings, recentJournal, recordDeposit, recordRevenue, revokeCompliance, saveFinSettings, transferFunds };

//# sourceMappingURL=fin-ledger.server-EVRnz09K.js.map