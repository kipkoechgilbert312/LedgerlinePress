/**
 * TikTok-style multi-guest: host enables seats, viewers request (+), host accept/invite/disconnect.
 */
import { createServerFn } from "@tanstack/react-start";
import { getSql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function num(v: unknown) {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

async function q<T = Record<string, any>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const db = await getSql();
  const anyDb = db as { query: Function; unsafe?: Function };
  if (typeof anyDb.unsafe === "function") return (await anyDb.unsafe(sql, params)) as T[];
  return (await anyDb.query(sql, params)) as T[];
}

function requireUser(context: unknown) {
  const userId = text((context as { userId?: string }).userId);
  if (!userId) throw new Error("Sign in required");
  return userId;
}

async function requireHost(postId: string, userId: string) {
  const rows = await q(`select host_id, status from social_live_sessions where post_id = $1`, [postId]);
  if (!rows[0] || text(rows[0].host_id) !== userId) throw new Error("Only the host can do that.");
  if (text(rows[0].status) !== "live") throw new Error("Live is not active.");
  return rows[0];
}

async function activeGuestCount(postId: string) {
  const rows = await q(
    `select count(*)::int as c from social_live_guests where post_id = $1 and status = 'active'`,
    [postId],
  );
  return num(rows[0]?.c);
}

/** Host: turn multi-guest on/off and set policy / max / layout */
export const setMultiguestSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      postId: string;
      enabled?: boolean;
      policy?: "off" | "everyone" | "followers";
      maxGuests?: number;
      layout?: "grid" | "panel";
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const postId = text(data.postId);
    await requireHost(postId, userId);
    const enabled = data.enabled !== false && data.policy !== "off";
    const policy = text(data.policy) || (enabled ? "everyone" : "off");
    const maxG = Math.min(8, Math.max(1, num(data.maxGuests) || 4));
    const layout = data.layout === "panel" ? "panel" : "grid";
    await q(
      `update social_live_sessions set
         multiguest_enabled = $2,
         multiguest_policy = $3,
         multiguest_max = $4,
         multiguest_layout = $5
       where post_id = $1`,
      [postId, enabled && policy !== "off", policy === "off" ? "off" : policy, maxG, layout],
    );
    return { ok: true, enabled: enabled && policy !== "off", policy, maxGuests: maxG, layout };
  });

/** Viewer: request to join as guest (TikTok + / Request) */
export const requestMultiguestFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string; mode?: "video" | "audio" }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const postId = text(data.postId);
    const sess = await q(
      `select host_id, status, coalesce(multiguest_enabled, false) as mg,
              coalesce(multiguest_policy, 'everyone') as policy,
              coalesce(multiguest_max, 4) as max_g
       from social_live_sessions where post_id = $1`,
      [postId],
    );
    if (!sess[0] || text(sess[0].status) !== "live") throw new Error("Live is not active.");
    if (text(sess[0].host_id) === userId) throw new Error("You are the host.");
    if (!sess[0].mg || text(sess[0].policy) === "off") {
      throw new Error("Host has not enabled multi-guest.");
    }
    // Blocked?
    const blocked = await q(`select 1 from social_live_blocks where post_id = $1 and user_id = $2`, [
      postId,
      userId,
    ]);
    if (blocked[0]) throw new Error("You are blocked from this live.");

    if (text(sess[0].policy) === "followers") {
      // soft check — if no follows table match, still allow when column missing
      try {
        const fol = await q(
          `select 1 from social_friendships
           where status = 'accepted'
             and ((requester_id = $1 and addressee_id = $2) or (requester_id = $2 and addressee_id = $1))
           limit 1`,
          [userId, text(sess[0].host_id)],
        );
        if (!fol[0]) {
          const f2 = await q(
            `select 1 from follows where follower_id = $1 and followee_id = $2 limit 1`,
            [userId, text(sess[0].host_id)],
          ).catch(() => []);
          if (!f2[0]) throw new Error("Only followers can request to join as guest.");
        }
      } catch (e) {
        if (e instanceof Error && e.message.includes("followers")) throw e;
      }
    }

    const existing = await q(
      `select status from social_live_guests where post_id = $1 and user_id = $2`,
      [postId, userId],
    );
    if (existing[0] && text(existing[0].status) === "active") {
      return { ok: true, status: "active" };
    }
    if (existing[0] && text(existing[0].status) === "pending") {
      return { ok: true, status: "pending" };
    }

    const active = await activeGuestCount(postId);
    if (active >= num(sess[0].max_g)) throw new Error("Guest seats are full.");

    const mode = data.mode === "audio" ? "audio" : "video";
    await q(
      `insert into social_live_guests (post_id, user_id, status, mode, requested_at)
       values ($1,$2,'pending',$3,now())
       on conflict (post_id, user_id) do update set
         status = 'pending', mode = $3, requested_at = now(), left_at = null`,
      [postId, userId, mode],
    );
    return { ok: true, status: "pending" };
  });

/** Host: accept a pending request or invite a viewer */
export const acceptMultiguestFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string; targetUserId: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const postId = text(data.postId);
    const target = text(data.targetUserId);
    await requireHost(postId, userId);
    if (!target || target === userId) throw new Error("Invalid guest.");

    const sess = await q(
      `select coalesce(multiguest_max, 4) as max_g from social_live_sessions where post_id = $1`,
      [postId],
    );
    const active = await activeGuestCount(postId);
    const maxG = num(sess[0]?.max_g) || 4;
    // If already active, ok
    const cur = await q(`select status from social_live_guests where post_id = $1 and user_id = $2`, [
      postId,
      target,
    ]);
    if (cur[0] && text(cur[0].status) === "active") return { ok: true, status: "active" };
    if (active >= maxG) throw new Error("Guest seats are full.");

    const seat = active + 1;
    await q(
      `insert into social_live_guests (post_id, user_id, status, mode, seat, requested_at, accepted_at)
       values ($1,$2,'active','video',$3,now(),now())
       on conflict (post_id, user_id) do update set
         status = 'active', seat = $3, accepted_at = now(), left_at = null`,
      [postId, target, seat],
    );
    await q(
      `insert into social_live_peers (post_id, peer_id, role, last_seen)
       values ($1,$2,'guest',now())
       on conflict (post_id, peer_id) do update set role = 'guest', last_seen = now()`,
      [postId, target],
    );
    return { ok: true, status: "active", seat };
  });

/** Host: invite (same as accept but marks invited first if not pending) */
export const inviteMultiguestFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string; targetUserId: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const postId = text(data.postId);
    const target = text(data.targetUserId);
    await requireHost(postId, userId);
    await q(
      `insert into social_live_guests (post_id, user_id, status, mode, requested_at)
       values ($1,$2,'invited','video',now())
       on conflict (post_id, user_id) do update set status = 'invited', requested_at = now()`,
      [postId, target],
    );
    return { ok: true, status: "invited" };
  });

/** Viewer: accept host invite → become active guest */
export const acceptInviteMultiguestFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const postId = text(data.postId);
    const row = await q(
      `select status from social_live_guests where post_id = $1 and user_id = $2`,
      [postId, userId],
    );
    if (!row[0] || text(row[0].status) !== "invited") {
      throw new Error("No pending invite.");
    }
    const sess = await q(
      `select coalesce(multiguest_max, 4) as max_g from social_live_sessions where post_id = $1`,
      [postId],
    );
    const active = await activeGuestCount(postId);
    if (active >= num(sess[0]?.max_g)) throw new Error("Guest seats are full.");
    const seat = active + 1;
    await q(
      `update social_live_guests set status = 'active', seat = $3, accepted_at = now()
       where post_id = $1 and user_id = $2`,
      [postId, userId, seat],
    );
    await q(
      `insert into social_live_peers (post_id, peer_id, role, last_seen)
       values ($1,$2,'guest',now())
       on conflict (post_id, peer_id) do update set role = 'guest', last_seen = now()`,
      [postId, userId],
    );
    return { ok: true, status: "active", seat };
  });

export const declineMultiguestFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string; targetUserId?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const postId = text(data.postId);
    const target = text(data.targetUserId) || userId;
    if (target !== userId) {
      await requireHost(postId, userId);
    }
    await q(
      `update social_live_guests set status = 'declined', left_at = now()
       where post_id = $1 and user_id = $2`,
      [postId, target],
    );
    return { ok: true };
  });

export const kickMultiguestFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string; targetUserId: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const postId = text(data.postId);
    const target = text(data.targetUserId);
    await requireHost(postId, userId);
    await q(
      `update social_live_guests set status = 'kicked', left_at = now()
       where post_id = $1 and user_id = $2`,
      [postId, target],
    );
    await q(`update social_live_peers set role = 'viewer' where post_id = $1 and peer_id = $2`, [
      postId,
      target,
    ]).catch(() => null);
    return { ok: true };
  });

export const leaveMultiguestFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const postId = text(data.postId);
    await q(
      `update social_live_guests set status = 'left', left_at = now()
       where post_id = $1 and user_id = $2`,
      [postId, userId],
    );
    await q(`update social_live_peers set role = 'viewer' where post_id = $1 and peer_id = $2`, [
      postId,
      userId,
    ]).catch(() => null);
    return { ok: true };
  });

export const listMultiguestFn = createServerFn({ method: "GET" })
  .validator((d: { postId: string }) => d)
  .handler(async ({ data }) => {
    const postId = text(data.postId);
    try {
      const sess = await q(
        `select coalesce(multiguest_enabled, false) as enabled,
                coalesce(multiguest_policy, 'everyone') as policy,
                coalesce(multiguest_max, 4) as max_g,
                coalesce(multiguest_layout, 'grid') as layout,
                host_id
         from social_live_sessions where post_id = $1`,
        [postId],
      );
      if (!sess[0]) {
        return {
          enabled: false,
          policy: "off",
          maxGuests: 4,
          layout: "grid",
          hostId: "",
          guests: [],
          pending: [],
        };
      }
      const guests = await q(
        `select g.user_id, g.status, g.mode, g.seat, g.requested_at, g.accepted_at,
                p.display_name, p.handle, coalesce(p.avatar_url,'') as avatar_url
         from social_live_guests g
         left join profiles p on p.user_id = g.user_id
         where g.post_id = $1 and g.status in ('active','pending','invited')
         order by case g.status when 'active' then 0 when 'pending' then 1 else 2 end, g.seat, g.requested_at`,
        [postId],
      );
      const map = (r: Record<string, any>) => ({
        userId: text(r.user_id),
        status: text(r.status),
        mode: text(r.mode),
        seat: num(r.seat),
        name: text(r.display_name) || text(r.handle) || "Guest",
        handle: text(r.handle),
        avatarUrl: text(r.avatar_url),
      });
      const all = guests.map(map);
      return {
        enabled: !!sess[0].enabled && text(sess[0].policy) !== "off",
        policy: text(sess[0].policy),
        maxGuests: num(sess[0].max_g) || 4,
        layout: text(sess[0].layout) || "grid",
        hostId: text(sess[0].host_id),
        guests: all.filter((g) => g.status === "active"),
        pending: all.filter((g) => g.status === "pending" || g.status === "invited"),
      };
    } catch {
      return {
        enabled: false,
        policy: "off",
        maxGuests: 4,
        layout: "grid",
        hostId: "",
        guests: [],
        pending: [],
      };
    }
  });
