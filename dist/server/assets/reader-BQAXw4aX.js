import { a as getSql } from "./db-CQ_dS0bo.js";
//#region src/lib/news/reader.ts
/** Reader personalization: bookmarks, follows, reading history */
function text(v) {
	return v == null ? "" : String(v);
}
function num(v) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : 0;
}
async function toggleBookmark(userId, articleId) {
	const sql = await getSql();
	const existing = await sql`select id from bookmarks where user_id = ${userId} and article_id = ${articleId}`;
	if (existing[0]) {
		await sql`delete from bookmarks where id = ${text(existing[0].id)}`;
		return { bookmarked: false };
	}
	await sql`
    insert into bookmarks (id, user_id, article_id) values (${crypto.randomUUID()}, ${userId}, ${articleId})
    on conflict (user_id, article_id) do nothing
  `;
	return { bookmarked: true };
}
async function listBookmarks(userId) {
	return (await (await getSql())`
    select b.id, b.created_at, a.id as article_id, a.title, a.slug, a.dek, a.category, a.views,
      p.display_name as author_name
    from bookmarks b
    join articles a on a.id = b.article_id
    join profiles p on p.user_id = a.author_id
    where b.user_id = ${userId} and a.status = 'approved'
    order by b.created_at desc limit 50
  `).map((r) => ({
		id: text(r.id),
		articleId: text(r.article_id),
		title: text(r.title),
		slug: text(r.slug),
		dek: text(r.dek),
		category: text(r.category),
		views: num(r.views),
		authorName: text(r.author_name),
		createdAt: String(r.created_at)
	}));
}
async function toggleFollow(userId, followType, followKey) {
	const sql = await getSql();
	const existing = await sql`
    select id from follows where user_id = ${userId} and follow_type = ${followType} and follow_key = ${followKey}
  `;
	if (existing[0]) {
		await sql`delete from follows where id = ${text(existing[0].id)}`;
		return { following: false };
	}
	await sql`
    insert into follows (id, user_id, follow_type, follow_key)
    values (${crypto.randomUUID()}, ${userId}, ${followType}, ${followKey})
    on conflict (user_id, follow_type, follow_key) do nothing
  `;
	return { following: true };
}
async function createNotification(userId, kind, title, body, link = "") {
	await (await getSql())`
    insert into notifications (id, user_id, kind, title, body, link)
    values (${crypto.randomUUID()}, ${userId}, ${kind.slice(0, 40)}, ${title.slice(0, 160)}, ${body.slice(0, 500)}, ${link.slice(0, 300)})
  `;
}
async function listNotifications(userId) {
	return (await (await getSql())`
    select * from notifications where user_id = ${userId} order by created_at desc limit 50
  `).map((r) => ({
		id: text(r.id),
		kind: text(r.kind),
		title: text(r.title),
		body: text(r.body),
		link: text(r.link),
		read: Boolean(r.read_at),
		createdAt: String(r.created_at)
	}));
}
//#endregion
export { toggleFollow as a, toggleBookmark as i, listBookmarks as n, listNotifications as r, createNotification as t };

//# sourceMappingURL=reader-BQAXw4aX.js.map