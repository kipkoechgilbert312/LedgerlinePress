import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-xlfG-JoR.js";
import { t as authMiddleware } from "./middleware-Drz9awXo.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { i as isContributorRole, t as CONTRIBUTOR_ROLE_IDS } from "./staff-CKfJRClG.js";
//#region src/lib/news/specialists.ts?tss-serverfn-split
/**
* Specialist contributors (career advisers, football analysts, columnists, …).
* Admin assigns roles, category limits, editor types, review mode, and earnings.
*/
function text(v) {
	return v == null ? "" : String(v);
}
function flag(v) {
	return v === true || v === "t" || v === "true" || v === 1;
}
function num(v) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : 0;
}
function parseJsonArray(raw) {
	try {
		const v = typeof raw === "string" ? JSON.parse(raw) : raw;
		if (!Array.isArray(v)) return [];
		return v.map((x) => String(x).trim()).filter(Boolean);
	} catch {
		return [];
	}
}
async function requireAdmin(userId) {
	const sql = await getSql();
	const rows = await sql`select role, status from profiles where user_id = ${userId}`;
	const role = text(rows[0]?.role);
	if (text(rows[0]?.status) === "blocked") throw new Error("Account disabled.");
	if (role !== "admin" && role !== "super_admin") throw new Error("Admins only.");
	return sql;
}
/** Settings used when a contributor writes a story. */
async function getContributorPublishRules(userId) {
	const r = (await (await getSql())`
    select role, category_allowlist, allowed_editors, review_mode, can_appear_front, earnings_disabled
    from profiles where user_id = ${userId}
  `)[0] || {};
	const role = text(r.role);
	const review = text(r.review_mode);
	return {
		role,
		isContributor: isContributorRole(role),
		categoryAllowlist: parseJsonArray(r.category_allowlist),
		allowedEditors: parseJsonArray(r.allowed_editors).length ? parseJsonArray(r.allowed_editors) : [
			"markdown",
			"richtext",
			"block"
		],
		reviewMode: [
			"queue",
			"editor",
			"admin",
			"auto"
		].includes(review) ? review : "queue",
		canAppearFront: r.can_appear_front === void 0 || r.can_appear_front === null ? true : flag(r.can_appear_front),
		earningsDisabled: flag(r.earnings_disabled)
	};
}
async function listContributors() {
	return (await (await getSql())`
    select p.user_id, p.display_name, p.handle, p.role, p.status, p.specialty_label,
           p.category_allowlist, p.allowed_editors, p.review_mode, p.can_appear_front, p.earnings_disabled,
           coalesce(u.email, '') as email,
           (select count(*)::int from articles a where a.author_id = p.user_id) as story_count,
           (select count(*)::int from articles a where a.author_id = p.user_id and a.status = 'published') as published_count,
           (select coalesce(sum(a.views),0)::int from articles a where a.author_id = p.user_id) as total_views,
           (select coalesce(sum(a.shares),0)::int from articles a where a.author_id = p.user_id) as total_shares,
           (select count(*)::int from comments c join articles a on a.id = c.article_id where a.author_id = p.user_id and c.status = 'visible') as total_comments,
           (select count(*)::int from likes l join articles a on a.id = l.article_id where a.author_id = p.user_id) as total_likes
    from profiles p
    left join "user" u on u.id = p.user_id
    where p.role = any(${[...CONTRIBUTOR_ROLE_IDS]})
    order by p.display_name asc
  `).map((r) => ({
		userId: text(r.user_id),
		displayName: text(r.display_name),
		handle: text(r.handle),
		email: text(r.email),
		role: text(r.role),
		status: text(r.status),
		specialtyLabel: text(r.specialty_label),
		categoryAllowlist: parseJsonArray(r.category_allowlist),
		allowedEditors: parseJsonArray(r.allowed_editors),
		reviewMode: [
			"queue",
			"editor",
			"admin",
			"auto"
		].includes(text(r.review_mode)) ? text(r.review_mode) : "queue",
		canAppearFront: r.can_appear_front === void 0 || r.can_appear_front === null ? true : flag(r.can_appear_front),
		earningsDisabled: flag(r.earnings_disabled),
		storyCount: num(r.story_count),
		publishedCount: num(r.published_count),
		totalViews: num(r.total_views),
		totalShares: num(r.total_shares),
		totalComments: num(r.total_comments),
		totalLikes: num(r.total_likes)
	}));
}
async function saveContributorSettings(input) {
	const sql = await getSql();
	if (![
		...CONTRIBUTOR_ROLE_IDS,
		"author",
		"subscriber"
	].includes(input.role)) throw new Error("Invalid contributor role.");
	if (input.status !== "active" && input.status !== "blocked") throw new Error("Invalid status.");
	const mode = [
		"queue",
		"editor",
		"admin",
		"auto"
	].includes(input.reviewMode) ? input.reviewMode : "queue";
	const editors = (input.allowedEditors || []).filter((e) => [
		"markdown",
		"richtext",
		"block"
	].includes(e));
	const cats = (input.categoryAllowlist || []).map((c) => String(c).trim().toLowerCase()).filter(Boolean);
	await sql`
    update profiles set
      role = ${input.role},
      status = ${input.status},
      specialty_label = ${input.specialtyLabel.slice(0, 80)},
      category_allowlist = ${JSON.stringify(cats)}::jsonb,
      allowed_editors = ${JSON.stringify(editors.length ? editors : ["markdown"])}::jsonb,
      review_mode = ${mode},
      can_appear_front = ${Boolean(input.canAppearFront)},
      earnings_disabled = ${Boolean(input.earningsDisabled)},
      application_status = case when ${input.role} = 'subscriber' then application_status else 'approved' end
    where user_id = ${input.targetId}
  `;
	return "Contributor settings saved.";
}
async function myContentPerformance(userId) {
	return (await (await getSql())`
    select a.id, a.title, a.slug, a.category, a.status,
           a.views, a.shares,
           (select count(*)::int from likes l where l.article_id = a.id) as likes,
           (select count(*)::int from comments c where c.article_id = a.id and c.status = 'visible') as comments,
           to_char(coalesce(a.published_at, a.created_at) at time zone 'UTC', 'YYYY-MM-DD') as published_on
    from articles a
    where a.author_id = ${userId}
    order by coalesce(a.published_at, a.created_at) desc
    limit 50
  `).map((r) => ({
		id: text(r.id),
		title: text(r.title),
		slug: text(r.slug),
		category: text(r.category),
		status: text(r.status),
		views: num(r.views),
		shares: num(r.shares),
		likes: num(r.likes),
		comments: num(r.comments),
		publishedOn: text(r.published_on)
	}));
}
var listContributorsFn_createServerFn_handler = createServerRpc({
	id: "b450452ed5bfa3295fc648a3c89fe661df33121b3b4c1d97735653c9578ec312",
	name: "listContributorsFn",
	filename: "src/lib/news/specialists.ts"
}, (opts) => listContributorsFn.__executeServer(opts));
var listContributorsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listContributorsFn_createServerFn_handler, async ({ context }) => {
	await requireAdmin(context.userId);
	return listContributors();
});
var saveContributorSettingsFn_createServerFn_handler = createServerRpc({
	id: "028c47dc719a58496f07ced5ee2c789cd020265f942d6f4c13146864744b875a",
	name: "saveContributorSettingsFn",
	filename: "src/lib/news/specialists.ts"
}, (opts) => saveContributorSettingsFn.__executeServer(opts));
var saveContributorSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(saveContributorSettingsFn_createServerFn_handler, async ({ context, data }) => {
	await requireAdmin(context.userId);
	return saveContributorSettings(data);
});
var myPublishRulesFn_createServerFn_handler = createServerRpc({
	id: "9c5933254dfe691946ba0b3363869fad1f49401c05ce4841afafbc51560fb206",
	name: "myPublishRulesFn",
	filename: "src/lib/news/specialists.ts"
}, (opts) => myPublishRulesFn.__executeServer(opts));
var myPublishRulesFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(myPublishRulesFn_createServerFn_handler, async ({ context }) => getContributorPublishRules(context.userId));
var myContentPerformanceFn_createServerFn_handler = createServerRpc({
	id: "617f501d90e43dc192e5207be3063021b3de7aa0a4236fc7607471f6fc2a3c6b",
	name: "myContentPerformanceFn",
	filename: "src/lib/news/specialists.ts"
}, (opts) => myContentPerformanceFn.__executeServer(opts));
var myContentPerformanceFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(myContentPerformanceFn_createServerFn_handler, async ({ context }) => myContentPerformance(context.userId));
//#endregion
export { listContributorsFn_createServerFn_handler, myContentPerformanceFn_createServerFn_handler, myPublishRulesFn_createServerFn_handler, saveContributorSettingsFn_createServerFn_handler };

//# sourceMappingURL=specialists-DybAxgm9.js.map