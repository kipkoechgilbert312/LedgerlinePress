import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";
import { getSecuritySettings, type SecuritySettings } from "./settings.server";

async function requireAdmin(userId: string) {
  const sql = await getSql();
  const rows = await sql`select role from profiles where user_id = ${userId}`;
  if (!["admin", "super_admin"].includes(String(rows[0]?.role))) throw new Error("Admins only.");
  return sql;
}

export const loadSecuritySettingsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin((context as any).userId);
    return getSecuritySettings();
  });

export const saveSecuritySettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: SecuritySettings) => d)
  .handler(async ({ context, data }) => {
    const sql = await requireAdmin((context as any).userId);
    const limit = (v: unknown) => Math.min(1000, Math.max(5, Math.round(Number(v) || 0)));
    const token = String(data.mpesaCallbackToken || "").trim();
    if (token && !/^[A-Za-z0-9_-]{24,100}$/.test(token)) {
      throw new Error("Token must be 24–100 letters, numbers, - or _.");
    }
    await sql`
      update security_settings set auth_max = ${limit(data.authMax)},
        upload_max = ${limit(data.uploadMax)}, comment_max = ${limit(data.commentMax)},
        mpesa_callback_token = ${token},
        paypal_webhook_id = ${String(data.paypalWebhookId || "").trim().slice(0, 80)},
        image_max_width = ${Math.min(4000, Math.max(400, Math.round(Number(data.imageMaxWidth) || 1600)))},
        home_cache_sec = ${Math.min(600, Math.max(0, Math.round(Number(data.homeCacheSec) || 0)))},
        image_quality = ${Math.min(100, Math.max(40, Math.round(Number(data.imageQuality) || 82)))}
      where id = 1
    `;
    return { ok: true };
  });

/** Public and non-sensitive: the browser needs these to compress before upload. */
export const imageSettingsFn = createServerFn({ method: "GET" }).handler(async () => {
  const { imageMaxWidth, imageQuality } = await getSecuritySettings();
  return { imageMaxWidth, imageQuality };
});
