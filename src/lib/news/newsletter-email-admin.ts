import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";
import { enqueueIssueEmail, processEmailQueue, unsubscribeByToken, PROVIDERS } from "@/lib/news/newsletter-email.server";

async function staffSql(context: unknown) {
  const userId = String((context as any)?.userId || (context as any)?.session?.userId || "");
  if (!userId) throw new Error("Sign in required");
  const sql = await getSql();
  const rows = await sql`select role from profiles where user_id = ${userId} limit 1`;
  if (!["admin", "super_admin"].includes(String(rows[0]?.role))) throw new Error("Admins only.");
  return { sql, userId };
}

export const adminNewsletterEmailStateFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql } = await staffSql(context);
    const [settings] = await sql`select newsletter_email_provider as provider from site_settings where id = 1`;
    const issues = await sql`select id, title, is_premium, published_at, email_sent_at from newsletter_issues
      order by published_at desc nulls last limit 30`;
    const jobs = await sql`select j.id, j.issue_id, j.audience, j.status, j.total, j.sent, j.failed, j.created_at,
      (select title from newsletter_issues i where i.id = j.issue_id) as issue_title
      from newsletter_send_jobs j order by j.created_at desc limit 20`;
    const pending = await sql`select count(*)::int as n from newsletter_deliveries where status in ('queued','sending')`;
    return { provider: settings?.provider === "postmark" ? "postmark" : "smtp", providers: PROVIDERS, issues, jobs, pending: Number(pending[0]?.n || 0) };
  });

export const adminSetNewsletterProviderFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { provider: string }) => d)
  .handler(async ({ context, data }) => {
    const { sql, userId } = await staffSql(context);
    if (!(PROVIDERS as readonly string[]).includes(data.provider)) throw new Error("Unknown provider.");
    await sql`update site_settings set newsletter_email_provider = ${data.provider} where id = 1`;
    await sql`insert into ad_audit (ad_id, actor_id, action) values ('newsletter', ${userId}, ${`newsletter email provider: ${data.provider}`})`;
    return { ok: true };
  });

export const adminSendIssueEmailFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { issueId: string; audience: string }) => d)
  .handler(async ({ context, data }) => {
    const { userId } = await staffSql(context);
    const audience = data.audience === "premium" ? "premium" : "all";
    const queued = await enqueueIssueEmail(String(data.issueId), audience, userId);
    const worked = await processEmailQueue(50);
    return { ...queued, ...worked };
  });

export const adminProcessEmailQueueFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await staffSql(context);
    return await processEmailQueue(100);
  });

export const unsubscribeByTokenFn = createServerFn({ method: "POST" })
  .validator((d: { token: string }) => d)
  .handler(async ({ data }) => ({ ok: await unsubscribeByToken(data.token) }));
