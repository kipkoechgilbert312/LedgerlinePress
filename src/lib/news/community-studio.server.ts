/**
 * Contributor Studio: a contributor's own updates, drafts, scheduling, editing, pinning, statistics,
 * appeals, comment replies, and comment flags. Every write is logged. Nothing here publishes on its own,
 * except the scheduled-publishing job, which only releases updates that staff already approved.
 */
import { randomBytes } from "node:crypto";
import { getSql } from "@/lib/db";
import { applyHoldEvent } from "./community-holds.server";
import { notifyFollowersOfNewUpdate } from "./community-follow-notify.server";
import { assertActiveCommunity } from "./community-directory.server";
import { submitCommunityUpdate, checkSubmitGate, reviewSignals, logModerationEvent, resolvePhotos, saveMedia } from "./community-updates.server";
import {
  scheduleErrors, approvalStatus, reasonLengthOk, canPin, canAppeal, canDecideAppeal,
  appealOutcomeStatus, statusAfterEdit, isEditable, periodChange, type PostStatus,
  normaliseBody, splitParagraphs, photosErrors, type PhotoInput,
} from "./community-studio-rules";

const STAFF = new Set(["admin", "super_admin", "editor"]);
const text = (v: unknown) => (v == null ? "" : String(v));
const num = (v: unknown) => Number(v) || 0;
const hex = () => randomBytes(10).toString("hex");

async function roleOf(userId: string) {
  const sql = await getSql();
  const r = await sql.query(`select role from profiles where user_id = $1 limit 1`, [userId]);
  return text((r[0] as any)?.role).toLowerCase();
}
const isStaffUser = async (userId: string) => STAFF.has(await roleOf(userId));

async function ownPost(userId: string, postId: string) {
  const sql = await getSql();
  const rows = await sql.query(
    `select id, status, body, user_id from social_posts where id = $1 and user_id = $2 and is_community_update = true limit 1`,
    [postId, userId],
  );
  const p: any = rows[0];
  if (!p) throw new Error("That update was not found.");
  return { id: text(p.id), status: text(p.status) as PostStatus, body: text(p.body) };
}

/** The contributor's own updates, newest first. Deleted updates are not listed. */
export async function contributorListPosts(userId: string, status = "") {
  if (!userId) throw new Error("Sign in to use the Contributor Studio.");
  const sql = await getSql();
  const pin = await sql.query(`select pinned_community_post_id from profiles where user_id = $1 limit 1`, [userId]);
  const pinnedId = text((pin[0] as any)?.pinned_community_post_id);
  const rows = await sql.query(
    `select sp.id, sp.body, sp.image_url, sp.status, sp.created_at, sp.submitted_at, sp.scheduled_for, sp.edited_at, sp.community_id, sp.ads_enabled,
            sp.rejection_reason, sp.views, sp.comments, sp.shares, sp.community_category_id, cc.name as category_name
     from social_posts sp
     left join community_categories cc on cc.id = sp.community_category_id
     where sp.user_id = $1 and sp.is_community_update = true and sp.status <> 'deleted'
       and ($2::text = '' or sp.status = $2::text)
     order by sp.created_at desc
     limit 100`,
    [userId, status],
  );
  const ids = (rows as any[]).map((r) => text(r.id));
  const media = ids.length
    ? await sql.query(`select post_id, url, placement from community_post_media where post_id = any($1::text[]) order by placement, position`, [ids])
    : [];
  const byPost = new Map<string, { url: string; placement: number }[]>();
  for (const m of media as any[]) {
    const k = text(m.post_id);
    byPost.set(k, [...(byPost.get(k) || []), { url: text(m.url), placement: num(m.placement) }]);
  }
  return {
    pinnedId,
    posts: (rows as any[]).map((r) => ({
      id: text(r.id),
      body: text(r.body),
      photos: byPost.get(text(r.id)) || (text(r.image_url) ? [{ url: text(r.image_url), placement: 0 }] : []),
      status: text(r.status),
      createdAt: new Date(r.created_at).toISOString(),
      submittedAt: r.submitted_at ? new Date(r.submitted_at).toISOString() : null,
      scheduledFor: r.scheduled_for ? new Date(r.scheduled_for).toISOString() : null,
      editedAt: r.edited_at ? new Date(r.edited_at).toISOString() : null,
      rejectionReason: text(r.rejection_reason),
      views: num(r.views),
      comments: num(r.comments),
      shares: num(r.shares),
      categoryId: text(r.community_category_id),
      categoryName: text(r.category_name),
      communityId: text(r.community_id),
      adsEnabled: r.ads_enabled !== false,
      pinned: text(r.id) === pinnedId,
    })),
  };
}

export type SaveInput = {
  id?: string;
  body: string;
  categoryId: string;
  photos?: PhotoInput[];
  imageUrl?: string;
  copyrightDeclared?: boolean;
  action: "draft" | "submit" | "schedule";
  scheduledFor?: string | null;
};

/** Save a draft, submit for review, or schedule. Edits to live or pending updates go back to review. */
async function savePostCore(userId: string, input: SaveInput) {
  if (!userId) throw new Error("Sign in to use the Contributor Studio.");
  const sql = await getSql();
  const body = normaliseBody(input.body);
  const action = input.action;
  if (body.length > 1000) throw new Error("Keep updates to 1000 characters or fewer.");
  if (action !== "draft" && body.length < 20) throw new Error("Write at least 20 characters to submit.");
  const photos = resolvePhotos(input);
  const photoErrs = photosErrors(photos, splitParagraphs(body).length);
  if (photoErrs.length) throw new Error(photoErrs[0]);
  const categoryId = text(input.categoryId);
  if (!categoryId) throw new Error("Choose a category.");
  const cat = await sql.query(`select id, enabled from community_categories where id = $1`, [categoryId]);
  if (!(cat[0] as any)?.enabled) throw new Error("Choose an open category.");
  const sched = action === "schedule" ? text(input.scheduledFor) || null : null;
  if (action === "schedule") {
    const errs = scheduleErrors(sched, Date.now());
    if (errs.length) throw new Error(errs[0]);
  }

  // New draft
  if (!input.id && action === "draft") {
    const id = hex();
    await sql.query(
      `insert into social_posts (id, user_id, body, image_url, category, status, is_community_update, community_category_id, community_kind, copyright_declared)
       values ($1,$2,$3,'',$4,'draft',true,$4,'user',false)`,
      [id, userId, body, categoryId],
    );
    await saveMedia(id, photos);
    await logModerationEvent(id, userId, "draft_created");
    return { ok: true, id, status: "draft" as PostStatus };
  }
  // New submission or schedule: the existing submit path (limits, signals, photos, audit)
  if (!input.id) {
    const r = await submitCommunityUpdate(userId, { categoryId, body, photos, scheduledFor: sched });
    return { ok: true, id: r.id, status: r.status as PostStatus };
  }

  // Existing update
  const post = await ownPost(userId, input.id);
  if (!isEditable(post.status)) throw new Error("This update can no longer be edited.");
  const staff = await isStaffUser(userId);

  if (action === "draft") {
    if (post.status !== "draft") throw new Error("A live or pending update cannot go back to drafts. Edit it and submit it for review.");
    await sql.query(
      `update social_posts set body = $2, category = $3, community_category_id = $3, edited_at = now() where id = $1`,
      [post.id, body, categoryId],
    );
    await saveMedia(post.id, photos);
    return { ok: true, id: post.id, status: "draft" as PostStatus };
  }

  if (post.status === "draft") {
    // Turning a draft into a submission follows the same limits and signals as a new submission.
    await checkSubmitGate(userId, staff);
    const sig = staff ? { flags: [] as string[], duplicateOf: null as string | null } : await reviewSignals(userId, body);
    const next = staff ? approvalStatus(sched, Date.now()) : "pending";
    await sql.query(
      `update social_posts set body = $2, category = $3, community_category_id = $3, status = $4, submitted_at = now(),
          scheduled_for = $5, moderation_flags = $6, possible_duplicate_of = $7, edited_at = now()
       where id = $1`,
      [post.id, body, categoryId, next, sched, sig.flags.join(","), sig.duplicateOf],
    );
    await saveMedia(post.id, photos);
    await logModerationEvent(post.id, userId, "submit", next);
    return { ok: true, id: post.id, status: next };
  }

  // Edit of a live, pending, scheduled or rejected update: keep a revision and send it back to review.
  const next = statusAfterEdit(post.status);
  if (body !== post.body) {
    await sql.query(
      `insert into community_post_revisions (id, post_id, editor_id, before_body, after_body) values ($1,$2,$3,$4,$5)`,
      [hex(), post.id, userId, post.body, body],
    );
  }
  const sig = staff ? { flags: [] as string[], duplicateOf: null as string | null } : await reviewSignals(userId, body);
  await sql.query(
    `update social_posts set body = $2, category = $3, community_category_id = $3, status = $4, scheduled_for = $5,
        moderation_flags = $6, possible_duplicate_of = $7, edited_at = now(), rejection_reason = ''
     where id = $1`,
    [post.id, body, categoryId, next, sched, sig.flags.join(","), sig.duplicateOf],
  );
  await saveMedia(post.id, photos);
  await logModerationEvent(post.id, userId, "edit", next);
  return { ok: true, id: post.id, status: next };
}

/** Removes an update from public view. The row is kept for audit and marked deleted. */
export async function contributorDeletePost(userId: string, postId: string) {
  const post = await ownPost(userId, postId);
  if (!isEditable(post.status)) throw new Error("This update is already deleted.");
  const sql = await getSql();
  await sql.query(`update social_posts set status = 'deleted', deleted_at = now() where id = $1`, [post.id]);
  await sql.query(`update profiles set pinned_community_post_id = null where user_id = $1 and pinned_community_post_id = $2`, [userId, post.id]);
  await logModerationEvent(post.id, userId, "delete");
  return { ok: true };
}

export async function contributorPinPost(userId: string, postId: string | null) {
  const sql = await getSql();
  if (!postId) {
    await sql.query(`update profiles set pinned_community_post_id = null where user_id = $1`, [userId]);
    return { pinnedId: "" };
  }
  const post = await ownPost(userId, postId);
  // ownPost has already confirmed the author; canPin adds the published-only rule.
  if (!canPin({ status: post.status, ownerId: userId, userId })) {
    throw new Error("Only a published update can be pinned to your profile.");
  }
  await sql.query(`update profiles set pinned_community_post_id = $2 where user_id = $1`, [userId, post.id]);
  return { pinnedId: post.id };
}

/** Totals for a window of days ending today. Readers are counted, never named. */
async function windowTotals(sql: any, userId: string, fromDays: number, toDays: number) {
  const v = await sql.query(
    `select count(*)::int as views, count(distinct v.viewer_key)::int as readers
     from social_views v join social_posts sp on sp.id = v.post_id
     where sp.user_id = $1 and sp.is_community_update = true and sp.status <> 'deleted'
       and v.view_date > current_date - $3::int and v.view_date <= current_date - $2::int`,
    [userId, fromDays, toDays],
  );
  const c = await sql.query(
    `select count(*)::int as comments from social_comments c join social_posts sp on sp.id = c.post_id
     where sp.user_id = $1 and sp.is_community_update = true and c.status = 'visible'
       and c.created_at >= now() - make_interval(days => $3::int) and c.created_at < now() - make_interval(days => $2::int)`,
    [userId, fromDays, toDays],
  );
  return { views: num(v[0]?.views), readers: num(v[0]?.readers), comments: num(c[0]?.comments) };
}

export async function contributorStats(userId: string, days = 30) {
  if (!userId) throw new Error("Sign in to see your statistics.");
  const sql = await getSql();
  const d = Math.min(Math.max(Math.floor(Number(days) || 30), 1), 365);
  const current = await windowTotals(sql, userId, 0, d);
  const previous = await windowTotals(sql, userId, d, d * 2);
  const all = await sql.query(
    `select count(*)::int as posts, coalesce(sum(sp.views),0)::int as views, coalesce(sum(sp.shares),0)::int as shares
     from social_posts sp where sp.user_id = $1 and sp.is_community_update = true and sp.status = 'published'`,
    [userId],
  );
  const reactions = await sql.query(
    `select count(*)::int as n from social_emoji_reactions e join social_posts sp on sp.id = e.target_id
     where e.target_type = 'post' and sp.user_id = $1 and sp.is_community_update = true`,
    [userId],
  );
  const series = await sql.query(
    `select v.view_date::text as day, count(*)::int as views, count(distinct v.viewer_key)::int as readers
     from social_views v join social_posts sp on sp.id = v.post_id
     where sp.user_id = $1 and sp.is_community_update = true and sp.status <> 'deleted'
       and v.view_date > current_date - $2::int
     group by v.view_date order by v.view_date`,
    [userId, d],
  );
  return {
    days: d,
    current,
    previous,
    change: {
      views: periodChange(current.views, previous.views),
      readers: periodChange(current.readers, previous.readers),
      comments: periodChange(current.comments, previous.comments),
    },
    allTime: { posts: num(all[0]?.posts), views: num(all[0]?.views), shares: num(all[0]?.shares), reactions: num(reactions[0]?.n) },
    series: (series as any[]).map((r) => ({ day: text(r.day), views: num(r.views), readers: num(r.readers) })),
  };
}

export async function contributorAppeal(userId: string, postId: string, reason: string) {
  const post = await ownPost(userId, postId);
  if (!reasonLengthOk(reason, 20, 1000)) throw new Error("Explain your appeal in 20 to 1000 characters.");
  const sql = await getSql();
  const open = await sql.query(`select 1 from community_appeals where post_id = $1 and status = 'open' limit 1`, [post.id]);
  const check = canAppeal({ status: post.status, isAuthor: true, hasOpenAppeal: (open as any[]).length > 0 });
  if (!check.ok) throw new Error(check.reason);
  const id = hex();
  await sql.query(
    `insert into community_appeals (id, post_id, user_id, reason) values ($1,$2,$3,$4)`,
    [id, post.id, userId, reason.trim()],
  );
  await logModerationEvent(post.id, userId, "appeal", id);
  return { ok: true, appealId: id };
}

/** Staff: open appeals, with the rejection and the reviewer who made it. */
export async function staffListAppeals(actorId: string, status = "open") {
  if (!(await isStaffUser(actorId))) throw new Error("Staff only");
  const sql = await getSql();
  const rows = await sql.query(
    `select a.id, a.reason, a.status, a.created_at, sp.id as post_id, sp.body, sp.rejection_reason, sp.reviewed_by
     from community_appeals a join social_posts sp on sp.id = a.post_id
     where ($1::text = '' or a.status = $1::text)
     order by a.created_at asc limit 100`,
    [status],
  );
  return (rows as any[]).map((r) => ({
    id: text(r.id), reason: text(r.reason), status: text(r.status), createdAt: new Date(r.created_at).toISOString(),
    postId: text(r.post_id), body: text(r.body), rejectionReason: text(r.rejection_reason), reviewerId: text(r.reviewed_by),
  }));
}

/** Staff: decide an appeal. A human decides; the rejecting moderator cannot. Overturned goes back to the queue. */
export async function staffDecideAppeal(actorId: string, appealId: string, outcome: "upheld" | "overturned") {
  if (!(await isStaffUser(actorId))) throw new Error("Staff only");
  if (outcome !== "upheld" && outcome !== "overturned") throw new Error("Choose upheld or overturned.");
  const sql = await getSql();
  const rows = await sql.query(
    `select a.id, a.post_id, a.status, sp.reviewed_by from community_appeals a join social_posts sp on sp.id = a.post_id where a.id = $1 limit 1`,
    [appealId],
  );
  const a: any = rows[0];
  if (!a) throw new Error("Appeal not found.");
  const check = canDecideAppeal({ appealStatus: text(a.status), reviewerId: text(a.reviewed_by) || null, deciderId: actorId });
  if (!check.ok) throw new Error(check.reason);
  await sql.query(
    `update community_appeals set status = $2, decided_by = $3, decided_at = now() where id = $1`,
    [appealId, outcome, actorId],
  );
  const next = appealOutcomeStatus(outcome);
  await sql.query(
    `update social_posts set status = $2, rejection_reason = case when $2 = 'pending' then '' else rejection_reason end where id = $1`,
    [text(a.post_id), next],
  );
  await logModerationEvent(text(a.post_id), actorId, "appeal_" + outcome, appealId);
  if (outcome === "overturned") await applyHoldEvent(text(a.post_id), "overturned", actorId);
  return { ok: true, status: next };
}

/** Contributor: comments on one of their own updates, visible ones only. */
export async function contributorComments(userId: string, postId: string) {
  await ownPost(userId, postId);
  const sql = await getSql();
  const rows = await sql.query(
    `select c.id, c.body, c.created_at, coalesce(nullif(p.display_name, ''), 'Community member') as author_name
     from social_comments c left join profiles p on p.user_id = c.user_id
     where c.post_id = $1 and c.status = 'visible' order by c.created_at asc limit 200`,
    [postId],
  );
  return (rows as any[]).map((r) => ({
    id: text(r.id), body: text(r.body), createdAt: new Date(r.created_at).toISOString(), authorName: text(r.author_name),
  }));
}

/** Contributor: reply to a comment on their own update. */
export async function contributorReply(userId: string, postId: string, body: string) {
  await ownPost(userId, postId);
  const clean = text(body).replace(/\s+/g, " ").trim();
  if (clean.length < 1 || clean.length > 500) throw new Error("Write a reply of 1 to 500 characters.");
  const sql = await getSql();
  const id = hex();
  await sql.query(`insert into social_comments (id, post_id, user_id, body) values ($1,$2,$3,$4)`, [id, postId, userId, clean]);
  return { ok: true, id };
}

/** Any signed-in member can flag a comment for staff. One flag per person per comment. */
export async function commentFlag(userId: string, commentId: string, reason: string) {
  if (!userId) throw new Error("Sign in to report a comment.");
  if (!reasonLengthOk(reason, 5, 300)) throw new Error("Give a reason of 5 to 300 characters.");
  const sql = await getSql();
  const rows = await sql.query(`select user_id from social_comments where id = $1 limit 1`, [commentId]);
  const c: any = rows[0];
  if (!c) throw new Error("Comment not found.");
  if (text(c.user_id) === userId) throw new Error("You cannot flag your own comment.");
  await sql.query(
    `insert into community_comment_flags (id, comment_id, reporter_id, reason) values ($1,$2,$3,$4) on conflict (comment_id, reporter_id) do nothing`,
    [hex(), commentId, userId, reason.trim()],
  );
  return { ok: true };
}

export async function staffListCommentFlags(actorId: string, status = "open") {
  if (!(await isStaffUser(actorId))) throw new Error("Staff only");
  const sql = await getSql();
  const rows = await sql.query(
    `select f.id, f.reason, f.status, f.created_at, c.id as comment_id, c.body, c.post_id
     from community_comment_flags f join social_comments c on c.id = f.comment_id
     where ($1::text = '' or f.status = $1::text)
     order by f.created_at asc limit 100`,
    [status],
  );
  return (rows as any[]).map((r) => ({
    id: text(r.id), reason: text(r.reason), status: text(r.status), createdAt: new Date(r.created_at).toISOString(),
    commentId: text(r.comment_id), body: text(r.body), postId: text(r.post_id),
  }));
}

/** Staff: dismiss a flag, or hide the comment. Hiding is a human decision and is logged. */
export async function staffResolveCommentFlag(actorId: string, flagId: string, action: "dismiss" | "hide") {
  if (!(await isStaffUser(actorId))) throw new Error("Staff only");
  const sql = await getSql();
  const rows = await sql.query(`select comment_id, status from community_comment_flags where id = $1 limit 1`, [flagId]);
  const f: any = rows[0];
  if (!f) throw new Error("Flag not found.");
  if (text(f.status) !== "open") throw new Error("This flag has already been handled.");
  const pr = await sql.query(`select post_id from social_comments where id = $1 limit 1`, [text(f.comment_id)]);
  const postId = text((pr[0] as any)?.post_id);
  if (action === "hide") {
    await sql.query(`update social_comments set status = 'hidden' where id = $1`, [text(f.comment_id)]);
  }
  await sql.query(
    `update community_comment_flags set status = $2, decided_by = $3 where id = $1`,
    [flagId, action === "hide" ? "actioned" : "dismissed", actorId],
  );
  await logModerationEvent(postId, actorId, "comment_" + action, text(f.comment_id));
  return { ok: true };
}

/** Publishes approved updates whose scheduled time has arrived. Called by the cron route only. */
export async function publishDueScheduledPosts(limit = 100) {
  const sql = await getSql();
  const due = await sql.query(
    `update social_posts set status = 'published', reviewed_at = coalesce(reviewed_at, now())
     where id in (
       select id from social_posts
       where status = 'scheduled' and is_community_update = true and scheduled_for <= now()
       order by scheduled_for asc limit $1
     )
     returning id`,
    [Math.min(Math.max(Math.floor(limit), 1), 500)],
  );
  const ids = (due as any[]).map((r) => text(r.id));
  for (const id of ids) {
    await logModerationEvent(id, null, "scheduled_publish");
    await notifyFollowersOfNewUpdate(id);
  }
  return { published: ids.length };
}

/** Save an update, with an optional community. A live update keeps its community until it is reviewed again. */
export async function contributorSavePost(userId: string, input: SaveInput & { communityId?: string }) {
  const { communityId, ...rest } = input;
  const cid = text(communityId).trim();
  const sql = await getSql();
  let before: any = null;
  if (rest.id) {
    const rows = await sql.query(`select status, community_id from social_posts where id = $1 and user_id = $2 limit 1`, [rest.id, userId]);
    before = rows[0] || null;
    if (before && text(before.status) === "published" && cid !== text(before.community_id)) {
      throw new Error("A live update keeps its community. Edit the update and submit it for review to change it.");
    }
  }
  if (cid) await assertActiveCommunity(cid);
  const result = await savePostCore(userId, rest);
  if (result.id) {
    await sql.query(`update social_posts set community_id = $2 where id = $1 and user_id = $3`, [result.id, cid || null, userId]);
  }
  return result;
}

