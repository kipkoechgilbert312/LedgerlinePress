/**
 * Open Feed: people you may know, contact matching, rich composer (camera/live/location/activity).
 */
import { createHash, randomBytes } from "node:crypto";
import { getSql } from "@/lib/db";
import { getSessionUser } from "@/lib/auth/verify.server";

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

function requireUser(context: unknown): string {
  const c = context as { userId?: string; user?: { id?: string } };
  const userId = text(c?.userId || c?.user?.id);
  if (!userId) throw new Error("Sign in required");
  return userId;
}

/** Normalize phone then SHA-256 (server never needs raw contact list after client hashes) */
export function hashPhone(raw: string): string {
  const digits = text(raw).replace(/\D/g, "");
  if (digits.length < 7) return "";
  // keep last 9–12 digits for regional variants
  const key = digits.slice(-12);
  return createHash("sha256").update("ll-contact-v1:" + key).digest("hex");
}

export const listActivitiesFn = async () => {
  try {
    return await q<{ id: string; label: string; icon: string }>(
      `select id, label, icon from social_activity_catalog order by sort_order`,
    );
  } catch {
    return [
      { id: "watching", label: "Watching", icon: "📺" },
      { id: "listening", label: "Listening to", icon: "🎧" },
      { id: "traveling", label: "Traveling to", icon: "✈️" },
      { id: "feeling", label: "Feeling", icon: "💭" },
      { id: "working", label: "Working on", icon: "💼" },
    ];
  }
};

export const openFeedFn = async ({ data, context }: { data: any; context: unknown }) => {
    const requestContext = context as {
    userId?: string;
    user?: { id?: string };
    bearerToken?: string;
  };
  let userId = text(requestContext?.userId || requestContext?.user?.id);
  if (!userId) {
    try {
      const user = await getSessionUser(requestContext?.bearerToken);
      userId = user?.id || "";
    } catch {
      // Open Feed remains publicly accessible when no session is available.
    }
  }
    const limit = Math.min(40, Math.max(5, num(data?.limit) || 20));
    const tab = text(data?.tab || "for_you").toLowerCase() || "for_you";

    let rows: any[] = [];
    try {
      if (tab === "following" && userId) {
        // Read from both follow tables (legacy social_follows + open_feed_follows)
        rows = await q(
          `select sp.*, p.display_name, p.handle, coalesce(p.avatar_url, '') as avatar_url
           from social_posts sp
           join profiles p on p.user_id = sp.user_id
           where sp.is_community_update = false and sp.status = 'published'
             and sp.user_id in (
               select following_id from open_feed_follows where follower_id = $2
               union
               select following_id from social_follows where follower_id = $2
             )
           order by sp.created_at desc limit $1`,
          [limit, userId],
        );
      } else if (tab === "nearby") {
        rows = await q(
          `select sp.*, p.display_name, p.handle, coalesce(p.avatar_url, '') as avatar_url
           from social_posts sp
           join profiles p on p.user_id = sp.user_id
           where sp.is_community_update = false and sp.status = 'published' and coalesce(sp.location_name, '') <> ''
           order by sp.created_at desc limit $1`,
          [limit],
        );
      } else if (tab === "trending") {
        rows = await q(
          `select sp.*, p.display_name, p.handle, coalesce(p.avatar_url, '') as avatar_url
           from social_posts sp
           join profiles p on p.user_id = sp.user_id
           where sp.is_community_update = false and sp.status = 'published'
           order by (coalesce(sp.likes,0)*2 + coalesce(sp.comments,0)*3 + coalesce(sp.shares,0)*4) desc, sp.created_at desc
           limit $1`,
          [limit],
        );
      } else if (tab === "news") {
        // Admin pins for news + posts that look like news shares
        rows = await q(
          `select sp.*, p.display_name, p.handle, coalesce(p.avatar_url, '') as avatar_url
           from social_posts sp
           join profiles p on p.user_id = sp.user_id
           where sp.is_community_update = false and sp.status = 'published'
             and (sp.body ilike '%news%' or sp.body ilike '%update%' or coalesce(sp.activity,'') = 'news')
           order by sp.created_at desc limit $1`,
          [limit],
        );
      } else if (tab === "discussions") {
        rows = await q(
          `select sp.*, p.display_name, p.handle, coalesce(p.avatar_url, '') as avatar_url
           from social_posts sp
           join profiles p on p.user_id = sp.user_id
           where sp.is_community_update = false and sp.status = 'published' and coalesce(sp.comments,0) > 0
           order by sp.comments desc, sp.created_at desc limit $1`,
          [limit],
        );
      } else {
        // for_you default
        rows = await q(
          `select sp.*, p.display_name, p.handle, coalesce(p.avatar_url, '') as avatar_url
           from social_posts sp
           join profiles p on p.user_id = sp.user_id
           where sp.is_community_update = false and sp.status = 'published'
             and (p.open_feed_visible is null or p.open_feed_visible = true)
           order by
             case when sp.live_status = 'live' then 0 else 1 end,
             sp.created_at desc
           limit $1`,
          [limit],
        );
      }
    } catch (e) {
      console.error("[openFeedFn] tab query", tab, e);
      // Fallback: any published posts
      try {
        rows = await q(
          `select sp.*, p.display_name, p.handle, coalesce(p.avatar_url, '') as avatar_url
           from social_posts sp
           join profiles p on p.user_id = sp.user_id
           where sp.is_community_update = false and sp.status = 'published'
           order by sp.created_at desc limit $1`,
          [limit],
        );
      } catch (e2) {
        console.error("[openFeedFn] fallback", e2);
        rows = [];
      }
    }

    // Admin pins for this tab
    let pins: any[] = [];
    try {
      pins = await q(
        `select id, tab, title, body, href, image_url from open_feed_admin_pins
         where active = true and (tab = $1 or tab = 'all')
         order by sort_order, created_at desc limit 10`,
        [tab],
      );
    } catch {
      pins = [];
    }

    let liked = new Set<string>();
    if (userId) {
      try {
        const likes = await q<{ post_id: string }>(
          `select post_id from social_likes where user_id = $1 and post_id = any($2::text[])`,
          [userId, rows.map((r) => text(r.id))],
        );
        liked = new Set(likes.map((l) => text(l.post_id)));
      } catch {
        /* */
      }
    }

    const emptyMessages: Record<string, string> = {
      for_you: "No posts in For you yet. Be the first to share an update with the community.",
      following:
        userId
          ? "Posts from people you follow will appear here. Find people and follow them."
          : "Sign in to see posts from people you follow.",
      nearby: "No nearby posts yet. Share an update with a location to appear here.",
      trending: "Nothing trending yet. Engage with posts to push them into Trending.",
      news: "No news or updates in the community feed yet. Admins can pin news here.",
      discussions: "No active discussions yet. Comment on posts to start one.",
    };

    // People the signed-in user follows (for Following tab)
    let followingPeople: any[] = [];
    if (userId && tab === "following") {
      try {
        followingPeople = await q(
          `select p.user_id, p.display_name, p.handle, coalesce(p.avatar_url,'') as avatar_url,
                  coalesce(p.open_feed_followers,0) as followers
           from profiles p
           where p.user_id in (
             select following_id from open_feed_follows where follower_id = $1
             union
             select following_id from social_follows where follower_id = $1
           )
           order by p.display_name nulls last
           limit 60`,
          [userId],
        );
      } catch (e) {
        console.error("[openFeedFn] followingPeople", e);
        followingPeople = [];
      }
    }

    return {
      tab,
      emptyMessage: emptyMessages[tab] || emptyMessages.for_you,
      followingPeople: (followingPeople || []).map((r) => ({
        id: text(r.user_id),
        name: text(r.display_name) || "Member",
        handle: text(r.handle) || "member",
        avatar: text(r.avatar_url),
        followers: num(r.followers),
      })),
      pins: pins.map((pin) => ({
        id: text(pin.id),
        title: text(pin.title),
        body: text(pin.body),
        href: text(pin.href),
        imageUrl: text(pin.image_url),
      })),
      posts: rows.map((r) => ({
        id: text(r.id),
        userId: text(r.user_id),
        authorName: text(r.display_name) || "Member",
        authorHandle: text(r.handle),
        authorAvatar: text(r.avatar_url),
        body: text(r.body),
        imageUrl: text(r.image_url),
        videoUrl: text(r.video_url),
        locationName: text(r.location_name),
        activity: text(r.activity),
        feeling: text(r.feeling),
        mediaKind: text(r.media_kind) || "text",
        liveStatus: text(r.live_status),
        views: num(r.views),
        likes: num(r.likes),
        comments: num(r.comments),
        shares: num(r.shares),
        likedByMe: liked.has(text(r.id)),
        createdAt: text(r.created_at),
      })),
    };
  };

export const peopleYouMayKnowFn = async ({ context }: { context: unknown }) => {
    const userId = requireUser(context);

    // 1) Matches from uploaded contact hashes
    let fromContacts: Record<string, any>[] = [];
    try {
      fromContacts = await q(
        `select distinct p.user_id, p.display_name, p.handle, coalesce(p.avatar_url,'') as avatar_url,
                'contact' as source, coalesce(c.contact_name,'') as contact_name
         from social_contact_hashes c
         join profiles p on p.phone_hash = c.phone_hash and p.contacts_match_opt_in = true
         where c.user_id = $1
           and p.user_id <> $1
           and p.user_id not in (
             select case when requester_id = $1 then addressee_id else requester_id end
             from social_friendships
             where (requester_id = $1 or addressee_id = $1)
               and status in ('pending','accepted')
           )
         limit 20`,
        [userId],
      );
    } catch {
      fromContacts = [];
    }

    // 2) Mutual-friend style suggestions (friends of friends) + active posters
    let suggested: Record<string, any>[] = [];
    try {
      suggested = await q(
        `select p.user_id, p.display_name, p.handle, coalesce(p.avatar_url,'') as avatar_url,
                'suggested' as source, '' as contact_name
         from profiles p
         where p.user_id <> $1
           and coalesce(p.open_feed_visible, true) = true
           and p.user_id not in (
             select case when requester_id = $1 then addressee_id else requester_id end
             from social_friendships
             where (requester_id = $1 or addressee_id = $1)
               and status in ('pending','accepted')
           )
           and p.user_id not in (select user_id from social_blocks where blocker_id = $1)
         order by coalesce(p.social_followers, 0) desc, p.created_at desc nulls last
         limit 15`,
        [userId],
      );
    } catch {
      try {
        suggested = await q(
          `select user_id, display_name, handle, coalesce(avatar_url,'') as avatar_url,
                  'suggested' as source, '' as contact_name
           from profiles
           where user_id <> $1
           order by created_at desc nulls last
           limit 15`,
          [userId],
        );
      } catch {
        suggested = [];
      }
    }

    const seen = new Set<string>();
    const people = [];
    for (const r of [...fromContacts, ...suggested]) {
      const uid = text(r.user_id);
      if (!uid || seen.has(uid)) continue;
      seen.add(uid);
      people.push({
        userId: uid,
        displayName: text(r.display_name) || "Member",
        handle: text(r.handle),
        avatarUrl: text(r.avatar_url),
        source: text(r.source),
        contactName: text(r.contact_name),
      });
    }
    return { people: people.slice(0, 24) };
  };

/**
 * Client sends pre-hashed phones (or raw; server re-hashes).
 * Does not store the full phone book — only hashes + optional first-name labels.
 */
export const importContactsFn = async ({ data, context }: { data: any; context: unknown }) => {
    const userId = requireUser(context);
    const contacts = Array.isArray(data.contacts) ? data.contacts.slice(0, 500) : [];
    let stored = 0;

    if (data.optInMatch !== false) {
      try {
        // Hash user's own profile phone for inbound matches
        const me = await q<{ phone: string }>(`select coalesce(phone,'') as phone from profiles where user_id = $1`, [
          userId,
        ]);
        const myHash = hashPhone(text(me[0]?.phone));
        if (myHash) {
          await q(
            `update profiles set phone_hash = $2, contacts_match_opt_in = true where user_id = $1`,
            [userId, myHash],
          );
        } else {
          await q(`update profiles set contacts_match_opt_in = true where user_id = $1`, [userId]);
        }
      } catch {
        /* */
      }
    }

    await q(`delete from social_contact_hashes where user_id = $1`, [userId]).catch(() => null);

    for (const c of contacts) {
      const h = text(c.hash) || hashPhone(c.phone);
      if (!h) continue;
      try {
        await q(
          `insert into social_contact_hashes (user_id, phone_hash, contact_name)
           values ($1,$2,$3)
           on conflict (user_id, phone_hash) do update set contact_name = excluded.contact_name`,
          [userId, h, text(c.name).slice(0, 80)],
        );
        stored++;
      } catch {
        /* */
      }
    }

    return {
      stored,
      message: `Imported ${stored} contacts securely (hashed). Open People you may know to see matches.`,
    };
  };

export const setContactsOptInFn = async ({ data, context }: { data: any; context: unknown }) => {
    const userId = requireUser(context);
    await q(`update profiles set contacts_match_opt_in = $2 where user_id = $1`, [userId, !!data.optIn]);
    return { ok: true };
  };

export const createOpenPostFn = async ({ data, context }: { data: any; context: unknown }) => {
    const userId = requireUser(context);
    const body = text(data.body).trim();
    const imageUrl = text(data.imageUrl);
    const videoUrl = text(data.videoUrl);
    const goLive = !!data.goLive;
    if (!body && !imageUrl && !videoUrl && !goLive) {
      throw new Error("Write something, add a photo, or go live.");
    }
    if (goLive) {
      const { assertCanGoLive } = await import("./live-admin-earn.server");
      await assertCanGoLive(userId);
    }
    const postId = id();
    const mediaKind = goLive ? "live" : text(data.mediaKind) || (imageUrl ? "photo" : videoUrl ? "video" : "text");
    const liveStatus = goLive ? "live" : "";

    try {
      await q(
        `insert into social_posts (
           id, user_id, body, image_url, video_url, category, status,
           location_name, location_lat, location_lng, activity, feeling,
           media_kind, live_status, live_started_at
         ) values (
           $1,$2,$3,$4,$5,'open','published',
           $6,$7,$8,$9,$10,
           $11,$12, case when $12 = 'live' then now() else null end
         )`,
        [
          postId,
          userId,
          body.slice(0, 5000),
          imageUrl.slice(0, 2_000_000),
          videoUrl.slice(0, 5000),
          text(data.locationName).slice(0, 200),
          data.locationLat ?? null,
          data.locationLng ?? null,
          text(data.activity).slice(0, 120),
          text(data.feeling).slice(0, 80),
          mediaKind,
          liveStatus,
        ],
      );
    } catch (e) {
      // Fallback if columns missing (pre-migration)
      await q(
        `insert into social_posts (id, user_id, body, image_url, category, status)
         values ($1,$2,$3,$4,'open','published')`,
        [postId, userId, body.slice(0, 5000), imageUrl.slice(0, 2_000_000)],
      );
    }

    return { id: postId, live: goLive };
  };

export const endLiveFn = async ({ data, context }: { data: any; context: unknown }) => {
    const userId = requireUser(context);
    await q(
      `update social_posts set live_status = 'ended', live_ended_at = now(), updated_at = now()
       where id = $1 and user_id = $2 and live_status = 'live'`,
      [text(data.postId), userId],
    );
    return { ok: true };
  };

export const liveNowFn = async () => {
  try {
    const rows = await q(
      `select sp.id, sp.body, sp.user_id, sp.created_at, p.display_name, p.handle
       from social_posts sp
       join profiles p on p.user_id = sp.user_id
       where sp.is_community_update = false and sp.live_status = 'live' and sp.status = 'published'
       order by sp.live_started_at desc nulls last
       limit 20`,
    );
    return {
      lives: rows.map((r) => ({
        id: text(r.id),
        body: text(r.body),
        userId: text(r.user_id),
        authorName: text(r.display_name),
        handle: text(r.handle),
        createdAt: text(r.created_at),
      })),
    };
  } catch {
    return { lives: [] };
  }
};

export const friendRequestOpenFn = async ({ data, context }: { data: any; context: unknown }) => {
    const userId = requireUser(context);
    const to = text(data.toUserId);
    if (!to || to === userId) throw new Error("Invalid user");
    const fid = id();
    try {
      await q(
        `insert into social_friendships (id, requester_id, addressee_id, status)
         values ($1,$2,$3,'pending')
         on conflict do nothing`,
        [fid, userId, to],
      );
    } catch {
      // unique may be on pair — try update
      await q(
        `insert into social_friendships (id, requester_id, addressee_id, status)
         values ($1,$2,$3,'pending')`,
        [fid, userId, to],
      );
    }
    return { ok: true, id: fid };
  };
