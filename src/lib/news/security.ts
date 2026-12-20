/** Security event logging + optional email alert hooks */
import { getSql } from "@/lib/db";

export async function logSecurityEvent(eventType: string, ip: string, path: string, detail: string) {
  try {
    const sql = await getSql();
    await sql`
      insert into security_events (id, event_type, ip, path, detail)
      values (${crypto.randomUUID()}, ${eventType.slice(0,40)}, ${ip.slice(0,60)}, ${path.slice(0,200)}, ${detail.slice(0,500)})
    `;
    // Email alert would be sent here when SMTP is configured in LedgerlinePress settings
  } catch { /* non-blocking */ }
}

export async function recentSecurityEvents(limit = 50) {
  const sql = await getSql();
  const rows = await sql`
    select id, event_type, ip, path, detail, email_sent, created_at
    from security_events order by created_at desc limit ${limit}
  `;
  return rows.map((r: Record<string, any>) => ({
    id: String(r.id),
    eventType: String(r.event_type),
    ip: String(r.ip),
    path: String(r.path),
    detail: String(r.detail),
    emailSent: Boolean(r.email_sent),
    createdAt: String(r.created_at),
  }));
}
