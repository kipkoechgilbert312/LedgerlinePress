import { a as getSql } from "./db-CGL59xec.js";
import { a as prefsFromRows, i as isStoryId, n as EMPTY_HOME_PREFS, o as rowsFromPrefs, r as PREF_FOLLOW_TYPES, s as sanitizePrefs, t as ALL_HOME_FOLLOW_TYPES } from "./home-prefs-BAzkkl5a.js";
//#region src/lib/news/home-prefs.server.ts
/**
* Server-only storage for homepage preferences and story feedback. Every query is
* scoped by the caller's verified user id, so one reader can never read or change
* another reader's choices.
*/
async function readRows(userId, types) {
	return (await (await getSql())`
    select follow_type, follow_key from follows
    where user_id = ${userId} and follow_type = any(${[...types]}::text[])
  `).map((r) => ({
		follow_type: String(r.follow_type),
		follow_key: String(r.follow_key)
	}));
}
async function loadHomePrefs(userId) {
	if (!userId) return { ...EMPTY_HOME_PREFS };
	return prefsFromRows(await readRows(userId, ALL_HOME_FOLLOW_TYPES));
}
/**
* Replaces the reader's preference choices (topics, franchises, pins, hidden
* sections, balance). Story feedback is kept. Returns the full, fresh preferences.
*/
async function saveHomePrefs(userId, input) {
	if (!userId) throw new Error("Sign in to personalise your homepage.");
	const prefs = sanitizePrefs(input);
	const sql = await getSql();
	await sql`delete from follows where user_id = ${userId} and follow_type = any(${[...PREF_FOLLOW_TYPES]}::text[])`;
	for (const row of rowsFromPrefs(prefs)) await sql`
      insert into follows (id, user_id, follow_type, follow_key)
      values (${crypto.randomUUID()}, ${userId}, ${row.follow_type}, ${row.follow_key})
      on conflict (user_id, follow_type, follow_key) do nothing
    `;
	return loadHomePrefs(userId);
}
/** Clears every homepage choice, including story feedback, and restores the default homepage. */
async function resetHomePrefs(userId) {
	if (!userId) throw new Error("Sign in to personalise your homepage.");
	await (await getSql())`delete from follows where user_id = ${userId} and follow_type = any(${[...ALL_HOME_FOLLOW_TYPES]}::text[])`;
	return { ...EMPTY_HOME_PREFS };
}
/**
* "Not interested" (hidden = true) or undo (hidden = false) for one story. Bounded:
* a reader can keep at most MAX_HIDDEN_STORIES hidden stories.
*/
async function setStoryHidden(userId, storyId, hidden) {
	if (!userId) throw new Error("Sign in to personalise your homepage.");
	if (!isStoryId(storyId)) throw new Error("That story cannot be hidden.");
	const sql = await getSql();
	if (hidden) {
		const existing = await readRows(userId, ["rec_hide"]);
		if (!existing.some((r) => r.follow_key === storyId) && existing.length >= 500) throw new Error("You have hidden the maximum number of stories. Reset your homepage to clear them.");
		await sql`
      insert into follows (id, user_id, follow_type, follow_key)
      values (${crypto.randomUUID()}, ${userId}, 'rec_hide', ${storyId})
      on conflict (user_id, follow_type, follow_key) do nothing
    `;
	} else await sql`delete from follows where user_id = ${userId} and follow_type = 'rec_hide' and follow_key = ${storyId}`;
	return loadHomePrefs(userId);
}
/**
* Categories the reader has read most recently (their own reading history), used as
* the "recent activity" ranking signal. Scoped to the caller; never shared.
*/
async function loadRecentCategories(userId) {
	if (!userId) return [];
	return (await (await getSql())`
    select a.category, max(rh.last_read_at) as last_read
    from reading_history rh
    join articles a on a.id = rh.article_id
    where rh.user_id = ${userId} and a.category <> ''
    group by a.category
    order by last_read desc
    limit 5
  `).map((r) => String(r.category || "")).filter((c) => /^[a-z0-9][a-z0-9_\-.]{0,79}$/i.test(c));
}
/**
* "More like this" / "Less like this" / clear for one topic. A topic is never in both
* states: choosing one clears the other. Bounded by MAX_FEEDBACK_TOPICS per reader.
*/
async function setTopicFeedback(userId, topic, mode) {
	if (!userId) throw new Error("Sign in to tune your recommendations.");
	if (typeof topic !== "string" || !/^[a-z0-9][a-z0-9_\-.:]{0,79}$/i.test(topic)) throw new Error("That topic cannot be tuned.");
	const sql = await getSql();
	await sql`delete from follows where user_id = ${userId} and follow_type = any(${["rec_more", "rec_less"]}::text[]) and follow_key = ${topic}`;
	if (mode === "more" || mode === "less") {
		if ((await readRows(userId, [mode === "more" ? "rec_more" : "rec_less"])).length >= 30) throw new Error("You have tuned the maximum number of topics. Reset your homepage to clear them.");
		await sql`
      insert into follows (id, user_id, follow_type, follow_key)
      values (${crypto.randomUUID()}, ${userId}, ${mode === "more" ? "rec_more" : "rec_less"}, ${topic})
      on conflict (user_id, follow_type, follow_key) do nothing
    `;
	}
	return loadHomePrefs(userId);
}
/** Article ids the reader has read, most recent first. Used for the unread preference. */
async function loadReadStoryIds(userId, limit = 500) {
	if (!userId) return [];
	return (await (await getSql())`
    select article_id from reading_history where user_id = ${userId} order by last_read_at desc limit ${Math.min(limit, 500)}
  `).map((r) => String(r.article_id || "")).filter((id) => isStoryId(id));
}
async function loadMyContext(userId) {
	const empty = {
		role: "",
		cvOrdersInProgress: 0,
		cvOrdersDelivered: 0,
		jobApplications: 0
	};
	if (!userId) return empty;
	const sql = await getSql();
	const profile = await sql`select role from profiles where user_id = ${userId}`;
	const cv = await sql`
    select
      count(*) filter (where status in ('pending', 'paid', 'in_progress'))::int as in_progress,
      count(*) filter (where status = 'delivered')::int as delivered
    from cv_upsell_orders where user_id = ${userId}
  `;
	const apps = await sql`select count(*)::int as n from career_applications where user_id = ${userId}`;
	return {
		role: String(profile[0]?.role || ""),
		cvOrdersInProgress: Number(cv[0]?.in_progress) || 0,
		cvOrdersDelivered: Number(cv[0]?.delivered) || 0,
		jobApplications: Number(apps[0]?.n) || 0
	};
}
/** Authors and columnists the reader follows, with display names. */
async function loadFollowedAuthors(userId) {
	if (!userId) return [];
	return (await (await getSql())`
    select f.follow_key as key, coalesce(p.display_name, p.handle, f.follow_key) as name
    from follows f
    left join profiles p on p.user_id = f.follow_key or p.handle = f.follow_key
    where f.user_id = ${userId} and f.follow_type = 'author'
    order by name
    limit 100
  `).map((r) => ({
		key: String(r.key),
		name: String(r.name)
	}));
}
//#endregion
export { loadFollowedAuthors, loadHomePrefs, loadMyContext, loadReadStoryIds, loadRecentCategories, resetHomePrefs, saveHomePrefs, setStoryHidden, setTopicFeedback };

//# sourceMappingURL=home-prefs.server-DcT32lzY.js.map