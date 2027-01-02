import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

async function adminOnlyImpl(context: any) {
  const { requireRole, ADMIN_ROLES } = await import("@/lib/auth/staff-guard.server");
  await requireRole(context, ADMIN_ROLES);
}

export const emailProviderStateFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await adminOnly(context);
    const { mailConfig } = await import("./mailer.server");
    const { getSql } = await import("@/lib/db");
    const c = await mailConfig();
    const sql = await getSql();
    const log = await sql`select id, to_address, subject, provider, status, error, created_at::text as at
      from email_log order by created_at desc limit 20`;
    return { provider: c.preferred, active: c.provider, resendKeySet: Boolean(c.resendKey), smtpHostSet: Boolean(c.host), fromEmail: c.fromEmail, log };
  });

export const setEmailProviderFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { provider: "smtp" | "resend" }) => d)
  .handler(async ({ context, data }) => {
    await adminOnly(context);
    const { ensureEmailTables } = await import("./mailer.server");
    await ensureEmailTables();
    const provider = data.provider === "resend" ? "resend" : "smtp";
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    await sql`update site_settings set email_provider = ${provider} where id = 1`;
    return { ok: true };
  });

const adminOnly = createServerOnlyFn(adminOnlyImpl);
