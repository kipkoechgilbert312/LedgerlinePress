/**
 * Community Reporter administration: applicants, reporters, submissions, rewards.
 * Server-only. Callers must be staff (admin, super admin, editor) or an active
 * page manager for the community reporters page.
 */
import { getSql } from "@/lib/db";

const text = (v: unknown) => (v == null ? "" : String(v));
const int = (v: unknown) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.trunc(n) : 0;
};
const like = (q?: string) => (q && q.trim() ? `%${q.trim().toLowerCase()}%` : null);

async function requireReporterAdmin(userId: string): Promise<string> {
  if (!userId) throw new Error("Sign in required.");
  const sql = await getSql();
  const roles = await sql`select role from profiles where user_id = ${userId} limit 1`;
  const role = text((roles[0] as any)?.role).toLowerCase();
  if (["admin", "super_admin", "editor"].includes(role)) return userId;
  const managers = await sql`
    select 1 from page_managers where user_id = ${userId} and page_key = 'community_reporters' and active = true limit 1`;
  if (managers[0]) return userId;
  throw new Error("Not allowed to manage community reporters.");
}

async function audit(actor: string, action: string, target: string, summary: string) {
  const sql = await getSql();
  await sql`
    insert into affiliate_audit_log (id, actor_user_id, action, target_type, target_id, after_summary)
    values (${crypto.randomUUID()}, ${actor}, ${action}, 'community_reporter', ${target}, ${summary.slice(0, 500)})`.catch(
    () => null,
  );
}

export async function reporterOverview(userId: string) {
  await requireReporterAdmin(userId);
  const sql = await getSql();
  const [applicants, approved, suspended, subs, rewards] = await Promise.all([
    sql`select count(*)::int as n from profiles where community_reporter = true and community_reporter_approved = false and community_reporter_suspended = false`,
    sql`select count(*)::int as n from profiles where community_reporter = true and community_reporter_approved = true and community_reporter_suspended = false`,
    sql`select count(*)::int as n from profiles where community_reporter_suspended = true`,
    sql`select status, count(*)::int as n from community_reporter_submissions group by status`,
    sql`select coalesce(sum(reward_cents), 0)::bigint as total from community_reporter_submissions where reward_status = 'pending' and reward_cents > 0`,
  ]);
  return {
    applicants: int((applicants[0] as any)?.n),
    approved: int((approved[0] as any)?.n),
    suspended: int((suspended[0] as any)?.n),
    submissionsByStatus: (subs as any[]).map((r) => ({ status: text(r.status), count: int(r.n) })),
    pendingRewardCents: int((rewards[0] as any)?.total),
  };
}

export async function reporterDirectory(userId: string, opts: { filter?: string; q?: string } = {}) {
  await requireReporterAdmin(userId);
  const sql = await getSql();
  const filter = opts.filter || "all";
  const term = like(opts.q);
  const rows = await sql`
    select p.user_id, p.display_name, p.handle, p.community_reporter, p.community_reporter_approved,
           p.community_reporter_suspended, p.community_reporter_suspended_reason, p.community_reporter_at,
           (select count(*)::int from community_reporter_submissions s where s.user_id = p.user_id) as submissions,
           (select count(*)::int from community_reporter_submissions s where s.user_id = p.user_id and s.status = 'published') as published,
           (select coalesce(sum(s.reward_cents), 0)::bigint from community_reporter_submissions s
              where s.user_id = p.user_id and s.reward_status = 'pending') as pending_reward,
           (select coalesce(sum(s.reward_cents), 0)::bigint from community_reporter_submissions s
              where s.user_id = p.user_id and s.reward_status = 'paid') as paid_reward
    from profiles p
    where p.community_reporter = true
      and (${filter}::text = 'all'
           or (${filter}::text = 'applicants' and p.community_reporter_approved = false and p.community_reporter_suspended = false)
           or (${filter}::text = 'approved' and p.community_reporter_approved = true and p.community_reporter_suspended = false)
           or (${filter}::text = 'suspended' and p.community_reporter_suspended = true))
      and (${term}::text is null or lower(p.display_name) like ${term} or lower(coalesce(p.handle, '')) like ${term})
    order by p.community_reporter_at desc nulls last
    limit 300`;
  return rows.map((r: any) => ({
    userId: text(r.user_id),
    displayName: text(r.display_name),
    handle: text(r.handle),
    approved: r.community_reporter_approved === true,
    suspended: r.community_reporter_suspended === true,
    suspendedReason: text(r.community_reporter_suspended_reason),
    since: r.community_reporter_at ? String(r.community_reporter_at) : null,
    submissions: int(r.submissions),
    published: int(r.published),
    pendingRewardCents: int(r.pending_reward),
    paidRewardCents: int(r.paid_reward),
  }));
}

export async function reporterAction(
  userId: string,
  target: string,
  action: "approve" | "reject" | "suspend" | "reinstate" | "revoke",
  reason = "",
) {
  await requireReporterAdmin(userId);
  const sql = await getSql();
  const why = reason.trim().slice(0, 300);
  if (action === "approve") {
    await sql`update profiles set community_reporter_approved = true, community_reporter_at = coalesce(community_reporter_at, now()),
      community_reporter_suspended = false, community_reporter_suspended_reason = '' where user_id = ${target}`;
  } else if (action === "reject") {
    if (why.length < 3) throw new Error("Give a reason for rejecting this application.");
    await sql`update profiles set community_reporter = false, community_reporter_approved = false where user_id = ${target}`;
  } else if (action === "suspend") {
    if (why.length < 3) throw new Error("Give a reason for suspending this reporter.");
    await sql`update profiles set community_reporter_suspended = true, community_reporter_suspended_reason = ${why} where user_id = ${target}`;
  } else if (action === "reinstate") {
    await sql`update profiles set community_reporter_suspended = false, community_reporter_suspended_reason = '' where user_id = ${target}`;
  } else if (action === "revoke") {
    if (why.length < 3) throw new Error("Give a reason for revoking reporter status.");
    await sql`update profiles set community_reporter = false, community_reporter_approved = false,
      community_reporter_suspended = false where user_id = ${target}`;
    await sql`update community_reporter_submissions set status = 'rejected', admin_note = ${why}
      where user_id = ${target} and status in ('pending','approved')`;
  } else {
    throw new Error("Unknown action.");
  }
  await audit(userId, `reporter.${action}`, target, why || action);
  return { ok: true };
}

export async function reporterSubmissions(userId: string, opts: { status?: string; q?: string } = {}) {
  await requireReporterAdmin(userId);
  const sql = await getSql();
  const status = opts.status || null;
  const term = like(opts.q);
  const rows = await sql`
    select s.id, s.user_id, s.title, s.body, s.category, s.location_name, s.media_urls, s.consent_given,
           s.status, s.admin_note, s.featured, s.reward_cents, s.reward_status, s.payout_ref,
           s.created_at, s.published_at, p.display_name
    from community_reporter_submissions s
    left join profiles p on p.user_id = s.user_id
    where (${status}::text is null or s.status = ${status})
      and (${term}::text is null or lower(s.title) like ${term} or lower(coalesce(p.display_name, '')) like ${term})
    order by (s.status = 'pending') desc, s.created_at desc
    limit 300`;
  return rows.map((r: any) => ({
    id: text(r.id),
    userId: text(r.user_id),
    displayName: text(r.display_name),
    title: text(r.title),
    body: text(r.body).slice(0, 600),
    category: text(r.category),
    location: text(r.location_name),
    mediaCount: (() => {
      try {
        return Array.isArray(JSON.parse(text(r.media_urls) || "[]")) ? JSON.parse(text(r.media_urls)).length : 0;
      } catch {
        return 0;
      }
    })(),
    consentGiven: r.consent_given === true,
    status: text(r.status),
    adminNote: text(r.admin_note),
    featured: r.featured === true,
    rewardCents: int(r.reward_cents),
    rewardStatus: text(r.reward_status),
    payoutRef: text(r.payout_ref),
    createdAt: String(r.created_at),
    publishedAt: r.published_at ? String(r.published_at) : null,
  }));
}

export async function moderateSubmission(
  userId: string,
  id: string,
  action: "publish" | "reject" | "revise" | "feature" | "unfeature" | "set_reward",
  opts: { note?: string; rewardCents?: number } = {},
) {
  await requireReporterAdmin(userId);
  const sql = await getSql();
  const note = (opts.note || "").trim().slice(0, 500);
  const found = await sql`select id, user_id, consent_given, status from community_reporter_submissions where id = ${id} limit 1`;
  const s: any = found[0];
  if (!s) throw new Error("Submission not found.");
  if (action === "publish") {
    if (s.consent_given !== true) throw new Error("This submission has no consent confirmation, so it cannot be published.");
    await sql`update community_reporter_submissions set status = 'published', admin_note = ${note}, published_at = coalesce(published_at, now()),
      reviewed_by = ${userId}, reviewed_at = now(), updated_at = now() where id = ${id}`;
    await sql`update profiles set community_reporter = true, community_reporter_approved = true,
      community_reporter_at = coalesce(community_reporter_at, now()) where user_id = ${s.user_id}`;
    // Show the published story as a community update too. One row per submission, so re-publishing is harmless.
    await sql`insert into social_posts (id, user_id, body, image_url, category, status, is_community_update,
        community_category_id, community_kind, source_submission_id, created_at, updated_at)
      values (${'rs-' + id}, ${s.user_id}, ${String(s.title || '') + '\n\n' + String(s.body || '')}, '', 'reporter', 'published', true,
        'reporter-stories', 'reporter', ${id}, now(), now())
      on conflict (source_submission_id) do nothing`;
  } else if (action === "reject") {
    if (note.length < 3) throw new Error("Give a reason for rejecting this submission.");
    await sql`update community_reporter_submissions set status = 'rejected', admin_note = ${note}, reviewed_by = ${userId}, reviewed_at = now(), updated_at = now() where id = ${id}`;
  } else if (action === "revise") {
    if (note.length < 3) throw new Error("Tell the reporter what to change.");
    await sql`update community_reporter_submissions set status = 'pending', admin_note = ${note}, reviewed_by = ${userId}, reviewed_at = now(), updated_at = now() where id = ${id}`;
  } else if (action === "feature") {
    await sql`update community_reporter_submissions set featured = true where id = ${id}`;
  } else if (action === "unfeature") {
    await sql`update community_reporter_submissions set featured = false where id = ${id}`;
  } else if (action === "set_reward") {
    const cents = Math.max(0, int(opts.rewardCents));
    await sql`update community_reporter_submissions set reward_cents = ${cents},
      reward_status = case when ${cents} > 0 and reward_status = 'none' then 'pending' else reward_status end,
      updated_at = now() where id = ${id}`;
  } else {
    throw new Error("Unknown action.");
  }
  await audit(userId, `submission.${action}`, id, note || action);
  return { ok: true };
}

export async function markRewardPaid(userId: string, id: string, ref: string) {
  await requireReporterAdmin(userId);
  const reference = ref.trim().slice(0, 120);
  if (reference.length < 3) throw new Error("Enter the payment reference.");
  const sql = await getSql();
  const rows = await sql`
    update community_reporter_submissions set reward_status = 'paid', reward_paid_at = now(), payout_ref = ${reference}, updated_at = now()
    where id = ${id} and reward_status = 'pending' and reward_cents > 0 returning id`;
  if (!rows[0]) throw new Error("This reward is not waiting for payment.");
  await audit(userId, "reward.paid", id, reference);
  return { ok: true };
}

export async function assertReporterNotSuspended(userId: string) {
  const sql = await getSql();
  const rows = await sql`select community_reporter_suspended, community_reporter_suspended_reason from profiles where user_id = ${userId} limit 1`;
  if ((rows[0] as any)?.community_reporter_suspended === true) {
    const why = text((rows[0] as any)?.community_reporter_suspended_reason);
    throw new Error(`Your community reporter account is suspended${why ? `: ${why}` : "."}`);
  }
}
