/**
 * Open Feed creator: profile, follow, save, earn ledger, payout, monetization apply.
 */
import { randomBytes } from "node:crypto";
import { getSql } from "@/lib/db";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function num(v: unknown) {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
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

/** Idempotent: create Open Feed tables that migration 0173 may not have applied yet. */
let _schemaReady = false;
async function ensureOpenFeedSchema() {
  if (_schemaReady) return;
  const stmts = [
    `create table if not exists social_likes (
      user_id text not null,
      post_id text not null,
      reaction text not null default 'like',
      created_at timestamptz not null default now(),
      primary key (user_id, post_id)
    )`,
    `create table if not exists open_feed_follows (
      follower_id text not null,
      following_id text not null,
      created_at timestamptz not null default now(),
      primary key (follower_id, following_id)
    )`,
    `create index if not exists open_feed_follows_following_idx on open_feed_follows (following_id)`,
    `create table if not exists open_feed_saves (
      user_id text not null,
      post_id text not null,
      created_at timestamptz not null default now(),
      primary key (user_id, post_id)
    )`,
    `create table if not exists open_feed_settings (
      id int primary key default 1,
      ads_enabled boolean not null default true,
      earn_per_like_cents int not null default 10,
      earn_per_comment_cents int not null default 25,
      earn_per_share_cents int not null default 40,
      min_payout_cents int not null default 100000,
      payout_day int not null default 25,
      monetization_min_followers int not null default 1000,
      monetization_deposit_cents int not null default 50000,
      updated_at timestamptz not null default now()
    )`,
    `insert into open_feed_settings (id) values (1) on conflict (id) do nothing`,
    `create table if not exists open_feed_earn_ledger (
      id text primary key,
      user_id text not null,
      post_id text not null default '',
      kind text not null,
      amount_cents int not null default 0,
      meta text not null default '',
      created_at timestamptz not null default now()
    )`,
    `create index if not exists open_feed_earn_ledger_user_idx on open_feed_earn_ledger (user_id, created_at desc)`,
    `create table if not exists social_follows (
      follower_id text not null,
      following_id text not null,
      created_at timestamptz not null default now(),
      primary key (follower_id, following_id)
    )`,
    `alter table profiles add column if not exists open_feed_followers int not null default 0`,
    `alter table profiles add column if not exists open_feed_following int not null default 0`,
    `alter table profiles add column if not exists open_feed_balance_cents int not null default 0`,
    `alter table profiles add column if not exists open_feed_bio text not null default ''`,
    `alter table profiles add column if not exists open_feed_cover_url text not null default ''`,
    `alter table profiles add column if not exists open_feed_payout_method text not null default ''`,
    `alter table profiles add column if not exists open_feed_payout_details text not null default ''`,
    `alter table profiles add column if not exists open_feed_monetized boolean not null default false`,
    // social_likes may already exist with (post_id, user_id) PK — add reaction if missing
    `alter table social_likes add column if not exists reaction text not null default 'like'`,
    `create table if not exists open_feed_payout_requests (
      id text primary key,
      user_id text not null,
      amount_cents int not null default 0,
      method text not null default '',
      details text not null default '',
      status text not null default 'pending',
      admin_note text not null default '',
      created_at timestamptz not null default now(),
      decided_at timestamptz
    )`,
    `create index if not exists open_feed_payout_requests_user_idx on open_feed_payout_requests (user_id, created_at desc)`,
    `create table if not exists open_feed_monetization_applications (
      id text primary key,
      user_id text not null,
      followers_at_apply int not null default 0,
      deposit_cents int not null default 0,
      deposit_ref text not null default '',
      status text not null default 'pending',
      admin_note text not null default '',
      created_at timestamptz not null default now(),
      decided_at timestamptz
    )`,
    `create index if not exists open_feed_monetization_apps_user_idx on open_feed_monetization_applications (user_id, created_at desc)`,
    `create table if not exists social_posts (
      id text primary key,
      user_id text not null,
      body text not null default '',
      image_url text not null default '',
      video_url text not null default '',
      location_name text not null default '',
      status text not null default 'published',
      media_kind text not null default 'text',
      likes int not null default 0,
      comments int not null default 0,
      shares int not null default 0,
      created_at timestamptz not null default now()
    )`,
  ];
  for (const sql of stmts) {
    await q(sql).catch(() => null);
  }
  _schemaReady = true;
}

export async function getOpenFeedSettings() {
  try {
    await ensureOpenFeedSchema();
    const rows = await q(`select * from open_feed_settings where id = 1`);
    const r = rows[0] || {};
    return {
      adsEnabled: r.ads_enabled !== false,
      earnPerLikeCents: num(r.earn_per_like_cents) || 10,
      earnPerCommentCents: num(r.earn_per_comment_cents) || 25,
      earnPerShareCents: num(r.earn_per_share_cents) || 40,
      minPayoutCents: num(r.min_payout_cents) || 100000,
      payoutDay: num(r.payout_day) || 25,
      monetizationMinFollowers: num(r.monetization_min_followers) || 1000,
      monetizationDepositCents: num(r.monetization_deposit_cents) || 50000,
    };
  } catch {
    return {
      adsEnabled: true,
      earnPerLikeCents: 10,
      earnPerCommentCents: 25,
      earnPerShareCents: 40,
      minPayoutCents: 100000,
      payoutDay: 25,
      monetizationMinFollowers: 1000,
      monetizationDepositCents: 50000,
    };
  }
}

export async function saveOpenFeedSettings(context: unknown, data: any) {
  const userId = requireUser(context);
  const admin = await q<{ role: string }>(`select role from profiles where user_id = $1`, [userId]);
  if (!["admin", "super_admin"].includes(String(admin[0]?.role || ""))) throw new Error("Admin only");
  await q(
    `insert into open_feed_settings (id, ads_enabled, earn_per_like_cents, earn_per_comment_cents, earn_per_share_cents,
      min_payout_cents, payout_day, monetization_min_followers, monetization_deposit_cents, updated_at)
     values (1,$1,$2,$3,$4,$5,$6,$7,$8,now())
     on conflict (id) do update set
       ads_enabled = excluded.ads_enabled,
       earn_per_like_cents = excluded.earn_per_like_cents,
       earn_per_comment_cents = excluded.earn_per_comment_cents,
       earn_per_share_cents = excluded.earn_per_share_cents,
       min_payout_cents = excluded.min_payout_cents,
       payout_day = excluded.payout_day,
       monetization_min_followers = excluded.monetization_min_followers,
       monetization_deposit_cents = excluded.monetization_deposit_cents,
       updated_at = now()`,
    [
      data.adsEnabled !== false,
      num(data.earnPerLikeCents) || 10,
      num(data.earnPerCommentCents) || 25,
      num(data.earnPerShareCents) || 40,
      num(data.minPayoutCents) || 100000,
      num(data.payoutDay) || 25,
      num(data.monetizationMinFollowers) || 1000,
      num(data.monetizationDepositCents) || 50000,
    ],
  );
  return { ok: true };
}

export async function creditAuthor(authorId: string, kind: string, amount: number, postId: string) {
  if (!authorId || amount <= 0) return;
  await ensureOpenFeedSchema();
  await q(
    `insert into open_feed_earn_ledger (id, user_id, post_id, kind, amount_cents)
     values ($1,$2,$3,$4,$5)`,
    [id(), authorId, postId, kind, amount],
  ).catch(() => null);
  await q(
    `update profiles set open_feed_balance_cents = coalesce(open_feed_balance_cents,0) + $2 where user_id = $1`,
    [authorId, amount],
  ).catch(() => null);
}

export async function engageLike(context: unknown, postId: string, reaction = "like") {
  return engageLikeRobust(context, postId, reaction);
}

export async function engageLike_legacy(context: unknown, postId: string, reaction = "like") {
  const userId = requireUser(context);
  postId = text(postId);
  if (!postId) throw new Error("postId required");
  const existing = await q(`select 1 from social_likes where user_id = $1 and post_id = $2`, [userId, postId]);
  if (existing.length) {
    await q(`delete from social_likes where user_id = $1 and post_id = $2`, [userId, postId]);
    await q(`update social_posts set likes = greatest(coalesce(likes,1)-1,0) where id = $1`, [postId]).catch(() => null);
    return { ok: true, liked: false };
  }
  await q(`insert into social_likes (user_id, post_id) values ($1,$2) on conflict do nothing`, [userId, postId]);
  // optional reaction column table
  await q(
    `insert into social_reactions (id, post_id, user_id, emoji) values ($1,$2,$3,$4) on conflict do nothing`,
    [id(), postId, userId, reaction.slice(0, 8)],
  ).catch(() => null);
  await q(`update social_posts set likes = coalesce(likes,0)+1 where id = $1`, [postId]).catch(() => null);
  const post = await q<{ user_id: string }>(`select user_id from social_posts where id = $1`, [postId]);
  const settings = await getOpenFeedSettings();
  if (post[0]?.user_id && post[0].user_id !== userId) {
    await creditAuthor(text(post[0].user_id), "like", settings.earnPerLikeCents, postId);
  }
  return { ok: true, liked: true, reaction };
}

export async function engageComment(context: unknown, postId: string, body: string, parentId = "") {
  const userId = requireUser(context);
  postId = text(postId);
  body = text(body).trim().slice(0, 2000);
  if (!postId || !body) throw new Error("Comment required");
  const cid = id();
  try {
    await q(
      `insert into social_comments (id, post_id, user_id, body, parent_id, status) values ($1,$2,$3,$4,$5,'visible')`,
      [cid, postId, userId, body, text(parentId)],
    );
  } catch {
    await q(
      `insert into social_comments (id, post_id, user_id, body, status) values ($1,$2,$3,$4,'visible')`,
      [cid, postId, userId, body],
    );
  }
  await q(`update social_posts set comments = coalesce(comments,0)+1 where id = $1`, [postId]).catch(() => null);
  const post = await q<{ user_id: string }>(`select user_id from social_posts where id = $1`, [postId]);
  const settings = await getOpenFeedSettings();
  if (post[0]?.user_id && post[0].user_id !== userId) {
    await creditAuthor(text(post[0].user_id), "comment", settings.earnPerCommentCents, postId);
  }
  return { ok: true, commentId: cid };
}

export async function engageShare(context: unknown, postId: string) {
  const userId = requireUser(context);
  postId = text(postId);
  await q(`update social_posts set shares = coalesce(shares,0)+1 where id = $1`, [postId]);
  const post = await q<{ user_id: string }>(`select user_id from social_posts where id = $1`, [postId]);
  const settings = await getOpenFeedSettings();
  if (post[0]?.user_id && post[0].user_id !== userId) {
    await creditAuthor(text(post[0].user_id), "share", settings.earnPerShareCents, postId);
  }
  return { ok: true };
}

export async function engageSave(context: unknown, postId: string) {
  const userId = requireUser(context);
  postId = text(postId);
  if (!postId) throw new Error("postId required");
  await ensureOpenFeedSchema();
  const ex = await q(`select 1 from open_feed_saves where user_id = $1 and post_id = $2`, [userId, postId]);
  if (ex.length) {
    await q(`delete from open_feed_saves where user_id = $1 and post_id = $2`, [userId, postId]);
    return { ok: true, saved: false };
  }
  await q(`insert into open_feed_saves (user_id, post_id) values ($1,$2) on conflict do nothing`, [userId, postId]);
  return { ok: true, saved: true };
}

export async function listComments(postId: string) {
  postId = text(postId);
  try {
    const rows = await q(
      `select c.id, c.body, c.parent_id, c.created_at, p.display_name, p.handle, coalesce(p.avatar_url,'') as avatar
       from social_comments c
       join profiles p on p.user_id = c.user_id
       where c.post_id = $1 and coalesce(c.status,'visible') = 'visible'
       order by c.created_at asc limit 100`,
      [postId],
    );
    return rows.map((r) => ({
      id: text(r.id),
      body: text(r.body),
      parentId: text(r.parent_id),
      authorName: text(r.display_name) || "Member",
      authorHandle: text(r.handle),
      authorAvatar: text(r.avatar),
      createdAt: text(r.created_at),
    }));
  } catch {
    return [];
  }
}

export async function followUser(context: unknown, targetId: string) {
  const userId = requireUser(context);
  targetId = text(targetId);
  if (!targetId || targetId === userId) {
    return { ok: false, following: false, error: "Invalid target" };
  }
  try {
    await ensureOpenFeedSchema();
  } catch (e) {
    console.error("[followUser] schema", e);
  }
  try {
    let existing: any[] = [];
    try {
      existing = await q(
        `select 1 from open_feed_follows where follower_id = $1 and following_id = $2`,
        [userId, targetId],
      );
    } catch {
      existing = await q(
        `select 1 from social_follows where follower_id = $1 and following_id = $2`,
        [userId, targetId],
      ).catch(() => [] as any[]);
    }
    if (existing.length) {
      await q(`delete from open_feed_follows where follower_id = $1 and following_id = $2`, [userId, targetId]).catch(() => null);
      await q(`delete from social_follows where follower_id = $1 and following_id = $2`, [userId, targetId]).catch(() => null);
      await q(
        `update profiles set open_feed_followers = greatest(coalesce(open_feed_followers,1)-1,0) where user_id = $1`,
        [targetId],
      ).catch(() => null);
      await q(
        `update profiles set open_feed_following = greatest(coalesce(open_feed_following,1)-1,0) where user_id = $1`,
        [userId],
      ).catch(() => null);
      return { ok: true, following: false };
    }
    await q(
      `insert into open_feed_follows (follower_id, following_id) values ($1,$2) on conflict do nothing`,
      [userId, targetId],
    ).catch(async () => {
      await q(
        `insert into social_follows (follower_id, following_id) values ($1,$2) on conflict do nothing`,
        [userId, targetId],
      );
    });
    await q(
      `insert into social_follows (follower_id, following_id) values ($1,$2) on conflict do nothing`,
      [userId, targetId],
    ).catch(() => null);
    await q(
      `update profiles set open_feed_followers = coalesce(open_feed_followers,0)+1 where user_id = $1`,
      [targetId],
    ).catch(() => null);
    await q(
      `update profiles set open_feed_following = coalesce(open_feed_following,0)+1 where user_id = $1`,
      [userId],
    ).catch(() => null);
    return { ok: true, following: true };
  } catch (e) {
    console.error("[followUser]", e);
    return { ok: false, following: false, error: e instanceof Error ? e.message : "Follow failed" };
  }
}

export async function updateCreatorProfile(context: unknown, data: any) {
  const userId = requireUser(context);
  await ensureOpenFeedSchema().catch(() => null);
  const displayName = text(data.displayName).slice(0, 120);
  const bio = text(data.bio).slice(0, 2000);
  const avatarUrl = text(data.avatarUrl).slice(0, 800);
  const coverUrl = text(data.coverUrl).slice(0, 800);
  const payoutMethod = text(data.payoutMethod).slice(0, 40);
  const payoutDetails = text(data.payoutDetails).slice(0, 500);
  const phone = text(data.phone).slice(0, 40);
  const handle = text(data.handle).replace(/[^a-zA-Z0-9_]/g, "").slice(0, 32).toLowerCase();
  const email = text(data.email).trim().toLowerCase().slice(0, 200);

  await q(
    `update profiles set
       display_name = coalesce(nullif($2,''), display_name),
       open_feed_bio = coalesce($3, open_feed_bio),
       avatar_url = coalesce(nullif($4,''), avatar_url),
       open_feed_cover_url = coalesce(nullif($5,''), open_feed_cover_url),
       open_feed_payout_method = coalesce(nullif($6,''), open_feed_payout_method),
       open_feed_payout_details = coalesce(nullif($7,''), open_feed_payout_details),
       phone = case when $8 <> '' then $8 else phone end
     where user_id = $1`,
    [userId, displayName, bio, avatarUrl, coverUrl, payoutMethod, payoutDetails, phone],
  );

  if (handle) {
    const taken = await q(
      `select user_id from profiles where handle = $1 and user_id <> $2 limit 1`,
      [handle, userId],
    ).catch(() => [] as any[]);
    if (taken.length) throw new Error("That handle is already taken.");
    await q(`update profiles set handle = $2 where user_id = $1`, [userId, handle]).catch(() => null);
  }

  if (email && email.includes("@")) {
    await q(`alter table profiles add column if not exists email text not null default ''`).catch(() => null);
    await q(`update profiles set email = $2 where user_id = $1`, [userId, email]).catch(() => null);
    await q(`update "user" set email = $2 where id = $1`, [userId, email]).catch(() => null);
  }

  return { ok: true };
}

export async function getCreatorDashboard(context: unknown) {
  const userId = requireUser(context);
  const settings = await getOpenFeedSettings();
  const rows = await q(`select * from profiles where user_id = $1`, [userId]);
  const p = rows[0] || {};
  const ledger = await q(
    `select id, kind, amount_cents, post_id, created_at from open_feed_earn_ledger where user_id = $1 order by created_at desc limit 50`,
    [userId],
  ).catch(() => []);
  const payouts = await q(
    `select * from open_feed_payout_requests where user_id = $1 order by created_at desc limit 20`,
    [userId],
  ).catch(() => []);
  const apps = await q(
    `select * from open_feed_monetization_applications where user_id = $1 order by created_at desc limit 5`,
    [userId],
  ).catch(() => []);
  return {
    settings,
    profile: {
      displayName: text(p.display_name),
      handle: text(p.handle),
      bio: text(p.open_feed_bio),
      avatarUrl: text(p.avatar_url),
      coverUrl: text(p.open_feed_cover_url),
      email: text(p.email),
      phone: text(p.phone),
      followers: num(p.open_feed_followers) || num(p.social_followers),
      following: num(p.open_feed_following) || num(p.social_following),
      balanceCents: num(p.open_feed_balance_cents),
      monetized: Boolean(p.open_feed_monetized),
      payoutMethod: text(p.open_feed_payout_method),
      payoutDetails: text(p.open_feed_payout_details),
    },
    ledger: (ledger || []).map((r) => ({
      id: text(r.id),
      kind: text(r.kind),
      amountCents: num(r.amount_cents),
      postId: text(r.post_id),
      createdAt: text(r.created_at),
    })),
    payouts,
    monetizationApps: apps,
  };
}

export async function requestPayout(context: unknown) {
  const userId = requireUser(context);
  const settings = await getOpenFeedSettings();
  const rows = await q(`select open_feed_balance_cents, open_feed_payout_method, open_feed_payout_details, open_feed_monetized from profiles where user_id = $1`, [userId]);
  const p = rows[0];
  if (!p) throw new Error("Profile not found");
  if (!p.open_feed_monetized) throw new Error("Monetization not approved yet");
  const bal = num(p.open_feed_balance_cents);
  if (bal < settings.minPayoutCents) {
    throw new Error(`Minimum payout is ${(settings.minPayoutCents / 100).toFixed(0)} KES. Balance: ${(bal / 100).toFixed(0)} KES.`);
  }
  const day = new Date().getDate();
  // Allow request any day but note payout day
  const rid = id();
  await q(
    `insert into open_feed_payout_requests (id, user_id, amount_cents, method, details, status)
     values ($1,$2,$3,$4,$5,'pending')`,
    [rid, userId, bal, text(p.open_feed_payout_method), text(p.open_feed_payout_details)],
  );
  await q(`update profiles set open_feed_balance_cents = 0 where user_id = $1`, [userId]);
  return { ok: true, requestId: rid, amountCents: bal, payoutDay: settings.payoutDay };
}

export async function applyMonetization(context: unknown, depositRef: string) {
  const userId = requireUser(context);
  const settings = await getOpenFeedSettings();
  const rows = await q(`select open_feed_followers, open_feed_monetized from profiles where user_id = $1`, [userId]);
  const p = rows[0];
  if (!p) throw new Error("Profile not found");
  if (p.open_feed_monetized) return { ok: true, already: true };
  const followers = num(p.open_feed_followers);
  if (followers < settings.monetizationMinFollowers) {
    throw new Error(`Need at least ${settings.monetizationMinFollowers} followers (you have ${followers}).`);
  }
  const aid = id();
  await q(
    `insert into open_feed_monetization_applications (id, user_id, followers_at_apply, deposit_cents, deposit_ref, status)
     values ($1,$2,$3,$4,$5,'pending')`,
    [aid, userId, followers, settings.monetizationDepositCents, text(depositRef).slice(0, 120)],
  );
  return { ok: true, applicationId: aid, depositCents: settings.monetizationDepositCents };
}

export async function adminDecideMonetization(context: unknown, applicationId: string, approve: boolean, note = "") {
  const userId = requireUser(context);
  const admin = await q<{ role: string }>(`select role from profiles where user_id = $1`, [userId]);
  if (!["admin", "super_admin"].includes(String(admin[0]?.role || ""))) throw new Error("Admin only");
  const rows = await q(`select * from open_feed_monetization_applications where id = $1`, [applicationId]);
  if (!rows[0]) throw new Error("Not found");
  await q(
    `update open_feed_monetization_applications set status = $2, admin_note = $3, decided_at = now() where id = $1`,
    [applicationId, approve ? "approved" : "rejected", text(note).slice(0, 500)],
  );
  if (approve) {
    await q(
      `update profiles set open_feed_monetized = true, open_feed_monetized_at = now() where user_id = $1`,
      [text(rows[0].user_id)],
    );
  }
  return { ok: true };
}

export async function createPost(context: unknown, data: any) {
  const userId = requireUser(context);
  const body = text(data.body).trim().slice(0, 5000);
  if (!body && !text(data.imageUrl)) throw new Error("Write something or add a photo.");
  const pid = id();
  await q(
    `insert into social_posts (id, user_id, body, image_url, video_url, location_name, status, media_kind, likes, comments, shares)
     values ($1,$2,$3,$4,$5,$6,'published',$7,0,0,0)`,
    [
      pid,
      userId,
      body,
      text(data.imageUrl).slice(0, 800),
      text(data.videoUrl).slice(0, 800),
      text(data.locationName).slice(0, 120),
      text(data.imageUrl) ? "image" : text(data.videoUrl) ? "video" : "text",
    ],
  );
  return { ok: true, postId: pid };
}


export async function deleteOwnPost(context: unknown, postId: string) {
  const userId = requireUser(context);
  postId = text(postId);
  const rows = await q<{ user_id: string }>(`select user_id from social_posts where id = $1`, [postId]);
  if (!rows[0]) throw new Error("Post not found");
  if (text(rows[0].user_id) !== userId) {
    const admin = await q<{ role: string }>(`select role from profiles where user_id = $1`, [userId]);
    if (!["admin", "super_admin"].includes(String(admin[0]?.role || ""))) {
      throw new Error("You can only delete your own posts");
    }
  }
  await q(`delete from social_comments where post_id = $1`, [postId]).catch(() => null);
  await q(`delete from social_likes where post_id = $1`, [postId]).catch(() => null);
  await q(`delete from open_feed_saves where post_id = $1`, [postId]).catch(() => null);
  await q(`delete from social_posts where id = $1`, [postId]);
  return { ok: true };
}

export async function getPublicProfile(handleOrId: string) {
  const key = text(handleOrId).replace(/^@/, "");
  if (!key) throw new Error("Profile not found");
  let rows = await q(
    `select user_id, display_name, handle, coalesce(avatar_url,'') as avatar_url,
            coalesce(open_feed_bio,'') as bio, coalesce(open_feed_cover_url,'') as cover_url,
            coalesce(open_feed_followers,0) as followers, coalesce(open_feed_following,0) as following,
            coalesce(open_feed_monetized,false) as monetized, coalesce(city,'') as city,
            coalesce(headline,'') as headline
     from profiles where handle = $1 or user_id = $1 limit 1`,
    [key],
  );
  if (!rows[0]) throw new Error("Profile not found");
  const p = rows[0];
  const posts = await q(
    `select sp.*, p.display_name, p.handle, coalesce(p.avatar_url,'') as avatar_url
     from social_posts sp
     join profiles p on p.user_id = sp.user_id
     where sp.user_id = $1 and sp.status = 'published'
     order by sp.created_at desc limit 40`,
    [text(p.user_id)],
  ).catch(() => []);
  return {
    profile: {
      userId: text(p.user_id),
      displayName: text(p.display_name) || "Member",
      handle: text(p.handle),
      avatarUrl: text(p.avatar_url),
      coverUrl: text(p.cover_url),
      bio: text(p.bio),
      followers: num(p.followers),
      following: num(p.following),
      monetized: Boolean(p.monetized),
      city: text(p.city),
      headline: text(p.headline),
    },
    posts: (posts || []).map((r: any) => ({
      id: text(r.id),
      userId: text(r.user_id),
      authorName: text(r.display_name) || "Member",
      authorHandle: text(r.handle),
      authorAvatar: text(r.avatar_url),
      body: text(r.body),
      imageUrl: text(r.image_url),
      videoUrl: text(r.video_url),
      locationName: text(r.location_name),
      likes: num(r.likes),
      comments: num(r.comments),
      shares: num(r.shares),
      createdAt: text(r.created_at),
    })),
  };
}

/** More resilient like that creates social_likes row even if schema is minimal */
export async function engageLikeRobust(context: unknown, postId: string, reaction = "like") {
  const userId = requireUser(context);
  postId = text(postId);
  if (!postId) throw new Error("postId required");
  await ensureOpenFeedSchema();

  const existing = await q(`select reaction from social_likes where user_id = $1 and post_id = $2`, [userId, postId]);
  if (existing.length && (!reaction || reaction === "like" || text(existing[0].reaction) === reaction)) {
    await q(`delete from social_likes where user_id = $1 and post_id = $2`, [userId, postId]);
    await q(`update social_posts set likes = greatest(coalesce(likes,1)-1,0) where id = $1`, [postId]).catch(() => null);
    return { ok: true, liked: false };
  }
  // Count only a genuinely new like. `xmax = 0` is true only when this statement inserted the row,
  // so two concurrent taps cannot both increment the counter.
  let inserted = false;
  try {
    const rows = await q<{ inserted: boolean }>(
      `insert into social_likes (user_id, post_id, reaction) values ($1,$2,$3)
       on conflict (user_id, post_id) do update set reaction = excluded.reaction
       returning (xmax = 0) as inserted`,
      [userId, postId, text(reaction).slice(0, 16) || "like"],
    );
    inserted = rows[0]?.inserted === true;
  } catch {
    // older PK was (post_id, user_id); no RETURNING flag here, so use the pre-check result
    inserted = !existing.length;
    await q(`delete from social_likes where user_id = $1 and post_id = $2`, [userId, postId]).catch(() => null);
    await q(
      `insert into social_likes (user_id, post_id, reaction) values ($1,$2,$3)`,
      [userId, postId, text(reaction).slice(0, 16) || "like"],
    ).catch(async () => {
      await q(
        `insert into social_likes (post_id, user_id) values ($1,$2) on conflict do nothing`,
        [postId, userId],
      );
    });
  }
  if (inserted) {
    await q(`update social_posts set likes = coalesce(likes,0)+1 where id = $1`, [postId]).catch(() => null);
  }
  const post = await q<{ user_id: string }>(`select user_id from social_posts where id = $1`, [postId]);
  const settings = await getOpenFeedSettings();
  if (post[0]?.user_id && text(post[0].user_id) !== userId && inserted) {
    await creditAuthor(text(post[0].user_id), "like", settings.earnPerLikeCents, postId);
  }
  return { ok: true, liked: true, reaction };
}
