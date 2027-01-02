import { oncePerInstance } from "@/lib/once";
import { getCookie } from "@tanstack/react-start/server";

const ensureDevices = oncePerInstance(async () => {
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  await sql.query(`create table if not exists user_devices (user_id text not null, device text not null, seen_at timestamptz not null default now(), primary key (user_id, device))`);
});
async function db() {
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  await ensureDevices();
  return sql;
}

/** Remembers which browser a signed-in account uses. Never blocks the request. */
export async function recordDevice(userId: string) {
  try {
    const device = getCookie("ll_dev") || "";
    if (!userId || !/^[\w-]{16,64}$/.test(device)) return;
    const sql = await db();
    await sql.query(`insert into user_devices (user_id, device) values ($1, $2) on conflict (user_id, device) do update set seen_at = now()`, [userId, device]);
  } catch {
    /* outside a request, or database unavailable */
  }
}

/** True when the reader is the author, or both accounts have used the same browser. */
export async function isAuthorReading(readerId: string, authorId: string): Promise<boolean> {
  if (!readerId || readerId === authorId) return true;
  const sql = await db();
  const shared: any = await sql.query(
    `select 1 from user_devices a join user_devices b on a.device = b.device where a.user_id = $1 and b.user_id = $2 limit 1`,
    [readerId, authorId],
  );
  return shared.length > 0;
}
