/** Server-only: read and change the qualifying window. Staff only for changes. */
import { getSql } from "@/lib/db";
import { clampWindowDays } from "./qualifying-window";

const STAFF = new Set(["admin", "super_admin", "editor"]);

export async function getQualifyingWindow() {
  try {
    const sql = await getSql();
    const rows = await sql.query(`select evergreen_qualifying_enabled, qualifying_window_days from site_settings where id = 1`);
    const r: any = rows[0] || {};
    return {
      evergreenEnabled: r.evergreen_qualifying_enabled == null ? true : r.evergreen_qualifying_enabled === true,
      windowDays: clampWindowDays(r.qualifying_window_days ?? 30),
    };
  } catch {
    return { evergreenEnabled: true, windowDays: 30 };
  }
}

export async function setQualifyingWindow(actorId: string, input: { evergreenEnabled: boolean; windowDays: number }) {
  if (!actorId) throw new Error("Sign in required.");
  const sql = await getSql();
  const rows = await sql.query(`select role from profiles where user_id = $1 limit 1`, [actorId]);
  if (!STAFF.has(String((rows[0] as any)?.role || "").toLowerCase())) throw new Error("Not authorised.");
  const days = clampWindowDays(input.windowDays);
  await sql.query(
    `update site_settings set evergreen_qualifying_enabled = $1, qualifying_window_days = $2 where id = 1`,
    [input.evergreenEnabled === true, days],
  );
  return { evergreenEnabled: input.evergreenEnabled === true, windowDays: days };
}
