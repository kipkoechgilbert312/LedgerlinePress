/**
 * TikTok-style LIVE: mute/block, comments toggle, flower gifts (points), match game.
 */
import { randomBytes } from "node:crypto";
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
  const userId = text((context as { userId?: string }).userId);
  if (!userId) throw new Error("Sign in required");
  return userId;
}

async function requireHost(postId: string, userId: string) {
  const rows = await q(`select host_id, status from social_live_sessions where post_id = $1`, [postId]);
  if (!rows[0] || text(rows[0].host_id) !== userId) throw new Error("Only the host can do that.");
  return rows[0];
}

async function isBlockedOrMuted(postId: string, userId: string): Promise<{ blocked: boolean; muted: boolean }> {
  const blocked = await q(`select 1 from social_live_blocks where post_id = $1 and user_id = $2`, [postId, userId]);
  if (blocked[0]) return { blocked: true, muted: true };
  const muted = await q(
    `select 1 from social_live_mutes where post_id = $1 and user_id = $2
     and (expires_at is null or expires_at > now())`,
    [postId, userId],
  );
  return { blocked: false, muted: !!muted[0] };
}

// ── Host moderation ──────────────────────────────────────────────

export const setLiveCommentsEnabledFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string; enabled: boolean }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    await requireHost(text(data.postId), userId);
    await q(`update social_live_sessions set comments_enabled = $2 where post_id = $1`, [
      text(data.postId),
      !!data.enabled,
    ]);
    return { ok: true, commentsEnabled: !!data.enabled };
  });

export const muteLiveViewerFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string; targetUserId: string; minutes?: number; reason?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const postId = text(data.postId);
    const target = text(data.targetUserId);
    if (!target || target === userId) throw new Error("Invalid target");
    await requireHost(postId, userId);
    const minutes = Math.min(24 * 60, Math.max(0, num(data.minutes) || 0));
    const expires =
      minutes > 0 ? new Date(Date.now() + minutes * 60_000).toISOString() : null;
    await q(
      `insert into social_live_mutes (post_id, user_id, muted_by, reason, expires_at)
       values ($1,$2,$3,$4,$5)
       on conflict (post_id, user_id) do update set
         muted_by = $3, reason = $4, expires_at = $5, created_at = now()`,
      [postId, target, userId, text(data.reason).slice(0, 200), expires],
    );
    return { ok: true, expiresAt: expires };
  });

export const unmuteLiveViewerFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string; targetUserId: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    await requireHost(text(data.postId), userId);
    await q(`delete from social_live_mutes where post_id = $1 and user_id = $2`, [
      text(data.postId),
      text(data.targetUserId),
    ]);
    return { ok: true };
  });

export const blockLiveViewerFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string; targetUserId: string; reason?: string; permanent?: boolean }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const postId = text(data.postId);
    const target = text(data.targetUserId);
    if (!target || target === userId) throw new Error("Invalid target");
    await requireHost(postId, userId);
    await q(
      `insert into social_live_blocks (post_id, user_id, blocked_by, reason)
       values ($1,$2,$3,$4)
       on conflict (post_id, user_id) do update set reason = $4, blocked_by = $3`,
      [postId, target, userId, text(data.reason).slice(0, 200)],
    );
    // Also mute
    await q(
      `insert into social_live_mutes (post_id, user_id, muted_by, reason, expires_at)
       values ($1,$2,$3,'blocked',null)
       on conflict (post_id, user_id) do update set expires_at = null, reason = 'blocked'`,
      [postId, target, userId],
    );
    if (data.permanent) {
      await q(
        `insert into social_blocks (blocker_id, blocked_id) values ($1,$2) on conflict do nothing`,
        [userId, target],
      ).catch(() => null);
    }
    // Remove peer so they drop from stream signaling
    await q(`delete from social_live_peers where post_id = $1 and peer_id = $2`, [postId, target]).catch(
      () => null,
    );
    return { ok: true };
  });

export const unblockLiveViewerFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string; targetUserId: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    await requireHost(text(data.postId), userId);
    await q(`delete from social_live_blocks where post_id = $1 and user_id = $2`, [
      text(data.postId),
      text(data.targetUserId),
    ]);
    await q(`delete from social_live_mutes where post_id = $1 and user_id = $2`, [
      text(data.postId),
      text(data.targetUserId),
    ]);
    return { ok: true };
  });

export const hideLiveCommentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string; commentId: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    await requireHost(text(data.postId), userId);
    await q(
      `update social_comments set hidden = true, hidden_by = $3, status = 'hidden'
       where id = $1 and post_id = $2`,
      [text(data.commentId), text(data.postId), userId],
    ).catch(async () => {
      await q(`update social_comments set status = 'hidden' where id = $1 and post_id = $2`, [
        text(data.commentId),
        text(data.postId),
      ]);
    });
    return { ok: true };
  });

export const listLiveModerationFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { postId: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const postId = text(data.postId);
    await requireHost(postId, userId);
    const mutes = await q(
      `select m.user_id, m.reason, m.expires_at, p.display_name, p.handle
       from social_live_mutes m
       left join profiles p on p.user_id = m.user_id
       where m.post_id = $1 and (m.expires_at is null or m.expires_at > now())`,
      [postId],
    );
    const blocks = await q(
      `select b.user_id, b.reason, p.display_name, p.handle
       from social_live_blocks b
       left join profiles p on p.user_id = b.user_id
       where b.post_id = $1`,
      [postId],
    );
    const sess = await q(`select comments_enabled, gifts_enabled from social_live_sessions where post_id = $1`, [
      postId,
    ]);
    return {
      commentsEnabled: sess[0] ? sess[0].comments_enabled !== false : true,
      giftsEnabled: sess[0] ? sess[0].gifts_enabled !== false : true,
      mutes: mutes.map((r) => ({
        userId: text(r.user_id),
        name: text(r.display_name) || text(r.handle),
        reason: text(r.reason),
        expiresAt: text(r.expires_at),
      })),
      blocks: blocks.map((r) => ({
        userId: text(r.user_id),
        name: text(r.display_name) || text(r.handle),
        reason: text(r.reason),
      })),
    };
  });

// ── Guard comment path for live ──────────────────────────────────

export async function assertCanCommentOnLive(postId: string, userId: string) {
  const sess = await q(
    `select host_id, status, coalesce(comments_enabled, true) as comments_enabled
     from social_live_sessions where post_id = $1`,
    [postId],
  );
  if (!sess[0] || text(sess[0].status) !== "live") return; // not a live session — allow social path
  if (sess[0].comments_enabled === false) throw new Error("Host has turned comments off.");
  const { blocked, muted } = await isBlockedOrMuted(postId, userId);
  if (blocked) throw new Error("You are blocked from this live.");
  if (muted) throw new Error("You are muted and cannot comment right now.");
}

// ── Points + gifts (flowers) ─────────────────────────────────────

async function ensurePoints(userId: string) {
  const rows = await q(`select points from user_live_points where user_id = $1`, [userId]);
  if (rows[0]) return num(rows[0].points);
  let starter = 50;
  try {
    const s = await q(`select coalesce(live_starter_points, 50) as p from site_settings where id = 1`);
    starter = num(s[0]?.p) || 50;
  } catch {
    /* */
  }
  await q(
    `insert into user_live_points (user_id, points) values ($1,$2) on conflict (user_id) do nothing`,
    [userId, starter],
  );
  const again = await q(`select points from user_live_points where user_id = $1`, [userId]);
  return num(again[0]?.points) || starter;
}

export const getMyLivePointsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = requireUser(context);
    const points = await ensurePoints(userId);
    return { points };
  });

export const listLiveGiftsCatalogFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const rows = await q(
      `select id, name, icon, points_cost, host_points from live_gift_catalog
       where active = true order by sort_order, points_cost`,
    );
    return {
      gifts: rows.map((r) => ({
        id: text(r.id),
        name: text(r.name),
        icon: text(r.icon),
        pointsCost: num(r.points_cost),
        hostPoints: num(r.host_points),
      })),
    };
  } catch {
    return {
      gifts: [
        { id: "rose", name: "Rose", icon: "🌹", pointsCost: 1, hostPoints: 1 },
        { id: "bouquet", name: "Bouquet", icon: "💐", pointsCost: 20, hostPoints: 15 },
        { id: "crown", name: "Crown", icon: "👑", pointsCost: 100, hostPoints: 80 },
      ],
    };
  }
});

export const sendLiveGiftFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string; giftId: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const postId = text(data.postId);
    const giftId = text(data.giftId);
    const sess = await q(
      `select host_id, status, coalesce(gifts_enabled, true) as gifts_enabled
       from social_live_sessions where post_id = $1`,
      [postId],
    );
    if (!sess[0] || text(sess[0].status) !== "live") throw new Error("Live is not active.");
    if (sess[0].gifts_enabled === false) throw new Error("Gifts are disabled on this live.");
    const hostId = text(sess[0].host_id);
    if (hostId === userId) throw new Error("You cannot gift yourself.");
    const { blocked } = await isBlockedOrMuted(postId, userId);
    if (blocked) throw new Error("You are blocked from this live.");

    const cat = await q(
      `select id, name, icon, points_cost, host_points from live_gift_catalog where id = $1 and active = true`,
      [giftId],
    );
    if (!cat[0]) throw new Error("Gift not found.");
    const cost = num(cat[0].points_cost);
    const hostPts = num(cat[0].host_points);

    const bal = await ensurePoints(userId);
    if (bal < cost) throw new Error(`Not enough points (have ${bal}, need ${cost}).`);

    await q(`update user_live_points set points = points - $2, updated_at = now() where user_id = $1`, [
      userId,
      cost,
    ]);
    await q(
      `insert into user_live_points (user_id, points) values ($1,$2)
       on conflict (user_id) do update set points = user_live_points.points + $2, updated_at = now()`,
      [hostId, hostPts],
    );

    const giftRowId = id();
    await q(
      `insert into live_gifts_sent (id, post_id, from_user_id, to_host_id, gift_id, points_spent, host_points)
       values ($1,$2,$3,$4,$5,$6,$7)`,
      [giftRowId, postId, userId, hostId, giftId, cost, hostPts],
    );

    // Optional cash earnings: 1 point → 1 cent host credit (admin can change later)
    try {
      const { creditCreatorNet } = await import("./platform-fee-tax.server");
      const gross = hostPts > 0 ? hostPts : Math.max(1, Math.floor(cost / 2));
      await creditCreatorNet({
        userId: hostId,
        grossCents: gross,
        kind: "live_gift",
        refKey: `lg:${giftRowId}`,
        note: `${text(cat[0].icon)} ${text(cat[0].name)} gift`,
        sourceType: "gift",
        sourceId: giftRowId,
        mode: "gift",
      });
    } catch {
      /* fee module / earnings shape */
    }

    // Boost match team if viewer is in a running match
    try {
      const join = await q(
        `select j.round_id, j.team from live_match_joins j
         join live_match_rounds r on r.id = j.round_id
         where j.user_id = $1 and r.post_id = $2 and r.status in ('open','running')
         order by r.started_at desc limit 1`,
        [userId, postId],
      );
      if (join[0]) {
        const team = text(join[0].team);
        const col = team === "b" ? "team_b_score" : "team_a_score";
        await q(
          `update live_match_rounds set ${col} = ${col} + $2 where id = $1`,
          [text(join[0].round_id), cost],
        ).catch(async () => {
          if (team === "b") {
            await q(`update live_match_rounds set team_b_score = team_b_score + $2 where id = $1`, [
              text(join[0].round_id),
              cost,
            ]);
          } else {
            await q(`update live_match_rounds set team_a_score = team_a_score + $2 where id = $1`, [
              text(join[0].round_id),
              cost,
            ]);
          }
        });
        await q(
          `update live_match_joins set points_contributed = points_contributed + $3
           where round_id = $1 and user_id = $2`,
          [text(join[0].round_id), userId, cost],
        );
      }
    } catch {
      /* */
    }

    try {
      const { awardViewerLivePoints } = await import("./live-admin-earn.server");
      await awardViewerLivePoints(
        userId,
        postId,
        "gift_bonus",
        1,
        `vl:gift:${postId}:${userId}:${new Date().toISOString().slice(0, 10)}`,
      );
    } catch { /* */ }

    const newBal = await ensurePoints(userId);
    return {
      ok: true,
      gift: {
        id: giftId,
        name: text(cat[0].name),
        icon: text(cat[0].icon),
        pointsSpent: cost,
      },
      pointsLeft: newBal,
    };
  });

export const recentLiveGiftsFn = createServerFn({ method: "GET" })
  .validator((d: { postId: string }) => d)
  .handler(async ({ data }) => {
    const postId = text(data.postId);
    try {
      const rows = await q(
        `select g.id, g.gift_id, g.points_spent, g.created_at, c.icon, c.name,
                p.display_name, p.handle
         from live_gifts_sent g
         left join live_gift_catalog c on c.id = g.gift_id
         left join profiles p on p.user_id = g.from_user_id
         where g.post_id = $1
         order by g.created_at desc limit 30`,
        [postId],
      );
      return {
        gifts: rows.map((r) => ({
          id: text(r.id),
          giftId: text(r.gift_id),
          icon: text(r.icon) || "🎁",
          name: text(r.name) || "Gift",
          fromName: text(r.display_name) || text(r.handle) || "Viewer",
          points: num(r.points_spent),
          createdAt: text(r.created_at),
        })),
      };
    } catch {
      return { gifts: [] };
    }
  });

// ── Match game (Red vs Blue) ─────────────────────────────────────

export const startLiveMatchFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string; seconds?: number; teamA?: string; teamB?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const postId = text(data.postId);
    await requireHost(postId, userId);
    // End any open round
    await q(
      `update live_match_rounds set status = 'ended', ended_at = now()
       where post_id = $1 and status in ('open','running')`,
      [postId],
    );
    let secs = num(data.seconds) || 120;
    try {
      const s = await q(`select coalesce(live_match_default_seconds, 120) as s from site_settings where id = 1`);
      if (!data.seconds) secs = num(s[0]?.s) || 120;
    } catch {
      /* */
    }
    secs = Math.min(600, Math.max(30, secs));
    const roundId = id();
    const ends = new Date(Date.now() + secs * 1000).toISOString();
    await q(
      `insert into live_match_rounds (id, post_id, host_id, status, team_a_label, team_b_label, ends_at)
       values ($1,$2,$3,'running',$4,$5,$6)`,
      [
        roundId,
        postId,
        userId,
        text(data.teamA).slice(0, 40) || "Red",
        text(data.teamB).slice(0, 40) || "Blue",
        ends,
      ],
    );
    await q(`update social_live_sessions set match_active = true where post_id = $1`, [postId]);
    return { ok: true, roundId, endsAt: ends };
  });

export const joinLiveMatchFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string; team: "a" | "b" }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const postId = text(data.postId);
    const team = data.team === "b" ? "b" : "a";
    const { blocked } = await isBlockedOrMuted(postId, userId);
    if (blocked) throw new Error("You are blocked from this live.");
    const rounds = await q(
      `select id, status, ends_at from live_match_rounds
       where post_id = $1 and status in ('open','running')
       order by started_at desc limit 1`,
      [postId],
    );
    if (!rounds[0]) throw new Error("No match is running. Wait for the host to start one.");
    const roundId = text(rounds[0].id);
    // Auto-end if past ends_at
    if (rounds[0].ends_at && new Date(text(rounds[0].ends_at)).getTime() < Date.now()) {
      await finalizeMatch(roundId);
      throw new Error("Match just ended.");
    }
    await q(
      `insert into live_match_joins (round_id, user_id, team) values ($1,$2,$3)
       on conflict (round_id, user_id) do update set team = $3`,
      [roundId, userId, team],
    );
    // +1 for joining
    const col = team === "b" ? "team_b_score" : "team_a_score";
    await q(`update live_match_rounds set ${col} = ${col} + 1 where id = $1`, [roundId]).catch(
      async () => {
        if (team === "b") {
          await q(`update live_match_rounds set team_b_score = team_b_score + 1 where id = $1`, [roundId]);
        } else {
          await q(`update live_match_rounds set team_a_score = team_a_score + 1 where id = $1`, [roundId]);
        }
      },
    );
    return { ok: true, team, roundId };
  });

async function finalizeMatch(roundId: string) {
  const rows = await q(`select * from live_match_rounds where id = $1`, [roundId]);
  if (!rows[0] || text(rows[0].status) === "ended") return rows[0] || null;
  const a = num(rows[0].team_a_score);
  const b = num(rows[0].team_b_score);
  const winner = a > b ? "a" : b > a ? "b" : "draw";
  await q(
    `update live_match_rounds set status = 'ended', winner = $2, ended_at = now() where id = $1`,
    [roundId, winner],
  );
  await q(`update social_live_sessions set match_active = false where post_id = $1`, [
    text(rows[0].post_id),
  ]).catch(() => null);
  return { ...rows[0], winner, status: "ended" };
}

export const endLiveMatchFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const postId = text(data.postId);
    await requireHost(postId, userId);
    const rounds = await q(
      `select id from live_match_rounds where post_id = $1 and status in ('open','running')
       order by started_at desc limit 1`,
      [postId],
    );
    if (!rounds[0]) return { ok: true, winner: "" };
    const final = await finalizeMatch(text(rounds[0].id));
    return {
      ok: true,
      winner: text(final?.winner),
      teamAScore: num(final?.team_a_score),
      teamBScore: num(final?.team_b_score),
    };
  });

export const getLiveMatchFn = createServerFn({ method: "GET" })
  .validator((d: { postId: string }) => d)
  .handler(async ({ data }) => {
    const postId = text(data.postId);
    try {
      const rows = await q(
        `select * from live_match_rounds where post_id = $1 order by started_at desc limit 1`,
        [postId],
      );
      if (!rows[0]) return null;
      let row = rows[0];
      if (
        text(row.status) !== "ended" &&
        row.ends_at &&
        new Date(text(row.ends_at)).getTime() < Date.now()
      ) {
        row = (await finalizeMatch(text(row.id))) || row;
      }
      const joins = await q(
        `select team, count(*)::int as c from live_match_joins where round_id = $1 group by team`,
        [text(row.id)],
      );
      let aJoin = 0;
      let bJoin = 0;
      for (const j of joins) {
        if (text(j.team) === "b") bJoin = num(j.c);
        else aJoin = num(j.c);
      }
      return {
        roundId: text(row.id),
        status: text(row.status),
        teamALabel: text(row.team_a_label) || "Red",
        teamBLabel: text(row.team_b_label) || "Blue",
        teamAScore: num(row.team_a_score),
        teamBScore: num(row.team_b_score),
        teamAMembers: aJoin,
        teamBMembers: bJoin,
        winner: text(row.winner),
        endsAt: text(row.ends_at),
      };
    } catch {
      return null;
    }
  });
