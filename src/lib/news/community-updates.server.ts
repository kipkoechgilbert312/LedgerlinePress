/** Community update submission and moderation. Every ordinary submission enters review; staff decide. */
import { randomBytes } from "node:crypto";
import { getSql } from "@/lib/db";
import { findDuplicate, spamFlags } from "./community-quality";
import {
  submissionAllowed, scheduleErrors, approvalStatus, rejectionReasonOk,
  normaliseBody, splitParagraphs, photosErrors, orderPhotos, type PhotoInput,
} from "./community-studio-rules";

const STAFF = new Set(["admin", "super_admin", "editor"]);
const text = (v: unknown) => (v == null ? "" : String(v));
const hex = () => randomBytes(10).toString("hex");

async function roleOf(userId: string) {
  const sql = await getSql();
  const r = await sql.query(`select role from profiles where user_id = $1 limit 1`, [userId]);
  return text((r[0] as any)?.role).toLowerCase();
}

import { logModerationEvent } from "./community-log.server";
export { logModerationEvent };
import { awardReporterApproval } from "./community-reporter-rewards.server";
import { notifyFollowersOfNewUpdate } from "./community-follow-notify.server";

/** Counts submitted updates in the last hour and day, and refuses when a non-staff limit is reached. */
export async function checkSubmitGate(userId: string, isStaff: boolean) {
  const sql = await getSql();
  const counts = await sql.query(
    `select count(*) filter (where submitted_at > now() - interval '1 hour')::int as hour,
            count(*) filter (where submitted_at > now() - interval '1 day')::int as day
     from social_posts where user_id = $1 and is_community_update = true and submitted_at is not null`,
    [userId],
  );
  const c: any = counts[0] || {};
  const gate = submissionAllowed({ submittedLastHour: Number(c.hour) || 0, submittedLastDay: Number(c.day) || 0, isStaff });
  if (!gate.ok) throw new Error(gate.reason);
}

/** Spam and duplicate signals for the reviewer. Never publishes or rejects. */
export async function reviewSignals(userId: string, body: string) {
  const sql = await getSql();
  const recent = await sql.query(
    `select count(*)::int as n from social_posts where user_id = $1 and is_community_update = true and created_at > now() - interval '1 hour'`,
    [userId],
  );
  const flags = spamFlags({ body, postsLastHour: Number((recent[0] as any)?.n || 0) });
  const others = await sql.query(
    `select id, body from social_posts where is_community_update = true and status in ('pending','published')
       and created_at > now() - interval '30 days' order by created_at desc limit 300`,
  );
  const duplicateOf = findDuplicate(body, (others as any[]).map((r) => ({ id: text(r.id), body: text(r.body) })));
  return { flags, duplicateOf };
}

export type SubmitInput = {
  categoryId: string; body: string; imageUrl?: string; photos?: PhotoInput[];
  copyrightDeclared?: boolean; scheduledFor?: string | null;
};

/** Photos from the photo list, or from the older single-photo fields. */
export function resolvePhotos(input: { imageUrl?: string; copyrightDeclared?: boolean; photos?: PhotoInput[] }): PhotoInput[] {
  if (Array.isArray(input.photos)) {
    return input.photos.map((p) => ({
      url: text((p as any)?.url).trim(),
      placement: Number((p as any)?.placement) || 0,
      copyrightDeclared: !!(p as any)?.copyrightDeclared,
    }));
  }
  const url = text(input.imageUrl).trim();
  return url ? [{ url, placement: 0, copyrightDeclared: !!input.copyrightDeclared }] : [];
}

/** Replaces an update's photos. The first photo in display order also fills the card image. */
export async function saveMedia(postId: string, photos: PhotoInput[]) {
  const sql = await getSql();
  await sql.query(`delete from community_post_media where post_id = $1`, [postId]);
  const ordered = orderPhotos(photos);
  for (let i = 0; i < ordered.length; i++) {
    const p = ordered[i];
    await sql.query(
      `insert into community_post_media (id, post_id, url, placement, position, copyright_declared) values ($1,$2,$3,$4,$5,$6)`,
      [hex(), postId, p.url, p.placement, i, p.copyrightDeclared],
    );
  }
  await sql.query(
    `update social_posts set image_url = $2, copyright_declared = $3 where id = $1`,
    [postId, ordered[0]?.url || "", ordered.length > 0 && ordered.every((p) => p.copyrightDeclared)],
  );
}

export async function submitCommunityUpdate(userId: string, input: SubmitInput) {
  if (!userId) throw new Error("Sign in to share an update.");
  const body = normaliseBody(input.body);
  if (body.length < 20 || body.length > 1000) throw new Error("Write between 20 and 1000 characters.");
  const photos = resolvePhotos(input);
  const photoErrs = photosErrors(photos, splitParagraphs(body).length);
  if (photoErrs.length) throw new Error(photoErrs[0]);
  const sql = await getSql();
  const cat = await sql.query(`select id, enabled, moderation_policy from community_categories where id = $1`, [text(input.categoryId)]);
  const c: any = cat[0];
  if (!c || c.enabled !== true) throw new Error("Choose an open category.");
  const staff = STAFF.has(await roleOf(userId));
  await checkSubmitGate(userId, staff);
  const sched = input.scheduledFor ? text(input.scheduledFor) : null;
  if (sched) {
    const errs = scheduleErrors(sched, Date.now());
    if (errs.length) throw new Error(errs[0]);
  }
  const status = staff ? approvalStatus(sched, Date.now()) : "pending";
  const { flags, duplicateOf } = staff ? { flags: [] as string[], duplicateOf: null as string | null } : await reviewSignals(userId, body);
  const id = hex();
  await sql.query(
    `insert into social_posts (id, user_id, body, image_url, category, status, is_community_update, community_category_id,
        community_kind, moderation_flags, possible_duplicate_of, submitted_at, copyright_declared, scheduled_for)
     values ($1,$2,$3,'',$4,$5,true,$4,'user',$6,$7,now(),false,$8)`,
    [id, userId, body, text(c.id), status, flags.join(","), duplicateOf, sched],
  );
  await saveMedia(id, photos);
  await logModerationEvent(id, userId, "submit", status);
  return { ok: true, id, status, flags };
}

export async function listCommunityQueue(actorId: string) {
  if (!STAFF.has(await roleOf(actorId))) throw new Error("Not authorised.");
  const sql = await getSql();
  const rows = await sql.query(
    `select sp.id, sp.body, sp.image_url, sp.status, sp.created_at, cc.name as category_name, p.community_reporter_approved,
            sp.moderation_flags, sp.possible_duplicate_of,
            coalesce(nullif(p.display_name,''),'Community member') as author_name
     from social_posts sp
     join community_categories cc on cc.id = sp.community_category_id
     left join profiles p on p.user_id = sp.user_id
     where sp.is_community_update = true and sp.status = 'pending'
     order by (coalesce(p.community_reporter_approved, false)) desc, sp.created_at asc limit 200`,
  );
  return (rows as any[]).map((r) => ({
    id: text(r.id), body: text(r.body), imageUrl: text(r.image_url), status: text(r.status),
    categoryName: text(r.category_name), authorName: text(r.author_name), createdAt: new Date(r.created_at).toISOString(),
    verifiedReporter: r.community_reporter_approved === true,
    flags: text(r.moderation_flags) ? text(r.moderation_flags).split(",") : [],
    duplicateOf: text(r.possible_duplicate_of),
  }));
}

export async function moderateCommunityUpdate(
  actorId: string,
  id: string,
  action: "approve" | "reject" | "feature" | "unfeature",
  reason = "",
) {
  if (!STAFF.has(await roleOf(actorId))) throw new Error("Not authorised.");
  const sql = await getSql();
  if (action === "approve") {
    const pr = await sql.query(`select scheduled_for from social_posts where id = $1 and is_community_update = true limit 1`, [id]);
    const sf = (pr[0] as any)?.scheduled_for;
    const next = approvalStatus(sf ? new Date(sf).toISOString() : null, Date.now());
    await sql.query(
      `update social_posts set status = $3, reviewed_by = $2, reviewed_at = now(), rejection_reason = '' where id = $1 and is_community_update = true`,
      [id, actorId, next],
    );
    await logModerationEvent(id, actorId, "approve", next);
    if (next === "published") await awardReporterApproval(id).catch((e) => console.error("[reporter-reward]", e));
    if (next === "published") await notifyFollowersOfNewUpdate(id);
  } else if (action === "reject") {
    if (!rejectionReasonOk(reason)) throw new Error("Give the contributor a reason of 10 to 500 characters.");
    await sql.query(
      `update social_posts set status = 'rejected', reviewed_by = $2, reviewed_at = now(), rejection_reason = $3 where id = $1 and is_community_update = true`,
      [id, actorId, reason.trim()],
    );
    await logModerationEvent(id, actorId, "reject", reason.trim());
  } else if (action === "feature") {
    await sql.query(
      `update social_posts set featured_at = now(), reviewed_by = $2 where id = $1 and is_community_update = true and status = 'published'`,
      [id, actorId],
    );
    await logModerationEvent(id, actorId, "feature");
  } else {
    await sql.query(`update social_posts set featured_at = null where id = $1 and is_community_update = true`, [id]);
    await logModerationEvent(id, actorId, "unfeature");
  }
  return { ok: true };
}

/** Open categories for the submit form. Public. */
export async function listOpenCategories() {
  const sql = await getSql();
  const rows = await sql.query(`select id, slug, name, description from community_categories where enabled = true order by sort_order, name`);
  return (rows as any[]).map((r) => ({ id: text(r.id), slug: text(r.slug), name: text(r.name), description: text(r.description) }));
}

/** One published update, with the viewer's like state. Unpublished updates are never returned. */
export async function getCommunityUpdate(viewerId: string, id: string) {
  const sql = await getSql();
  const rows = await sql.query(
    `select sp.id, sp.body, sp.image_url, sp.created_at, sp.likes, sp.comments, sp.shares, sp.views,
            cc.name as category_name, cc.slug as category_slug,
            coalesce(nullif(p.display_name,''),'Community member') as author_name,
            (select count(*)::int from social_emoji_reactions e where e.target_type = 'post' and e.target_id = sp.id) as reactions,
            exists(select 1 from social_likes l where l.post_id = sp.id and l.user_id = $2) as viewer_liked
     from social_posts sp
     join community_categories cc on cc.id = sp.community_category_id
     left join profiles p on p.user_id = sp.user_id
     where sp.id = $1 and sp.is_community_update = true and sp.status = 'published'
     limit 1`,
    [id, viewerId || ""],
  );
  const r: any = rows[0];
  if (!r) return null;
  const media = await sql.query(`select url, placement from community_post_media where post_id = $1 order by placement, position`, [id]);
  const photos = (media as any[]).length
    ? (media as any[]).map((m) => ({ url: text(m.url), placement: Number(m.placement) || 0 }))
    : (text(r.image_url) ? [{ url: text(r.image_url), placement: 0 }] : []);
  const comm = await sql.query(`select c.id, c.slug, c.name from social_posts sp join communities c on c.id = sp.community_id where sp.id = $1 limit 1`, [id]);
  const community = (comm as any[])[0] ? { id: text((comm as any[])[0].id), slug: text((comm as any[])[0].slug), name: text((comm as any[])[0].name) } : null;
  return {
    photos,
    community,
    id: text(r.id), body: text(r.body), imageUrl: text(r.image_url), createdAt: new Date(r.created_at).toISOString(),
    likes: Number(r.likes) || 0, comments: Number(r.comments) || 0, shares: Number(r.shares) || 0,
    views: Number(r.views) || 0, reactions: Number(r.reactions) || 0, viewerLiked: r.viewer_liked === true,
    categoryName: text(r.category_name), categorySlug: text(r.category_slug), authorName: text(r.author_name),
  };
}
