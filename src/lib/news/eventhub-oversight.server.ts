/**
 * Admin oversight of EventsHub marketplace records (booths, sponsorship, providers,
 * leads, merchandise, photos, subscriptions, data reports). Staff only.
 * Only the tables listed here can be read or changed. Table names are never taken from input.
 */
import { getSql } from "@/lib/db";

const STAFF = new Set(["admin", "super_admin", "editor"]);

export const MARKET_KINDS = {
  booths: { table: "event_exhibitor_booths", label: "Exhibitor booths", toggle: false },
  sponsorship: { table: "event_sponsorship_opportunities", label: "Sponsorship opportunities", toggle: false },
  providers: { table: "event_service_providers", label: "Service providers", toggle: true },
  leads: { table: "event_service_leads", label: "Service leads", toggle: false },
  merchandise: { table: "event_merchandise", label: "Merchandise", toggle: true },
  photos: { table: "event_photo_listings", label: "Photo listings", toggle: true },
  subscriptions: { table: "organizer_subscriptions", label: "Organizer subscriptions", toggle: false },
  reports: { table: "event_data_reports", label: "Data reports", toggle: false },
} as const;

export type MarketKind = keyof typeof MARKET_KINDS;

async function requireStaff(actorId: string) {
  if (!actorId) throw new Error("Sign in required.");
  const sql = await getSql();
  const r = await sql.query(`select role from profiles where user_id = $1 limit 1`, [actorId]);
  if (!STAFF.has(String((r[0] as any)?.role || "").toLowerCase())) throw new Error("Not authorised.");
}

function kindOf(k: string): (typeof MARKET_KINDS)[MarketKind] {
  const v = MARKET_KINDS[k as MarketKind];
  if (!v) throw new Error("Unknown marketplace type.");
  return v;
}

export async function listMarketRecords(actorId: string, kind: string) {
  await requireStaff(actorId);
  const meta = kindOf(kind);
  const sql = await getSql();
  // The table name comes from the fixed list above, never from the request.
  const rows = await sql.query(`select * from ${meta.table} limit 300`);
  return {
    label: meta.label,
    canHide: meta.toggle,
    rows: (rows as any[]).map((r) => {
      const title = ["title", "name", "business_name", "company_name", "label", "booth_name", "headline"].map((k) => r[k]).find((v) => v) || "";
      const status = r.status ?? (r.active === false ? "hidden" : r.active === true ? "active" : "");
      return {
        id: String(r.id ?? ""),
        title: String(title || "—"),
        status: String(status || "—"),
        eventId: String(r.event_id ?? ""),
        createdAt: r.created_at ? new Date(r.created_at).toISOString() : "",
        active: typeof r.active === "boolean" ? r.active : null,
      };
    }),
  };
}

/** Hides or shows a record. Only tables with an active switch support this. */
export async function setMarketRecordActive(actorId: string, kind: string, id: string, active: boolean) {
  await requireStaff(actorId);
  const meta = kindOf(kind);
  if (!meta.toggle) throw new Error("This record type cannot be hidden here. Use the organizer or database tools.");
  if (!id) throw new Error("Choose a record.");
  const sql = await getSql();
  await sql.query(`update ${meta.table} set active = $2 where id = $1`, [id, active === true]);
  return { ok: true, active: active === true };
}
