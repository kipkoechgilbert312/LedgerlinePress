/**
 * Open Feed social parity: edit/delete posts & statuses, profile/cover, follow, earnings snapshot.
 */
import { randomBytes } from "node:crypto";
import { getSql } from "@/lib/db";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function id() {
  return randomBytes(12).toString("hex");
}
async function q<T = Record<string, any>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const db = await getSql();
  const anyDb = db as { query: Function; unsafe?: Function };
  if (typeof anyDb.unsafe === "function") return (await anyDb.unsafe(sql, params)) as T[];
  return (await anyDb.query(sql, params)) as T[];
}
function requireUser(context: unknown) {
  const c = context as { userId?: string; user?: { id?: string } };
  const userId = text(c?.userId || c?.user?.id);
  if (!userId) throw new Error("Sign in required");
  return userId;
}

/** Edit own social post body / media */
export async function editOpenPostFn({ data, context }: { data: any; context: unknown }) {
  const userId = requireUser(context);
  const postId = text(data.postId);
  const body = text(data.body).trim().slice(0, 8000);
  const imageUrl = data.imageUrl != null ? text(data.imageUrl).slice(0, 2000) : null;
  const row = await q(`select user_id, body from social_posts where id = $1 and deleted_at is null`, [postId]);
  if (!row[0] || text(row[0].user_id) !== userId) throw new Error("You can only edit your own posts.");
  if (!body && !imageUrl) throw new Error("Post cannot be empty.");
  await q(
    `update social_posts set
       body_original = case when body_original = '' then body else body_original end,
       body = $2,
       image_url = coalesce($3, image_url),
       edited_at = now(),
       updated_at = now()
     where id = $1`,
    [postId, body, imageUrl],
  );
  return { ok: true, postId };
}

/** Soft-delete own post */
export async function deleteOpenPostFn({ data, context }: { data: any; context: unknown }) {
  const userId = requireUser(context);
  const postId = text(data.postId);
  const row = await q(`select user_id from social_posts where id = $1 and deleted_at is null`, [postId]);
  if (!row[0] || text(row[0].user_id) !== userId) throw new Error("You can only delete your own posts.");
  await q(`update social_posts set deleted_at = now(), updated_at = now() where id = $1`, [postId]);
  return { ok: true };
}

/** Soft-delete own status/story */
export async function deleteOpenFeedStatusFn({ data, context }: { data: any; context: unknown }) {
  const userId = requireUser(context);
  const statusId = text(data.statusId);
  const row = await q(`select user_id from open_feed_statuses where id = $1 and deleted_at is null`, [statusId]);
  if (!row[0] || text(row[0].user_id) !== userId) throw new Error("You can only delete your own status.");
  await q(`update open_feed_statuses set deleted_at = now() where id = $1`, [statusId]);
  return { ok: true };
}

/** Update avatar and/or cover (Open Feed profile chrome) */
export async function updateOpenFeedProfileMediaFn({ data, context }: { data: any; context: unknown }) {
  const userId = requireUser(context);
  const avatarUrl = data.avatarUrl != null ? text(data.avatarUrl).slice(0, 2000) : null;
  const coverUrl = data.coverUrl != null ? text(data.coverUrl).slice(0, 2000) : null;
  const bio = data.bio != null ? text(data.bio).slice(0, 500) : null;
  if (avatarUrl == null && coverUrl == null && bio == null) throw new Error("Nothing to update.");
  const sets: string[] = [];
  const params: unknown[] = [userId];
  if (avatarUrl != null) {
    params.push(avatarUrl);
    sets.push(`avatar_url = $${params.length}`);
  }
  if (coverUrl != null) {
    params.push(coverUrl);
    sets.push(`cover_url = $${params.length}`);
    sets.push(`banner_url = $${params.length}`);
  }
  if (bio != null) {
    params.push(bio);
    sets.push(`open_feed_bio = $${params.length}`);
  }
  await q(`update profiles set ${sets.join(", ")} where user_id = $1`, params);
  return { ok: true, avatarUrl: avatarUrl || undefined, coverUrl: coverUrl || undefined };
}

/** Follow / unfollow */
export async function toggleFollowOpenFn({ data, context }: { data: any; context: unknown }) {
  const userId = requireUser(context);
  const targetId = text(data.targetId || data.userId);
  if (!targetId || targetId === userId) throw new Error("Invalid user.");
  const existing = await q(
    `select 1 from social_follows where follower_id = $1 and following_id = $2`,
    [userId, targetId],
  );
  if (existing[0]) {
    await q(`delete from social_follows where follower_id = $1 and following_id = $2`, [userId, targetId]);
    await q(`update profiles set social_followers = greatest(0, social_followers - 1) where user_id = $1`, [targetId]).catch(() => null);
    await q(`update profiles set social_following = greatest(0, social_following - 1) where user_id = $1`, [userId]).catch(() => null);
    return { ok: true, following: false };
  }
  await q(
    `insert into social_follows (follower_id, following_id) values ($1,$2) on conflict do nothing`,
    [userId, targetId],
  );
  await q(`update profiles set social_followers = social_followers + 1 where user_id = $1`, [targetId]).catch(() => null);
  await q(`update profiles set social_following = social_following + 1 where user_id = $1`, [userId]).catch(() => null);
  return { ok: true, following: true };
}

/** Creator dashboard snapshot: engagement, earnings, min withdraw, payment methods */
export async function openFeedCreatorDashboardFn({ context }: { context: unknown }) {
  const userId = requireUser(context);
  const profile = await q(
    `select display_name, handle, coalesce(avatar_url,'') as avatar_url, coalesce(cover_url,'') as cover_url,
            coalesce(open_feed_bio,'') as open_feed_bio,
            coalesce(social_followers,0) as social_followers,
            coalesce(social_following,0) as social_following
     from profiles where user_id = $1`,
    [userId],
  );
  const posts = await q(
    `select id, body, coalesce(likes,0) as likes, coalesce(comments,0) as comments,
            coalesce(shares,0) as shares, coalesce(views,0) as views, created_at, edited_at
     from social_posts where user_id = $1 and deleted_at is null
     order by created_at desc limit 40`,
    [userId],
  );
  const earnRows = await q(
    `select coalesce(sum(amount_cents),0)::int as total
     from open_feed_earnings where user_id = $1`,
    [userId],
  ).catch(() => [{ total: 0 }]);
  let minWithdraw = 50000; // 500 KES default in cents
  let withdrawEnabled = false;
  let earnEnabled = true;
  try {
    const settings = await q(
      `select key, value from site_settings where key in (
         'social_min_withdraw_cents','social_user_withdraw_enabled','open_feed_earn_enabled','social_monetize_min_followers'
       )`,
    );
    for (const s of settings) {
      if (s.key === "social_min_withdraw_cents") minWithdraw = parseInt(String(s.value), 10) || minWithdraw;
      if (s.key === "social_user_withdraw_enabled") withdrawEnabled = String(s.value) === "1" || s.value === true || s.value === "true";
      if (s.key === "open_feed_earn_enabled") earnEnabled = String(s.value) !== "0" && s.value !== false;
    }
  } catch { /* settings table may vary */ }

  let methods: any[] = [];
  try {
    methods = await q(
      `select id, method, account_name, account_number, phone, bank_name, is_default
       from user_payment_methods where user_id = $1 order by is_default desc, created_at desc`,
      [userId],
    );
  } catch {
    methods = [];
  }

  const totalEarn = Number((earnRows[0] as any)?.total || 0);
  const engagement = (posts as any[]).reduce(
    (acc, p) => {
      acc.likes += Number(p.likes || 0);
      acc.comments += Number(p.comments || 0);
      acc.shares += Number(p.shares || 0);
      acc.views += Number(p.views || 0);
      return acc;
    },
    { likes: 0, comments: 0, shares: 0, views: 0 },
  );

  return {
    profile: profile[0] || null,
    posts,
    engagement,
    earningsCents: totalEarn,
    minWithdrawCents: minWithdraw,
    withdrawEnabled,
    earnEnabled,
    paymentMethods: methods,
    canWithdraw: withdrawEnabled && totalEarn >= minWithdraw,
  };
}
