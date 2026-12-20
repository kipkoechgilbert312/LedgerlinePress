/**
 * Admin-configured daily article submission limit for authors.
 * 0 or null = unlimited. Staff (admin/editor) are never limited.
 */
import { getSql } from "@/lib/db";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function num(v: unknown) {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

const STAFF = new Set(["admin", "super_admin", "editor", "moderator"]);

export async function ensureAuthorDailyLimitColumn() {
  const sql = await getSql();
  try {
    await (sql as any)`
      alter table site_settings
      add column if not exists author_daily_article_limit int not null default 0
    `;
  } catch {
    /* column may already exist or driver differs */
    try {
      await (sql as any).unsafe?.(
        "alter table site_settings add column if not exists author_daily_article_limit int not null default 0",
      );
    } catch {
      /* */
    }
  }
}

export async function getAuthorDailyArticleLimit(): Promise<number> {
  try {
    await ensureAuthorDailyLimitColumn();
    const sql = await getSql();
    const rows = await (sql as any)`
      select author_daily_article_limit from site_settings where id = 1 limit 1
    `;
    const n = num(rows?.[0]?.author_daily_article_limit);
    return n < 0 ? 0 : Math.floor(n);
  } catch {
    return 0;
  }
}

/**
 * Count author's article submissions created today (UTC date boundary is fine for ops;
 * uses server DB `current_date`).
 */
export async function countAuthorArticlesToday(userId: string): Promise<number> {
  const sql = await getSql();
  try {
    const rows = await (sql as any)`
      select count(*)::int as n from articles
      where author_id = ${userId}
        and created_at::date = current_date
        and coalesce(status, '') <> 'deleted'
    `;
    return num(rows?.[0]?.n);
  } catch {
    try {
      const rows = await (sql as any)`
        select count(*)::int as n from articles
        where author_id = ${userId}
          and created_at >= date_trunc('day', now())
      `;
      return num(rows?.[0]?.n);
    } catch {
      return 0;
    }
  }
}

export async function assertAuthorDailyLimit(userId: string): Promise<{
  limit: number;
  used: number;
  remaining: number | null;
}> {
  const sql = await getSql();
  let role = "author";
  try {
    const rows = await (sql as any)`select role from profiles where user_id = ${userId} limit 1`;
    role = text(rows?.[0]?.role).toLowerCase() || "author";
  } catch {
    /* */
  }
  if (STAFF.has(role)) {
    return { limit: 0, used: 0, remaining: null };
  }

  const limit = await getAuthorDailyArticleLimit();
  if (!limit || limit <= 0) {
    return { limit: 0, used: 0, remaining: null };
  }
  const used = await countAuthorArticlesToday(userId);
  if (used >= limit) {
    throw new Error(
      `Daily article limit reached (${limit} per day). You have submitted ${used} today. Try again tomorrow, or ask the desk to raise the limit.`,
    );
  }
  return { limit, used, remaining: Math.max(0, limit - used) };
}
