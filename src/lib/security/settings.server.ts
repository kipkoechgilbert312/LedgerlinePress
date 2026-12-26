import { getSql } from "@/lib/db";

export type SecuritySettings = {
  authMax: number;
  uploadMax: number;
  commentMax: number;
  mpesaCallbackToken: string;
  paypalWebhookId: string;
  imageMaxWidth: number;
  imageQuality: number;
  homeCacheSec: number;
};

/** Admin-editable values (Desk → Security). Falls back to defaults before migration. */
export async function getSecuritySettings(): Promise<SecuritySettings> {
  let r: Record<string, any> = {};
  try {
    const sql = await getSql();
    r = (await sql`select * from security_settings where id = 1`)[0] ?? {};
  } catch {
    /* table not migrated yet */
  }
  return {
    authMax: Number(r.auth_max) || 20,
    uploadMax: Number(r.upload_max) || 30,
    commentMax: Number(r.comment_max) || 40,
    mpesaCallbackToken: String(r.mpesa_callback_token || ""),
    paypalWebhookId: String(r.paypal_webhook_id || ""),
    imageMaxWidth: Number(r.image_max_width) || 1600,
    imageQuality: Number(r.image_quality) || 82,
    homeCacheSec: Number(r.home_cache_sec ?? 60),
  };
}

/** Returns a 403 response when an admin token is set and the callback URL lacks it. */
export async function rejectForgedCallback(request: Request): Promise<Response | null> {
  const { mpesaCallbackToken } = await getSecuritySettings();
  if (!mpesaCallbackToken) return null;
  if (new URL(request.url).searchParams.get("token") === mpesaCallbackToken) return null;
  return new Response("Forbidden", { status: 403 });
}
