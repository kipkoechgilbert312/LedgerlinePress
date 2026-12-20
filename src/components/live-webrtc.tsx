import { useCallback, useEffect, useRef, useState } from "react";
import {
  startLiveSessionFn,
  endLiveSessionFn,
  joinLiveAsViewerFn,
  listLiveViewersFn,
  postLiveSignalFn,
  pollLiveSignalsFn,
  getLiveSessionFn,
  iceServersFn,
} from "@/lib/news/webrtc-live-function";
import {
  socialLikeFn,
  socialShareFn,
  socialCommentFn,
  socialCommentsFn,
  setLiveCommentsEnabledFn,
  muteLiveViewerFn,
  blockLiveViewerFn,
  hideLiveCommentFn,
  listLiveModerationFn,
  getMyLivePointsFn,
  listLiveGiftsCatalogFn,
  sendLiveGiftFn,
  recentLiveGiftsFn,
  startLiveMatchFn,
  joinLiveMatchFn,
  endLiveMatchFn,
  getLiveMatchFn,
  setMultiguestSettingsFn,
  requestMultiguestFn,
  acceptMultiguestFn,
  inviteMultiguestFn,
  acceptInviteMultiguestFn,
  declineMultiguestFn,
  kickMultiguestFn,
  leaveMultiguestFn,
  listMultiguestFn,
  redeemLivePointsFn,
  getLivePointsWalletFn,
  listLiveGiftsCatalogRichFn,
  startLiveGiftCheckoutFn,
  getLiveGiftOrderStatusFn,
} from "@/lib/news/api-functions";
import { btnClass, btnLine, inputClass } from "@/components/ui";

type PcMap = Map<string, RTCPeerConnection>;

async function getIceServers(): Promise<RTCIceServer[]> {
  try {
    const r = await iceServersFn();
    return (r.iceServers || []) as RTCIceServer[];
  } catch {
    return [{ urls: "stun:stun.l.google.com:19302" }];
  }
}

/** Host: camera/mic → multiple peer connections (one per viewer) */
export function LiveHostPanel({
  postId,
  onEnded,
}: {
  postId: string;
  onEnded?: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const pcsRef = useRef<PcMap>(new Map());
  const [status, setStatus] = useState("Starting…");
  const [viewers, setViewers] = useState(0);
  const [error, setError] = useState("");
  const [commentsOn, setCommentsOn] = useState(true);
  const [match, setMatch] = useState<{
    status: string;
    teamALabel: string;
    teamBLabel: string;
    teamAScore: number;
    teamBScore: number;
    endsAt?: string;
    winner?: string;
  } | null>(null);
  const [recentGifts, setRecentGifts] = useState<{ icon: string; name: string; fromName: string; points: number }[]>([]);
  const [modBusy, setModBusy] = useState(false);
  const [mgEnabled, setMgEnabled] = useState(false);
  const [mgGuests, setMgGuests] = useState<{ userId: string; name: string; status: string; seat: number }[]>([]);
  const [mgPending, setMgPending] = useState<{ userId: string; name: string; status: string }[]>([]);
  const [mgMax, setMgMax] = useState(4);
  const running = useRef(true);

  const ensurePc = useCallback(async (viewerId: string, stream: MediaStream) => {
    if (pcsRef.current.has(viewerId)) return pcsRef.current.get(viewerId)!;
    const iceServers = await getIceServers();
    const pc = new RTCPeerConnection({ iceServers });
    stream.getTracks().forEach((t) => pc.addTrack(t, stream));
    pc.onicecandidate = (ev) => {
      if (ev.candidate) {
        void postLiveSignalFn({
          data: {
            postId,
            toId: viewerId,
            kind: "ice",
            payload: JSON.stringify(ev.candidate),
          },
        });
      }
    };
    pcsRef.current.set(viewerId, pc);
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    await postLiveSignalFn({
      data: {
        postId,
        toId: viewerId,
        kind: "offer",
        payload: JSON.stringify(pc.localDescription),
      },
    });
    return pc;
  }, [postId]);

  useEffect(() => {
    running.current = true;
    (async () => {
      try {
        await startLiveSessionFn({ data: { postId } });
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: true,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => null);
        }
        setStatus("You are live — waiting for viewers");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not start camera/mic");
        setStatus("Failed");
      }
    })();

    const poll = window.setInterval(async () => {
      if (!running.current || !streamRef.current) return;
      try {
        const { signals } = await pollLiveSignalsFn({ data: { postId } });
        for (const s of signals) {
          if (s.kind === "ready" && s.fromId) {
            await ensurePc(s.fromId, streamRef.current);
          }
          if (s.kind === "answer" && s.fromId) {
            const pc = pcsRef.current.get(s.fromId);
            if (pc && s.payload) {
              const desc = JSON.parse(s.payload) as RTCSessionDescriptionInit;
              if (!pc.currentRemoteDescription) {
                await pc.setRemoteDescription(desc);
              }
            }
          }
          if (s.kind === "ice" && s.fromId && s.payload) {
            const pc = pcsRef.current.get(s.fromId);
            if (pc) {
              try {
                await pc.addIceCandidate(JSON.parse(s.payload));
              } catch {
                /* */
              }
            }
          }
        }
        const v = await listLiveViewersFn({ data: { postId } });
        setViewers(v.viewers?.length || 0);
        for (const viewer of v.viewers || []) {
          if (!pcsRef.current.has(viewer.peerId) && streamRef.current) {
            // Viewer present — send offer if they posted ready; otherwise prepare when ready arrives
          }
        }
        setStatus(`Live · ${v.viewers?.length || 0} viewer(s)`);
        try {
          const m = await getLiveMatchFn({ data: { postId } });
          setMatch(m);
          const g = await recentLiveGiftsFn({ data: { postId } });
          setRecentGifts(g.gifts || []);
          const mg = await listMultiguestFn({ data: { postId } });
          setMgEnabled(!!mg.enabled);
          setMgGuests(mg.guests || []);
          setMgPending(mg.pending || []);
          setMgMax(mg.maxGuests || 4);
        } catch {
          /* */
        }
      } catch {
        /* */
      }
    }, 1500);

    return () => {
      running.current = false;
      clearInterval(poll);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      pcsRef.current.forEach((pc) => pc.close());
      pcsRef.current.clear();
    };
  }, [postId, ensurePc]);

  async function stop() {
    running.current = false;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    pcsRef.current.forEach((pc) => pc.close());
    pcsRef.current.clear();
    try {
      await endLiveSessionFn({ data: { postId } });
    } catch {
      /* */
    }
    setStatus("Ended");
    onEnded?.();
  }

  async function toggleComments() {
    setModBusy(true);
    try {
      const r = await setLiveCommentsEnabledFn({ data: { postId, enabled: !commentsOn } });
      setCommentsOn(!!r.commentsEnabled);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update comments");
    } finally {
      setModBusy(false);
    }
  }

  async function startMatch() {
    setModBusy(true);
    try {
      await startLiveMatchFn({ data: { postId, seconds: 120, teamA: "Red", teamB: "Blue" } });
      const m = await getLiveMatchFn({ data: { postId } });
      setMatch(m);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not start match");
    } finally {
      setModBusy(false);
    }
  }

  async function stopMatch() {
    setModBusy(true);
    try {
      await endLiveMatchFn({ data: { postId } });
      const m = await getLiveMatchFn({ data: { postId } });
      setMatch(m);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not end match");
    } finally {
      setModBusy(false);
    }
  }

  return (
    <div className="rounded-xl border-2 border-red-700 bg-ink p-3 text-white">
      <div className="mb-2 flex items-center justify-between gap-2 text-sm">
        <span className="font-semibold">
          <span className="mr-2 inline-block h-2 w-2 animate-pulse rounded-full bg-red-500" />
          {status}
        </span>
        <span className="text-xs opacity-80">{viewers} watching</span>
      </div>
      <video ref={videoRef} className="max-h-80 w-full rounded-lg bg-black object-cover" muted playsInline autoPlay />
      {error ? <p className="mt-2 text-xs text-red-300">{error}</p> : null}

      {/* Host moderation — TikTok-style */}
      <div className="mt-3 space-y-2 rounded-lg border border-white/20 bg-black/40 p-2 text-xs">
        <p className="font-semibold opacity-90">Host tools</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="rounded bg-white/15 px-2 py-1" disabled={modBusy} onClick={() => void toggleComments()}>
            Comments: {commentsOn ? "ON" : "OFF"}
          </button>
          {match?.status === "running" ? (
            <button type="button" className="rounded bg-amber-600 px-2 py-1" disabled={modBusy} onClick={() => void stopMatch()}>
              End match
            </button>
          ) : (
            <button type="button" className="rounded bg-emerald-700 px-2 py-1" disabled={modBusy} onClick={() => void startMatch()}>
              Start match (Red vs Blue)
            </button>
          )}
        </div>
        <p className="opacity-70">
          Mute/block: open a comment in the feed, or use viewer list tools. Blocked users are removed from this live.
        </p>
      </div>

      {match ? (
        <div className="mt-2 rounded-lg border border-white/15 bg-black/30 p-2 text-xs">
          <p className="font-semibold">
            Match {match.status === "running" ? "🟢 live" : "ended"}
            {match.winner ? ` · Winner: ${match.winner === "a" ? match.teamALabel : match.winner === "b" ? match.teamBLabel : "Draw"}` : ""}
          </p>
          <div className="mt-1 flex justify-between gap-2">
            <span className="text-red-300">
              {match.teamALabel}: <strong>{match.teamAScore}</strong>
            </span>
            <span className="text-sky-300">
              {match.teamBLabel}: <strong>{match.teamBScore}</strong>
            </span>
          </div>
        </div>
      ) : null}

      {recentGifts.length > 0 ? (
        <ul className="mt-2 max-h-24 space-y-0.5 overflow-y-auto text-[11px] opacity-90">
          {recentGifts.slice(0, 8).map((g, i) => (
            <li key={i}>
              {g.icon} {g.fromName} sent {g.name} (+{g.points} pts)
            </li>
          ))}
        </ul>
      ) : null}

      {/* Multi-guest (TikTok-style) */}
      <div className="mt-2 space-y-2 rounded-lg border border-white/20 bg-black/40 p-2 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-semibold">Multi-guest {mgGuests.length}/{mgMax}</p>
          <button
            type="button"
            className="rounded bg-white/15 px-2 py-1"
            disabled={modBusy}
            onClick={() => {
              void (async () => {
                setModBusy(true);
                try {
                  const r = await setMultiguestSettingsFn({
                    data: {
                      postId,
                      enabled: !mgEnabled,
                      policy: !mgEnabled ? "everyone" : "off",
                      maxGuests: mgMax,
                      layout: "grid",
                    },
                  });
                  setMgEnabled(!!r.enabled);
                } catch (e) {
                  setError(e instanceof Error ? e.message : "Could not update multi-guest");
                } finally {
                  setModBusy(false);
                }
              })();
            }}
          >
            {mgEnabled ? "Multi-guest ON" : "Enable multi-guest"}
          </button>
        </div>
        {mgEnabled ? (
          <>
            <p className="opacity-70">Viewers use + to request a seat. Accept or invite from the list.</p>
            {mgPending.length > 0 ? (
              <ul className="space-y-1">
                {mgPending.map((p) => (
                  <li key={p.userId} className="flex items-center justify-between gap-2 rounded bg-white/10 px-2 py-1">
                    <span>
                      {p.name} <span className="opacity-60">({p.status})</span>
                    </span>
                    <span className="flex gap-1">
                      {p.status === "pending" ? (
                        <button
                          type="button"
                          className="rounded bg-emerald-600 px-1.5 py-0.5"
                          onClick={() =>
                            void acceptMultiguestFn({ data: { postId, targetUserId: p.userId } }).then(async () => {
                              const mg = await listMultiguestFn({ data: { postId } });
                              setMgGuests(mg.guests || []);
                              setMgPending(mg.pending || []);
                            })
                          }
                        >
                          Accept
                        </button>
                      ) : null}
                      <button
                        type="button"
                        className="rounded bg-white/20 px-1.5 py-0.5"
                        onClick={() =>
                          void declineMultiguestFn({ data: { postId, targetUserId: p.userId } }).then(async () => {
                            const mg = await listMultiguestFn({ data: { postId } });
                            setMgPending(mg.pending || []);
                          })
                        }
                      >
                        Decline
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="opacity-50">No pending requests</p>
            )}
            {mgGuests.length > 0 ? (
              <ul className="space-y-1">
                {mgGuests.map((g) => (
                  <li key={g.userId} className="flex items-center justify-between gap-2 rounded bg-emerald-900/40 px-2 py-1">
                    <span>
                      Seat {g.seat || "·"} · {g.name}
                    </span>
                    <button
                      type="button"
                      className="rounded bg-red-700/80 px-1.5 py-0.5"
                      onClick={() =>
                        void kickMultiguestFn({ data: { postId, targetUserId: g.userId } }).then(async () => {
                          const mg = await listMultiguestFn({ data: { postId } });
                          setMgGuests(mg.guests || []);
                        })
                      }
                    >
                      Disconnect
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </>
        ) : null}
      </div>

      <button type="button" className="mt-3 w-full rounded bg-red-600 py-2 text-sm font-semibold" onClick={() => void stop()}>
        End live stream
      </button>
      <p className="mt-2 text-[10px] opacity-60">
        TikTok-style: multi-guest (+) · mute / block · flowers · match.
      </p>
    </div>
  );
}

/** Viewer: joins session, sends ready, receives offer, plays remote stream */
export function LiveViewerPanel({ postId }: { postId: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const [status, setStatus] = useState("Connecting…");
  const [error, setError] = useState("");
  const [meta, setMeta] = useState<{ hostName?: string; status?: string; viewerCount?: number } | null>(null);
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(0);
  const [shares, setShares] = useState(0);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<{ id: string; body: string; authorName: string; authorHandle?: string }[]>([]);
  const [commentBody, setCommentBody] = useState("");
  const [engBusy, setEngBusy] = useState(false);
  const [points, setPoints] = useState(0);
  const [giftCatalog, setGiftCatalog] = useState<{ id: string; name: string; icon: string; pointsCost: number }[]>([]);
  const [showGifts, setShowGifts] = useState(false);
  const [match, setMatch] = useState<{
    status: string;
    teamALabel: string;
    teamBLabel: string;
    teamAScore: number;
    teamBScore: number;
    winner?: string;
  } | null>(null);
  const [giftFlash, setGiftFlash] = useState("");
  const [giftPayMethod, setGiftPayMethod] = useState<"points" | "wallet" | "mpesa">("points");
  const [giftPhone, setGiftPhone] = useState("");
  const [pendingGiftOrder, setPendingGiftOrder] = useState("");
  const [mgEnabled, setMgEnabled] = useState(false);
  const [mgStatus, setMgStatus] = useState(""); // '' | pending | invited | active
  const [mgGuests, setMgGuests] = useState<{ userId: string; name: string; seat: number }[]>([]);
  const [isGuest, setIsGuest] = useState(false);
  const guestStreamRef = useRef<MediaStream | null>(null);
  const guestVideoRef = useRef<HTMLVideoElement>(null);
  const running = useRef(true);

  useEffect(() => {
    running.current = true;
    (async () => {
      try {
        const session = await getLiveSessionFn({ data: { postId } });
        setMeta(session);
        if (!session || session.status !== "live") {
          setStatus("This live has ended");
          return;
        }
        await joinLiveAsViewerFn({ data: { postId } });
        try {
          const [pts, cat, m, mg] = await Promise.all([
            getMyLivePointsFn(),
            listLiveGiftsCatalogRichFn().catch(() => listLiveGiftsCatalogFn()),
            getLiveMatchFn({ data: { postId } }),
            listMultiguestFn({ data: { postId } }),
          ]);
          setPoints(pts.points || 0);
          setGiftCatalog(cat.gifts || []);
          setMatch(m);
          setMgEnabled(!!mg.enabled);
          setMgGuests(mg.guests || []);
          // detect my status if signed in — list doesn't include me specially; poll later
        } catch {
          /* */
        }
        const iceServers = await getIceServers();
        const pc = new RTCPeerConnection({ iceServers });
        pcRef.current = pc;
        pc.ontrack = (ev) => {
          if (videoRef.current && ev.streams[0]) {
            videoRef.current.srcObject = ev.streams[0];
            void videoRef.current.play().catch(() => null);
            setStatus("Watching live");
          }
        };
        pc.onicecandidate = (ev) => {
          if (ev.candidate) {
            void postLiveSignalFn({
              data: {
                postId,
                toId: session.hostId,
                kind: "ice",
                payload: JSON.stringify(ev.candidate),
              },
            });
          }
        };
        // Tell host we are ready for an offer
        await postLiveSignalFn({
          data: { postId, toId: session.hostId, kind: "ready", payload: "{}" },
        });
        setStatus("Waiting for host stream…");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not join live");
        setStatus("Failed");
      }
    })();

    const poll = window.setInterval(async () => {
      if (!running.current || !pcRef.current) return;
      try {
        const { signals } = await pollLiveSignalsFn({ data: { postId } });
        for (const s of signals) {
          if (s.kind === "hangup") {
            setStatus("Host ended the stream");
            pcRef.current?.close();
            continue;
          }
          if (s.kind === "offer" && s.payload) {
            const desc = JSON.parse(s.payload) as RTCSessionDescriptionInit;
            await pcRef.current.setRemoteDescription(desc);
            const answer = await pcRef.current.createAnswer();
            await pcRef.current.setLocalDescription(answer);
            await postLiveSignalFn({
              data: {
                postId,
                toId: s.fromId,
                kind: "answer",
                payload: JSON.stringify(pcRef.current.localDescription),
              },
            });
          }
          if (s.kind === "ice" && s.payload) {
            try {
              await pcRef.current.addIceCandidate(JSON.parse(s.payload));
            } catch {
              /* */
            }
          }
        }
        try {
          const m = await getLiveMatchFn({ data: { postId } });
          setMatch(m);
          const mg = await listMultiguestFn({ data: { postId } });
          setMgEnabled(!!mg.enabled);
          setMgGuests(mg.guests || []);
          const mePending = (mg.pending || []).find((p: { status: string }) => p.status === "invited");
          // If invited show banner via mgStatus — client sets on request
          if (mePending) setMgStatus((s) => (s === "active" ? s : "invited"));
        } catch {
          /* */
        }
      } catch {
        /* */
      }
    }, 1200);

    return () => {
      running.current = false;
      clearInterval(poll);
      pcRef.current?.close();
      pcRef.current = null;
    };
  }, [postId]);

  async function onLike() {
    if (engBusy) return;
    setEngBusy(true);
    try {
      const r = await socialLikeFn({ data: { postId } });
      setLiked(!!r.liked);
      setLikes(Number(r.likes) || 0);
    } catch {
      /* */
    } finally {
      setEngBusy(false);
    }
  }

  async function onShare() {
    if (engBusy) return;
    setEngBusy(true);
    try {
      await socialShareFn({ data: { postId } });
      setShares((n) => n + 1);
    } catch {
      /* */
    } finally {
      setEngBusy(false);
    }
  }

  async function toggleComments() {
    const next = !showComments;
    setShowComments(next);
    if (next) {
      try {
        const list = await socialCommentsFn({ data: { postId } });
        setComments(Array.isArray(list) ? list : []);
      } catch {
        setComments([]);
      }
    }
  }

  async function postComment() {
    if (!commentBody.trim() || engBusy) return;
    setEngBusy(true);
    try {
      const list = await socialCommentFn({ data: { postId, body: commentBody.trim() } });
      setComments(Array.isArray(list) ? list : []);
      setCommentBody("");
    } catch {
      /* */
    } finally {
      setEngBusy(false);
    }
  }

  return (
    <div className="rounded-xl border border-line bg-card p-3">
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="font-semibold">
          {meta?.status === "live" ? (
            <>
              <span className="mr-2 inline-block h-2 w-2 animate-pulse rounded-full bg-red-600" />
              Live{meta.hostName ? ` · ${meta.hostName}` : ""}
            </>
          ) : (
            status
          )}
        </span>
        <span className="text-xs text-mute">
          {status}
          {meta?.viewerCount != null ? ` · ${meta.viewerCount} watching` : ""}
        </span>
      </div>
      <video ref={videoRef} className="max-h-96 w-full rounded-lg bg-black object-contain" playsInline controls autoPlay />
      {match && match.status === "running" ? (
        <div className="mt-2 rounded-lg border border-line bg-paper/60 p-2 text-sm">
          <p className="text-xs font-semibold text-mute">Match game · pick a side</p>
          <div className="mt-1 flex items-center justify-between gap-2">
            <button
              type="button"
              className="flex-1 rounded bg-red-600/90 px-2 py-1.5 text-xs font-bold text-white"
              disabled={engBusy}
              onClick={() => void joinLiveMatchFn({ data: { postId, team: "a" } }).then(() => getLiveMatchFn({ data: { postId } }).then(setMatch))}
            >
              {match.teamALabel} ({match.teamAScore})
            </button>
            <span className="text-xs font-bold">VS</span>
            <button
              type="button"
              className="flex-1 rounded bg-sky-600/90 px-2 py-1.5 text-xs font-bold text-white"
              disabled={engBusy}
              onClick={() => void joinLiveMatchFn({ data: { postId, team: "b" } }).then(() => getLiveMatchFn({ data: { postId } }).then(setMatch))}
            >
              {match.teamBLabel} ({match.teamBScore})
            </button>
          </div>
          <p className="mt-1 text-[10px] text-mute">Join free (+1). Send flowers to boost your team score.</p>
        </div>
      ) : match && match.status === "ended" ? (
        <p className="mt-2 text-xs text-mute">
          Match over ·{" "}
          {match.winner === "a"
            ? match.teamALabel + " wins"
            : match.winner === "b"
              ? match.teamBLabel + " wins"
              : "Draw"}{" "}
          ({match.teamAScore}–{match.teamBScore})
        </p>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
        <button type="button" className={btnLine} disabled={engBusy} onClick={() => void onLike()}>
          {liked ? "♥ Liked" : "♡ Like"} {likes > 0 ? likes : ""}
        </button>
        <button type="button" className={btnLine} disabled={engBusy} onClick={() => void toggleComments()}>
          💬 Comment
        </button>
        <button type="button" className={btnLine} disabled={engBusy} onClick={() => void onShare()}>
          ↗ Share live {shares > 0 ? shares : ""}
        </button>
        <button type="button" className={btnClass} disabled={engBusy} onClick={() => setShowGifts((v) => !v)}>
          🌹 Flowers ({points} pts)
        </button>
        {mgEnabled && !isGuest ? (
          <button
            type="button"
            className={btnClass}
            disabled={engBusy || mgStatus === "pending"}
            title="Request to join as multi-guest"
            onClick={() => {
              void (async () => {
                setEngBusy(true);
                try {
                  if (mgStatus === "invited") {
                    const r = await acceptInviteMultiguestFn({ data: { postId } });
                    setMgStatus(r.status || "active");
                    setIsGuest(true);
                    try {
                      const stream = await navigator.mediaDevices.getUserMedia({
                        video: { facingMode: "user" },
                        audio: true,
                      });
                      guestStreamRef.current = stream;
                      if (guestVideoRef.current) {
                        guestVideoRef.current.srcObject = stream;
                        await guestVideoRef.current.play().catch(() => null);
                      }
                    } catch {
                      /* camera optional */
                    }
                  } else {
                    const r = await requestMultiguestFn({ data: { postId, mode: "video" } });
                    setMgStatus(r.status || "pending");
                  }
                } catch (e) {
                  setError(e instanceof Error ? e.message : "Could not request guest seat");
                } finally {
                  setEngBusy(false);
                }
              })();
            }}
          >
            {mgStatus === "pending" ? "⏳ Requested" : mgStatus === "invited" ? "✓ Accept invite" : "+ Guest"}
          </button>
        ) : null}
        {isGuest ? (
          <button
            type="button"
            className={btnLine}
            onClick={() => {
              void leaveMultiguestFn({ data: { postId } }).then(() => {
                setIsGuest(false);
                setMgStatus("");
                guestStreamRef.current?.getTracks().forEach((t) => t.stop());
                guestStreamRef.current = null;
              });
            }}
          >
            Leave seat
          </button>
        ) : null}
      </div>

      {/* Guest seats grid preview */}
      {(mgGuests.length > 0 || isGuest) && (
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {mgGuests.map((g) => (
            <div key={g.userId} className="rounded-lg border border-line bg-paper/80 p-2 text-center text-xs">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-claret/20 text-lg font-bold">
                {(g.name || "?").slice(0, 1).toUpperCase()}
              </div>
              <p className="mt-1 truncate font-semibold">{g.name}</p>
              <p className="text-mute">Seat {g.seat || "·"}</p>
            </div>
          ))}
          {isGuest ? (
            <div className="rounded-lg border-2 border-claret bg-card p-1 text-center text-xs">
              <video ref={guestVideoRef} className="mx-auto h-20 w-full rounded object-cover" muted playsInline autoPlay />
              <p className="mt-1 font-semibold">You (guest)</p>
            </div>
          ) : null}
        </div>
      )}
      {giftFlash ? <p className="mt-1 text-xs text-green-800">{giftFlash}</p> : null}

      {showGifts ? (
        <div className="mt-2 grid grid-cols-4 gap-2 rounded-lg border border-line bg-paper/50 p-2">
          <div className="col-span-4 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-mute">Pay with:</span>
            {(["points", "wallet", "mpesa"] as const).map((m) => (
              <button
                key={m}
                type="button"
                className={
                  giftPayMethod === m
                    ? "rounded bg-claret px-2 py-1 text-white"
                    : "rounded border border-line px-2 py-1"
                }
                onClick={() => setGiftPayMethod(m)}
              >
                {m === "points" ? "Points" : m === "wallet" ? "Wallet" : "M-Pesa"}
              </button>
            ))}
            {giftPayMethod === "mpesa" ? (
              <input
                className="min-w-[140px] flex-1 rounded border border-line bg-card px-2 py-1"
                placeholder="M-Pesa phone 07…"
                value={giftPhone}
                onChange={(e) => setGiftPhone(e.target.value)}
              />
            ) : null}
          </div>
          {giftCatalog.map((g: any) => (
            <button
              key={g.id}
              type="button"
              className="rounded border border-line bg-card p-2 text-center text-xs hover:border-claret disabled:opacity-50"
              disabled={engBusy}
              onClick={() => {
                void (async () => {
                  setEngBusy(true);
                  setError("");
                  try {
                    const r = await startLiveGiftCheckoutFn({
                      data: {
                        postId,
                        giftId: g.id,
                        payMethod: giftPayMethod,
                        phone: giftPhone || undefined,
                      },
                    });
                    if (r.status === "paid") {
                      setGiftFlash(r.message || `Sent ${g.icon} ${g.name}!`);
                      try {
                        const pts = await getMyLivePointsFn();
                        setPoints(pts.points || 0);
                      } catch {
                        /* */
                      }
                    } else if (r.status === "pending_payment" || r.status === "needs_phone") {
                      setPendingGiftOrder(r.orderId || "");
                      setGiftFlash(r.message || "Complete payment on your phone…");
                      if (r.orderId && r.status === "pending_payment") {
                        const oid = r.orderId;
                        let tries = 0;
                        const timer = setInterval(() => {
                          tries++;
                          void getLiveGiftOrderStatusFn({ data: { orderId: oid } })
                            .then((s) => {
                              if (s.status === "paid") {
                                clearInterval(timer);
                                setGiftFlash(`${g.icon} ${g.name} delivered!`);
                                setPendingGiftOrder("");
                              }
                            })
                            .catch(() => null);
                          if (tries > 20) clearInterval(timer);
                        }, 3000);
                      }
                    } else {
                      setError(r.message || "Gift payment failed");
                    }
                    setTimeout(() => setGiftFlash(""), 4000);
                  } catch (e) {
                    setError(e instanceof Error ? e.message : "Gift failed");
                  } finally {
                    setEngBusy(false);
                  }
                })();
              }}
            >
              <div className="text-xl">{g.icon}</div>
              <div className="font-semibold">{g.name}</div>
              <div className="text-mute">
                {g.pointsCost != null ? `${g.pointsCost} pts` : ""}
                {g.priceCents ? ` · ${Math.round(g.priceCents / 100)} KES` : ""}
              </div>
            </button>
          ))}
          {giftCatalog.length === 0 ? <p className="col-span-4 text-xs text-mute">No gifts configured.</p> : null}
          <div className="col-span-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2 text-xs">
            <span className="text-mute">Earn points by watching, liking, commenting, sharing &amp; gifting. Redeem for cash.</span>
            <button
              type="button"
              className={btnLine}
              disabled={engBusy || points < 100}
              onClick={() => {
                void (async () => {
                  setEngBusy(true);
                  try {
                    const r = await redeemLivePointsFn({ data: {} });
                    setPoints(r.pointsLeft ?? 0);
                    setGiftFlash(`Redeemed ${r.pointsRedeemed} pts → ${r.centsCredited}¢ wallet`);
                    setTimeout(() => setGiftFlash(""), 4000);
                  } catch (e) {
                    setError(e instanceof Error ? e.message : "Redeem failed");
                  } finally {
                    setEngBusy(false);
                  }
                })();
              }}
            >
              Redeem points → cash
            </button>
          </div>
        </div>
      ) : null}
      {showComments ? (
        <div className="mt-3 space-y-2 rounded-lg border border-line bg-paper/50 p-3">
          <ul className="max-h-40 space-y-1 overflow-y-auto text-sm">
            {comments.map((c) => (
              <li key={c.id}>
                <span className="font-semibold">{c.authorName}</span>{" "}
                <span className="text-mute">{c.body}</span>
              </li>
            ))}
            {comments.length === 0 ? <li className="text-xs text-mute">No comments yet.</li> : null}
          </ul>
          <div className="flex gap-2">
            <input
              className={inputClass + " flex-1"}
              placeholder="Say something on this live…"
              value={commentBody}
              onChange={(e) => setCommentBody(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") void postComment();
              }}
            />
            <button type="button" className={btnClass} disabled={engBusy || !commentBody.trim()} onClick={() => void postComment()}>
              Send
            </button>
          </div>
        </div>
      ) : null}
      {error ? <p className="mt-2 text-xs text-claret">{error}</p> : null}
    </div>
  );
}
