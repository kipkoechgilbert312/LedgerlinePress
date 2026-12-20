/**
 * Specialist contributors (career advisers, football analysts, columnists, …).
 * Admin assigns roles, category limits, editor types, review mode, and earnings.
 */
import { getSql } from "@/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { CONTRIBUTOR_ROLE_IDS, isContributorRole } from "./staff";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function flag(v: unknown) {
  return v === true || v === "t" || v === "true" || v === 1;
}
function num(v: unknown) {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

export type ReviewMode = "queue" | "editor" | "admin" | "auto";

export type ContributorSettings = {
  userId: string;
  displayName: string;
  handle: string;
  email: string;
  role: string;
  status: string;
  specialtyLabel: string;
  categoryAllowlist: string[];
  allowedEditors: string[];
  reviewMode: ReviewMode;
  canAppearFront: boolean;
  earningsDisabled: boolean;
  storyCount: number;
  publishedCount: number;
  totalViews: number;
  totalShares: number;
  totalComments: number;
  totalLikes: number;
};

function parseJsonArray(raw: unknown): string[] {
  try {
    const v = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (!Array.isArray(v)) return [];
    return v.map((x) => String(x).trim()).filter(Boolean);
  } catch {
    return [];
  }
}

async function requireAdmin(userId: string) {
  const sql = await getSql();
  const rows = await sql`select role, status from profiles where user_id = ${userId}`;
  const role = text(rows[0]?.role);
  if (text(rows[0]?.status) === "blocked") throw new Error("Account disabled.");
  if (role !== "admin" && role !== "super_admin") throw new Error("Admins only.");
  return sql;
}

/** Settings used when a contributor writes a story. */
export async function getContributorPublishRules(userId: string): Promise<{
  categoryAllowlist: string[];
  allowedEditors: string[];
  reviewMode: ReviewMode;
  canAppearFront: boolean;
  earningsDisabled: boolean;
  role: string;
  isContributor: boolean;
}> {
  const sql = await getSql();
  const rows = await sql`
    select role, category_allowlist, allowed_editors, review_mode, can_appear_front, earnings_disabled
    from profiles where user_id = ${userId}
  `;
  const r = rows[0] || {};
  const role = text(r.role);
  const review = text(r.review_mode) as ReviewMode;
  return {
    role,
    isContributor: isContributorRole(role),
    categoryAllowlist: parseJsonArray(r.category_allowlist),
    allowedEditors: parseJsonArray(r.allowed_editors).length
      ? parseJsonArray(r.allowed_editors)
      : ["markdown", "richtext", "block"],
    reviewMode: ["queue", "editor", "admin", "auto"].includes(review) ? review : "queue",
    canAppearFront: r.can_appear_front === undefined || r.can_appear_front === null ? true : flag(r.can_appear_front),
    earningsDisabled: flag(r.earnings_disabled),
  };
}

export async function listContributors(): Promise<ContributorSettings[]> {
  const sql = await getSql();
  const roles = [...CONTRIBUTOR_ROLE_IDS];
  const rows = await sql`
    select p.user_id, p.display_name, p.handle, p.role, p.status, p.specialty_label,
           p.category_allowlist, p.allowed_editors, p.review_mode, p.can_appear_front, p.earnings_disabled,
           coalesce(u.email, '') as email,
           (select count(*)::int from articles a where a.author_id = p.user_id) as story_count,
           (select count(*)::int from articles a where a.author_id = p.user_id and a.status = 'published') as published_count,
           (select coalesce(sum(a.views),0)::int from articles a where a.author_id = p.user_id) as total_views,
           (select coalesce(sum(a.shares),0)::int from articles a where a.author_id = p.user_id) as total_shares,
           (select count(*)::int from comments c join articles a on a.id = c.article_id where a.author_id = p.user_id and c.status = 'visible') as total_comments,
           (select count(*)::int from likes l join articles a on a.id = l.article_id where a.author_id = p.user_id) as total_likes
    from profiles p
    left join "user" u on u.id = p.user_id
    where p.role = any(${roles})
    order by p.display_name asc
  `;
  return rows.map((r: Record<string, any>) => ({
    userId: text(r.user_id),
    displayName: text(r.display_name),
    handle: text(r.handle),
    email: text(r.email),
    role: text(r.role),
    status: text(r.status),
    specialtyLabel: text(r.specialty_label),
    categoryAllowlist: parseJsonArray(r.category_allowlist),
    allowedEditors: parseJsonArray(r.allowed_editors),
    reviewMode: (["queue", "editor", "admin", "auto"].includes(text(r.review_mode))
      ? text(r.review_mode)
      : "queue") as ReviewMode,
    canAppearFront: r.can_appear_front === undefined || r.can_appear_front === null ? true : flag(r.can_appear_front),
    earningsDisabled: flag(r.earnings_disabled),
    storyCount: num(r.story_count),
    publishedCount: num(r.published_count),
    totalViews: num(r.total_views),
    totalShares: num(r.total_shares),
    totalComments: num(r.total_comments),
    totalLikes: num(r.total_likes),
  }));
}

export async function saveContributorSettings(input: {
  targetId: string;
  role: string;
  status: string;
  specialtyLabel: string;
  categoryAllowlist: string[];
  allowedEditors: string[];
  reviewMode: string;
  canAppearFront: boolean;
  earningsDisabled: boolean;
}): Promise<string> {
  const sql = await getSql();
  if (![...CONTRIBUTOR_ROLE_IDS, "author", "subscriber"].includes(input.role)) {
    throw new Error("Invalid contributor role.");
  }
  if (input.status !== "active" && input.status !== "blocked") throw new Error("Invalid status.");
  const mode = ["queue", "editor", "admin", "auto"].includes(input.reviewMode) ? input.reviewMode : "queue";
  const editors = (input.allowedEditors || []).filter((e) =>
    ["markdown", "richtext", "block"].includes(e),
  );
  const cats = (input.categoryAllowlist || []).map((c) => String(c).trim().toLowerCase()).filter(Boolean);

  await sql`
    update profiles set
      role = ${input.role},
      status = ${input.status},
      specialty_label = ${input.specialtyLabel.slice(0, 80)},
      category_allowlist = ${JSON.stringify(cats)}::jsonb,
      allowed_editors = ${JSON.stringify(editors.length ? editors : ["markdown"])}::jsonb,
      review_mode = ${mode},
      can_appear_front = ${Boolean(input.canAppearFront)},
      earnings_disabled = ${Boolean(input.earningsDisabled)},
      application_status = case when ${input.role} = 'subscriber' then application_status else 'approved' end
    where user_id = ${input.targetId}
  `;
  return "Contributor settings saved.";
}

/** Per-article performance for the logged-in contributor. */
export async function myContentPerformance(userId: string) {
  const sql = await getSql();
  const rows = await sql`
    select a.id, a.title, a.slug, a.category, a.status,
           a.views, a.shares,
           (select count(*)::int from likes l where l.article_id = a.id) as likes,
           (select count(*)::int from comments c where c.article_id = a.id and c.status = 'visible') as comments,
           to_char(coalesce(a.published_at, a.created_at) at time zone 'UTC', 'YYYY-MM-DD') as published_on
    from articles a
    where a.author_id = ${userId}
    order by coalesce(a.published_at, a.created_at) desc
    limit 50
  `;
  return rows.map((r: Record<string, any>) => ({
    id: text(r.id),
    title: text(r.title),
    slug: text(r.slug),
    category: text(r.category),
    status: text(r.status),
    views: num(r.views),
    shares: num(r.shares),
    likes: num(r.likes),
    comments: num(r.comments),
    publishedOn: text(r.published_on),
  }));
}

// ── Server functions ───────────────────────────────────────────────

export const listContributorsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin((context as any).userId);
    return listContributors();
  });

export const saveContributorSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: {
    targetId: string;
    role: string;
    status: string;
    specialtyLabel: string;
    categoryAllowlist: string[];
    allowedEditors: string[];
    reviewMode: string;
    canAppearFront: boolean;
    earningsDisabled: boolean;
  }) => input)
  .handler(async ({ context, data }) => {
    await requireAdmin((context as any).userId);
    return saveContributorSettings(data);
  });

export const myPublishRulesFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => getContributorPublishRules((context as any).userId));

export const myContentPerformanceFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => myContentPerformance((context as any).userId));
