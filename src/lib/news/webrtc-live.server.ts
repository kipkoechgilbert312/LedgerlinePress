/**
 * WebRTC signaling for Open Feed live (offer / answer / ICE over Postgres polling).
 * Supports one host + multiple viewers (host maintains one RTCPeerConnection per viewer).
 */
import { randomBytes } from "node:crypto";
import { getSql } from "@/lib/db";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function id() {
  return randomBytes(10).toString("hex");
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

export const startLiveSessionFn = async ({ data, context }: { data: any; context: unknown }) => {
    const userId = requireUser(context);
    const postId = text(data.postId);
    if (!postId) throw new Error("postId required");
    const { assertCanGoLive } = await import("./live-admin-earn.server");
    await assertCanGoLive(userId);
    await q(
      `insert into social_live_sessions (post_id, host_id, title, status)
       values ($1,$2,$3,'live')
       on conflict (post_id) do update set status = 'live', ended_at = null, started_at = now()`,
      [postId, userId, text(data.title).slice(0, 200)],
    );
    await q(
      `insert into social_live_peers (post_id, peer_id, role, last_seen)
       values ($1,$2,'host',now())
       on conflict (post_id, peer_id) do update set last_seen = now(), role = 'host'`,
      [postId, userId],
    );
    return { ok: true, postId };
};

export const endLiveSessionFn = async ({ data, context }: { data: any; context: unknown }) => {
    const userId = requireUser(context);
    const postId = text(data.postId);
    await q(
      `update social_live_sessions set status = 'ended', ended_at = now()
       where post_id = $1 and host_id = $2`,
      [postId, userId],
    );
    await q(
      `update social_posts set live_status = 'ended', live_ended_at = now()
       where id = $1 and user_id = $2`,
      [postId, userId],
    );
    await q(
      `insert into social_live_signals (id, post_id, from_id, to_id, kind, payload)
       values ($1,$2,$3,'','hangup','{}')`,
      [id(), postId, userId],
    );
    return { ok: true };
};

export const joinLiveAsViewerFn = async ({ data, context }: { data: any; context: unknown }) => {
    const userId = requireUser(context);
    const postId = text(data.postId);
    const sess = await q(`select host_id, status from social_live_sessions where post_id = $1`, [postId]);
    if (!sess[0] || text(sess[0].status) !== "live") throw new Error("Live session is not active.");
    await q(
      `insert into social_live_peers (post_id, peer_id, role, last_seen)
       values ($1,$2,'viewer',now())
       on conflict (post_id, peer_id) do update set last_seen = now()`,
      [postId, userId],
    );
    await q(
      `update social_live_sessions set viewer_count = (
         select count(*)::int from social_live_peers where post_id = $1 and role = 'viewer'
       ) where post_id = $1`,
      [postId],
    );
    try {
      const { awardViewerLivePoints } = await import("./live-admin-earn.server");
      const day = new Date().toISOString().slice(0, 10);
      await awardViewerLivePoints(userId, postId, "watch", 1, `vl:watch:${postId}:${userId}:${day}`);
    } catch { /* */ }
    return { ok: true, hostId: text(sess[0].host_id) };
};

export const listLiveViewersFn = async ({ data, context }: { data: any; context: unknown }) => {
    requireUser(context);
    const postId = text(data.postId);
    // New viewers who have not received an offer yet (host will create PC)
    const peers = await q(
      `select peer_id, last_seen from social_live_peers
       where post_id = $1 and role = 'viewer'
         and last_seen > now() - interval '2 minutes'
       order by last_seen desc limit 50`,
      [postId],
    );
    return { viewers: peers.map((p) => ({ peerId: text(p.peer_id), lastSeen: text(p.last_seen) })) };
};

export const postLiveSignalFn = async ({ data, context }: { data: any; context: unknown }) => {
    const userId = requireUser(context);
    const kind = text(data.kind);
    if (!["offer", "answer", "ice", "hangup", "ready"].includes(kind)) {
      throw new Error("Invalid signal kind");
    }
    const payload = text(data.payload).slice(0, 100_000);
    const signalId = id();
    await q(
      `insert into social_live_signals (id, post_id, from_id, to_id, kind, payload)
       values ($1,$2,$3,$4,$5,$6)`,
      [signalId, text(data.postId), userId, text(data.toId), kind, payload],
    );
    return { id: signalId };
};

export const pollLiveSignalsFn = async ({ data, context }: { data: any; context: unknown }) => {
    const userId = requireUser(context);
    const postId = text(data.postId);
    // Signals addressed to me, or host-bound ready from viewers, or hangup
    const rows = await q(
      `select id, from_id, to_id, kind, payload, created_at
       from social_live_signals
       where post_id = $1
         and consumed = false
         and from_id <> $2
         and (to_id = $2 or to_id = '' or kind in ('hangup','ready'))
       order by created_at asc
       limit 40`,
      [postId, userId],
    );
    const ids = rows.map((r) => text(r.id)).filter(Boolean);
    if (ids.length) {
      await q(`update social_live_signals set consumed = true where id = any($1::text[])`, [ids]).catch(
        async () => {
          for (const i of ids) {
            await q(`update social_live_signals set consumed = true where id = $1`, [i]);
          }
        },
      );
    }
    // heartbeat
    await q(
      `update social_live_peers set last_seen = now() where post_id = $1 and peer_id = $2`,
      [postId, userId],
    ).catch(() => null);

    return {
      signals: rows.map((r) => ({
        id: text(r.id),
        fromId: text(r.from_id),
        toId: text(r.to_id),
        kind: text(r.kind),
        payload: text(r.payload),
        createdAt: text(r.created_at),
      })),
    };
};

export const getLiveSessionFn = async ({ data }: { data: any }) => {
    const postId = text(data.postId);
    try {
      const rows = await q(
        `select s.*, p.display_name, p.handle
         from social_live_sessions s
         left join profiles p on p.user_id = s.host_id
         where s.post_id = $1`,
        [postId],
      );
      const s = rows[0];
      if (!s) return null;
      return {
        postId,
        hostId: text(s.host_id),
        hostName: text(s.display_name),
        handle: text(s.handle),
        status: text(s.status),
        viewerCount: Number(s.viewer_count) || 0,
        title: text(s.title),
      };
    } catch {
      return null;
    }
};

/** STUN-only ICE servers (no TURN required for many same-network / open-NAT cases) */
export const iceServersFn = async () => {
  return {
    iceServers: [
      { urls: "stun:stun.l.google.com:19302" },
      { urls: "stun:stun1.l.google.com:19302" },
    ],
  };
};
