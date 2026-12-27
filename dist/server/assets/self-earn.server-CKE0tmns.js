import { n as getCookie } from "./server-BPL53fAO.js";
//#region src/lib/news/self-earn.server.ts
var ready = null;
async function db() {
	const { getSql } = await import("./db-D6pgub1F.js").then((n) => n.t);
	const sql = await getSql();
	ready ??= Promise.resolve(sql.query(`create table if not exists user_devices (user_id text not null, device text not null, seen_at timestamptz not null default now(), primary key (user_id, device))`)).catch((e) => {
		ready = null;
		throw e;
	});
	await ready;
	return sql;
}
/** Remembers which browser a signed-in account uses. Never blocks the request. */
async function recordDevice(userId) {
	try {
		const device = getCookie("ll_dev") || "";
		if (!userId || !/^[\w-]{16,64}$/.test(device)) return;
		await (await db()).query(`insert into user_devices (user_id, device) values ($1, $2) on conflict (user_id, device) do update set seen_at = now()`, [userId, device]);
	} catch {}
}
/** True when the reader is the author, or both accounts have used the same browser. */
async function isAuthorReading(readerId, authorId) {
	if (!readerId || readerId === authorId) return true;
	return (await (await db()).query(`select 1 from user_devices a join user_devices b on a.device = b.device where a.user_id = $1 and b.user_id = $2 limit 1`, [readerId, authorId])).length > 0;
}
//#endregion
export { isAuthorReading, recordDevice };

//# sourceMappingURL=self-earn.server-CKE0tmns.js.map