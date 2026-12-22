import { listQuoteBackgroundsFn } from "@/lib/news/social-feed";
import { useCallback, useEffect, useRef, useState } from "react";
import { routeParent } from "@/components/route-parent";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome } from "@/lib/news/api-functions";
import {
  socialSettingsPublicFn,
  socialFeedFn,
  socialFeedAuthFn,
  createSocialPostFn,
  socialViewFn,
  socialLikeFn,
  socialCommentFn, socialCommentReplyFn, listSocialCommentsTreeFn,
  socialCommentsFn,
  socialShareFn,
  friendRespondFn,
  submitReportFn,
  notificationsFn,
  friendRequestsFn as _fr,
  createPageFn,
  createRichPostFn,
  mediaPolicyFn,
  friendRequestsFn,

  mySocialStatsFn,
  followUserFn,
  followHashtagFn,
  encourageFollowFn,
} from "@/lib/news/api-functions";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass, btnLine, inputClass, areaClass, Field } from "@/components/ui";
import { AutoRotatingAd } from "@/components/ad-slot";
import { buildFeedWithAds } from "@/lib/news/ad-layout";

export const Route = createFileRoute("/community")({
  loader: async () => {
    const home = await getHome();
    return { chrome: home.chrome };
  },
  head: () => ({
    meta: [
      { title: "Community · Ledgerline" },
      { name: "description", content: "Share photos, memes, and updates. Connect with friends." },
    ],
  }),
  component: routeParent(CommunityPage),
});

type Post = {
  id: string;
  userId: string;
  authorName: string;
  authorHandle: string;
  authorAvatar: string;
  body: string;
  imageUrl: string;
  category: string;
  views: number;
  likes: number;
  comments: number;
  shares: number;
  likedByMe: boolean;
  createdAt: string;
  monetized: boolean;
  postKind?: string;
  quoteBg?: string;
  quoteFg?: string;
  hashtags?: string;
};

function relative(iso: string) {
  const t = new Date(iso).getTime();
  const d = Date.now() - t;
  if (d < 60_000) return "Just now";
  if (d < 3600_000) return `${Math.floor(d / 60_000)}m`;
  if (d < 86400_000) return `${Math.floor(d / 3600_000)}h`;
  return `${Math.floor(d / 86400_000)}d`;
}

function CommunityPage() {
  const { chrome } = Route.useLoaderData();
  const { user } = useCurrentUserState();
  useEffect(() => { void listQuoteBackgroundsFn().then(setQuoteBgs).catch(() => {}); }, []);
  const [settings, setSettings] = useState<any>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [body, setBody] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [postKind, setPostKind] = useState<"normal" | "quote">("normal");
  const [quoteBg, setQuoteBg] = useState("blue");
  const [quoteBgs, setQuoteBgs] = useState<{key:string;label:string;css:string;fg:string}[]>([]);
  const [replyParent, setReplyParent] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [notifItems, setNotifItems] = useState<any[]>([]);
  const [pendingFriends, setPendingFriends] = useState<any[]>([]);
  const [err, setErr] = useState("");
  const [stats, setStats] = useState<any>(null);
  const [requests, setRequests] = useState<any[]>([]);
  const [openComments, setOpenComments] = useState<string | null>(null);
  const [comments, setComments] = useState<Record<string, any[]>>({});
  const [commentText, setCommentText] = useState("");
  const seenViews = useRef(new Set<string>());

  const loadFeed = useCallback(
    async (reset = false, fromCursor?: string | null) => {
      try {
        const fn = user?.id ? socialFeedAuthFn : socialFeedFn;
        const useCursor = reset ? undefined : (fromCursor !== undefined ? fromCursor || undefined : cursor || undefined);
        const res = await fn({
          data: { cursor: useCursor, category: settings?.slug },
        });
        if (reset) setPosts(res.posts as Post[]);
        else setPosts((p) => [...p, ...(res.posts as Post[])]);
        setCursor(res.nextCursor);
      } catch (e) {
        setErr(e instanceof Error ? e.message : "Could not load feed");
      }
    },
    [user?.id, cursor, settings?.slug],
  );

  useEffect(() => {
    void socialSettingsPublicFn().then(setSettings).catch(() => setSettings({ enabled: true, label: "Community", slug: "memes" }));
  }, []);

  useEffect(() => {
    if (settings) void loadFeed(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings?.slug, user?.id]);

  useEffect(() => {
    if (!user?.id) return;
    void mySocialStatsFn().then(setStats).catch(() => undefined);
    void friendRequestsFn().then(setRequests).catch(() => undefined);
  }, [user?.id]);

  // Record views when posts appear
  useEffect(() => {
    let key = "anon";
    try {
      key = localStorage.getItem("ll-vid") || crypto.randomUUID();
      localStorage.setItem("ll-vid", key);
    } catch {
      /* */
    }
    for (const p of posts) {
      if (seenViews.current.has(p.id)) continue;
      seenViews.current.add(p.id);
      void socialViewFn({ data: { postId: p.id, viewerKey: key } });
    }
  }, [posts]);

  if (settings && !settings.enabled) {
    return (
      <SiteFrame chrome={chrome}>
        <p className="py-16 text-center text-mute">Community feed is turned off.</p>
      </SiteFrame>
    );
  }

  const label = settings?.label || "Community";

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-6xl px-2 py-4 sm:px-4">
        {/* Facebook-like top bar */}
        <div className="mb-4 flex items-center justify-between rounded-lg border border-line bg-claret px-4 py-3 text-white shadow-sm">
          <h1 className="text-xl font-bold tracking-tight">{label}</h1>
          <div className="flex gap-2 text-sm">
            <Link to="/" className="rounded border border-line bg-paper px-2 py-1 text-sm font-semibold text-claret hover:bg-claret hover:text-paper">
              News
            </Link>
            {user ? (
              <>
                <Link to="/community/inbox" className="rounded border border-line bg-paper px-2 py-1 text-sm font-semibold text-claret hover:bg-claret hover:text-paper">Inbox</Link>
                <Link to="/earn" className="rounded border border-line bg-paper px-2 py-1 text-sm font-semibold text-claret hover:bg-claret hover:text-paper">Earn</Link>
              </>
            ) : (
              <Link to="/join" className="rounded border border-line bg-paper px-2 py-1 text-sm font-semibold text-claret hover:bg-claret hover:text-paper">Join</Link>
            )}
          </div>
        </div>

        <div className="community-layout-grid grid grid-cols-1 gap-4 lg:grid-cols-[160px_minmax(0,680px)_160px] lg:justify-center">
          {/* Left rail — desktop only, sticky, never overlaps feed */}
          {settings?.adsEnabled && settings?.adsShowLeftRail ? (
            <aside className="hidden lg:block">
              <div className="sticky top-4 space-y-3">
                <AutoRotatingAd
                  placement="community_left"
                  slotIndex={0}
                  className="overflow-hidden rounded-lg border border-line bg-card/80 p-2"
                />
              </div>
            </aside>
          ) : (
            <div className="hidden lg:block" />
          )}

          <div className="min-w-0 max-w-[680px]">
        {/* Live activity — follows, messages, friend requests (login only) */}
        {user ? (
          <div className="mb-3 space-y-2">
            {pendingFriends.length ? (
              <div className="rounded-lg border border-claret/30 bg-claret/5 p-3">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-claret">Friend requests</p>
                <ul className="space-y-1 text-sm">
                  {pendingFriends.slice(0, 5).map((f: any) => (
                    <li key={f.id} className="flex flex-wrap items-center justify-between gap-2">
                      <span>{f.fromName || f.name || "Someone"} wants to connect</span>
                      <span className="flex gap-1">
                        <button type="button" className={btnClass} onClick={() => void friendRespondFn({ data: { requestId: f.id, accept: true } }).then(() => setPendingFriends((x) => x.filter((i) => i.id !== f.id)))}>Accept</button>
                        <button type="button" className={btnLine} onClick={() => void friendRespondFn({ data: { requestId: f.id, accept: false } }).then(() => setPendingFriends((x) => x.filter((i) => i.id !== f.id)))}>Decline</button>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {notifItems.length ? (
              <div className="rounded-lg border border-line bg-card p-3">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-mute">Your notifications</p>
                <ul className="max-h-36 space-y-1 overflow-y-auto text-sm">
                  {notifItems.map((n: any) => (
                    <li key={n.id} className="border-b border-line/60 py-1 last:border-0">
                      <span className="font-medium">{n.title}</span>
                      {n.body ? <span className="text-mute"> — {n.body}</span> : null}
                    </li>
                  ))}
                </ul>
                <Link to="/community/inbox" className="mt-1 inline-block text-xs font-semibold text-claret">Open inbox →</Link>
              </div>
            ) : (
              <p className="text-xs text-mute">No new notifications. Friend requests, follows, and messages appear here when you are signed in.</p>
            )}
          </div>
        ) : (
          <p className="mb-3 rounded-lg border border-dashed border-line bg-card/60 px-3 py-2 text-sm text-mute">
            Browsing as guest — you can read posts. <Link to="/login" className="font-semibold text-claret">Sign in</Link> to post, chat, earn, and see notifications.
          </p>
        )}

        {/* Composer */}

        <div className="mb-4 rounded-lg border border-line bg-card p-3 shadow-sm">

          {user ? (
            <div className="mb-2 flex flex-wrap items-center gap-2 text-sm">
              <button type="button" className={"rounded-full px-3 py-1 " + (postKind === "normal" ? "bg-claret text-white" : "border border-line")} onClick={() => setPostKind("normal")}>Standard post</button>
              <button type="button" className={"rounded-full px-3 py-1 " + (postKind === "quote" ? "bg-claret text-white" : "border border-line")} onClick={() => setPostKind("quote")}>Short quote</button>
              <Link to="/community/dashboard" className="ml-auto text-xs font-semibold text-claret">Creator dashboard →</Link>
            </div>
          ) : null}
          {user && postKind === "quote" ? (
            <div className="mb-2">
              <p className="mb-1 text-xs text-mute">Background (short quotes only — long posts stay plain)</p>
              <div className="flex flex-wrap gap-2">
                {quoteBgs.map((b) => (
                  <button key={b.key} type="button" title={b.label} onClick={() => setQuoteBg(b.key)}
                    className={"h-8 w-8 rounded-full border-2 " + (quoteBg === b.key ? "border-ink scale-110" : "border-transparent")}
                    style={{ background: b.css }} />
                ))}
              </div>
              {body ? (
                <div className="mt-2 flex min-h-[100px] items-center justify-center rounded-xl p-4 text-center text-lg font-semibold" style={{ background: quoteBgs.find((b) => b.key === quoteBg)?.css || "#1b74e4", color: quoteBgs.find((b) => b.key === quoteBg)?.fg || "#fff" }}>
                  {body}
                </div>
              ) : null}
            </div>
          ) : null}

          {user ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setBusy(true);
                setNote("");
                setErr("");
                void createSocialPostFn({
                  data: { body, imageUrl, category: settings?.slug || "memes", postKind, quoteBg: postKind === "quote" ? quoteBg : "" },
                })
                  .then((res) => {
                    setNote(res.message);
                    if (res.ok) {
                      setBody("");
                      setImageUrl("");
                      void loadFeed(true);
                      void mySocialStatsFn().then(setStats);
                    } else setErr(res.message);
                  })
                  .finally(() => setBusy(false));
              }}
              className="space-y-2"
            >
              <div className="flex gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-line/60 text-sm font-bold text-mute">
                  {(user.displayName || user.primaryEmail || "U")[0]?.toUpperCase()}
                </div>
                <textarea
                  className="min-h-[72px] flex-1 resize-none rounded-2xl border-0 bg-paper px-4 py-3 text-[15px] outline-none focus:ring-2 focus:ring-[claret]/40"
                  placeholder={`What's on your mind${user.displayName ? `, ${String(user.displayName).split(" ")[0]}` : ""}?`}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  maxLength={2000}
                />
              </div>
              <Field label="Photo URL (optional — nude / pornographic images are blocked)">
                <input
                  className={inputClass}
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://… image link"
                />
              </Field>
              <Field label="Short video / reel URL (optional)">
                <input
                  className={inputClass}
                  value={(window as any).__vid || ""}
                  onChange={(e) => { (window as any).__vid = e.target.value; setImageUrl(imageUrl); }}
                  placeholder="https://… mp4 (admin may disable)"
                  id="social-video-url"
                />
              </Field>
              <p className="text-xs text-mute">
                Memes and everyday photos are welcome. Adult or nude photos are blocked. Word limit and video types are set by LedgerlinePress.
              </p>
              <p className="text-xs">
                <button type="button" className="text-claret underline" onClick={() => {
                  const name = prompt("Page name");
                  if (!name) return;
                  void createPageFn({ data: { name, description: "" } }).then((r: any) => {
                    setNote(r.slug ? `Page created: /community/page/${r.slug}` : String(r));
                  });
                }}>Create a page</button>
                {" · "}
                <Link to="/community/inbox" className="text-claret underline">Open inbox</Link>
              </p>
              <button type="submit" className="w-full rounded-lg bg-claret py-2 text-sm font-semibold text-white hover:bg-claret/90 disabled:opacity-50" disabled={busy}>
                {busy ? "Posting…" : "Post"}
              </button>
            </form>
          ) : (
            <p className="py-2 text-center text-sm text-mute">
              <Link to="/join" className="font-semibold text-claret">
                Sign up
              </Link>{" "}
              or{" "}
              <Link to="/login" className="font-semibold text-claret">
                log in
              </Link>{" "}
              to post photos and memes.
            </p>
          )}
          {note ? <p className="mt-2 text-sm text-green-700">{note}</p> : null}
          {err ? <p className="mt-2 text-sm text-red-600">{err}</p> : null}
        </div>

        {/* Stats + friend requests */}
        {user && stats?.profile ? (
          <div className="mb-4 grid gap-2 rounded-lg border border-line bg-card p-3 text-sm shadow-sm sm:grid-cols-2">
            <div>
              <p className="font-semibold">{stats.profile.name}</p>
              <p className="text-mute">
                {stats.profile.followers} followers · {stats.posts} posts
                {stats.profile.monetized ? " · Monetized" : ` · Monetize at ${stats.settings?.monetizeMinFollowers || 100} followers`}
              </p>
              <p className="text-mute">
                Interactions: {stats.views} views · {stats.likes} likes · {stats.comments} comments · {stats.shares} shares
              </p>
              <p className="font-medium text-green-800">
                Earned from posts: {(stats.earnedCents / 100).toFixed(2)} {stats.settings?.currency || "KES"}
              </p>
            </div>
            <div>
              <p className="font-semibold">Friend requests</p>
              {requests.length === 0 ? (
                <p className="text-mute">None pending</p>
              ) : (
                <ul className="mt-1 space-y-1">
                  {requests.map((r) => (
                    <li key={r.id} className="flex flex-wrap items-center gap-2">
                      <span>{r.name}</span>
                      <button
                        type="button"
                        className="rounded bg-claret px-2 py-0.5 text-xs text-white"
                        onClick={() =>
                          void friendRespondFn({ data: { requestId: r.id, accept: true } }).then(() =>
                            friendRequestsFn().then(setRequests),
                          )
                        }
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        className="rounded bg-line/60 px-2 py-0.5 text-xs"
                        onClick={() =>
                          void friendRespondFn({ data: { requestId: r.id, accept: false } }).then(() =>
                            friendRequestsFn().then(setRequests),
                          )
                        }
                      >
                        Decline
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ) : null}

        {/* Top feed ad — single band, never stacked on composer */}
        {settings?.adsEnabled && settings?.adsShowFeedTop ? (
          <div className="mb-3 overflow-hidden rounded-lg border border-line">
            <AutoRotatingAd placement="community" slotIndex={0} className="bg-card/80 px-2 py-2" />
          </div>
        ) : null}

        {/* Feed — posts with optional in-feed ads (min gap, no consecutive ads) */}
        <div className="space-y-3">
          {(() => {
            const every = settings?.adsEveryNPosts || 4;
            const firstAfter = settings?.adsFirstAfter || 2;
            const maxAds = settings?.adsEnabled && settings?.adsShowBelowPost ? settings?.adsMaxPerPage || 4 : 0;
            const feed = buildFeedWithAds(posts, {
              minStoriesBetweenAds: every,
              firstAdAfterStories: firstAfter,
              maxAds,
            });
            return feed.map((item, idx) => {
              if (item.kind === "ad") {
                return (
                  <div
                    key={`ad-${item.adSlotIndex}-${idx}`}
                    className="overflow-hidden rounded-lg border border-dashed border-line/80 bg-paper/80"
                    aria-label="Sponsored"
                  >
                    <p className="px-3 pt-2 text-[11px] font-semibold uppercase tracking-wide text-mute">
                      Sponsored
                    </p>
                    <AutoRotatingAd
                      placement="community"
                      slotIndex={item.adSlotIndex + 1}
                      className="px-2 pb-2"
                    />
                  </div>
                );
              }
              const p = item.story as Post;
              return (
            <article key={p.id} className="rounded-lg border border-line bg-card shadow-sm">
              <div className="flex items-center gap-2 px-3 pt-3">
                <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-line/60">
                  {p.authorAvatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.authorAvatar} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-sm font-bold text-mute">{p.authorName[0]?.toUpperCase()}</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-semibold text-ink">{p.authorName}</p>
                  <p className="text-xs text-mute">
                    {relative(p.createdAt)} · {p.category}
                    {p.monetized ? " · $ monetized" : ""}
                  </p>
                </div>
              </div>
              {p.body ? (
                p.postKind === "quote" && p.quoteBg ? (
                  <div className="mx-3 mt-2 flex min-h-[120px] items-center justify-center rounded-xl p-6 text-center text-xl font-semibold leading-snug" style={{ background: (quoteBgs.find((b) => b.key === p.quoteBg)?.css) || "#1b74e4", color: p.quoteFg || "#fff" }}>{p.body}</div>
                ) : (
                  <p className="whitespace-pre-wrap px-3 pt-2 text-[15px] text-ink">{p.body}</p>
                )
              ) : null}
              {p.imageUrl ? (
                <div className="mt-2 max-h-[500px] overflow-hidden bg-black/5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.imageUrl} alt="" className="mx-auto max-h-[500px] w-full object-contain" loading="lazy" />
                </div>
              ) : null}
              <div className="flex justify-between px-3 py-2 text-xs text-mute">
                <span>
                  {p.likes} likes · {p.comments} comments
                </span>
                <span>
                  {p.shares} shares · {p.views} views
                </span>
              </div>
              <div className="mx-3 border-t border-line" />
              <div className="grid grid-cols-3 gap-1 px-2 py-1">
                <button
                  type="button"
                  className={`rounded-md py-2 text-sm font-semibold ${p.likedByMe ? "text-claret" : "text-mute"} hover:bg-paper`}
                  onClick={() => {
                    const nextLiked = !p.likedByMe;
                    setPosts((all) =>
                      all.map((x) =>
                        x.id === p.id
                          ? {
                              ...x,
                              likedByMe: nextLiked,
                              likes: Math.max(0, (x.likes || 0) + (nextLiked ? 1 : -1)),
                            }
                          : x,
                      ),
                    );
                    if (!user) {
                      setErr("Liked on this device. Sign in to sync.");
                      return;
                    }
                    void socialLikeFn({ data: { postId: p.id } })
                      .then((res) => {
                        if (!res) return;
                        setPosts((all) =>
                          all.map((x) =>
                            x.id === p.id ? { ...x, likedByMe: res.liked, likes: res.likes } : x,
                          ),
                        );
                      })
                      .catch(() => {
                        setErr("Like saved locally. Server sync pending.");
                      });
                  }}
                >
                  {p.likedByMe ? "Liked" : "Like"}
                </button>
                <button
                  type="button"
                  className="rounded-md py-2 text-sm font-semibold text-mute hover:bg-paper"
                  onClick={() => {
                    setOpenComments(openComments === p.id ? null : p.id);
                    if (openComments !== p.id) {
                      void socialCommentsFn({ data: { postId: p.id } }).then((c) =>
                        setComments((m) => ({ ...m, [p.id]: c })),
                      );
                    }
                  }}
                >
                  Comment
                </button>
                <button
                  type="button"
                  className="rounded-md py-2 text-sm font-semibold text-mute hover:bg-paper"
                  onClick={() => {
                    if (!user) {
                      setErr("Sign in to share.");
                      return;
                    }
                    void socialShareFn({ data: { postId: p.id } }).then(() => {
                      setPosts((all) =>
                        all.map((x) => (x.id === p.id ? { ...x, shares: x.shares + 1 } : x)),
                      );
                      const url = `${window.location.origin}/community`;
                      void navigator.clipboard?.writeText(url);
                      setNote("Share counted — link copied.");
                    });
                  }}
                >
                  Share
                </button>
              </div>
              <div className="flex flex-wrap gap-2 px-3 pb-2 text-xs">
                <a className="text-claret" href={`https://wa.me/?text=${encodeURIComponent((p.body || "Post") + " " + (typeof window !== "undefined" ? window.location.origin : "") + "/community")}`} target="_blank" rel="noreferrer">WhatsApp</a>
                <a className="text-claret" href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(p.body || "Post")}&url=${encodeURIComponent((typeof window !== "undefined" ? window.location.origin : "") + "/community")}`} target="_blank" rel="noreferrer">X</a>
                <Link className="text-claret" to="/community/u/$handle" params={{ handle: p.authorHandle }}>Profile</Link>
                {user ? (
                  <button type="button" className="text-red-600" onClick={() => void submitReportFn({ data: { targetType: "post", targetId: p.id, reason: "Suspicious content", detail: p.body.slice(0, 200) } }).then((m) => setNote(String(m)))}>Report</button>
                ) : null}
              </div>
              {openComments === p.id ? (
                <div className="border-t border-line px-3 py-2">
                  <ul className="mb-2 max-h-48 space-y-2 overflow-y-auto text-sm">
                    {(comments[p.id] || []).map((c) => (
                      <li key={c.id} className={c.parentId ? "ml-4 border-l border-line pl-2" : ""}>
                        <span className="font-semibold">{c.authorName}</span> {c.body}
                        {user ? (
                          <button type="button" className="ml-2 text-xs text-claret" onClick={() => setReplyParent(c.id)}>
                            Reply
                          </button>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                  {user ? (
                    <form
                      className="flex gap-2"
                      onSubmit={(e) => {
                        e.preventDefault();
                        void (replyParent ? socialCommentReplyFn({ data: { postId: p.id, body: commentText, parentId: replyParent } }) : socialCommentFn({ data: { postId: p.id, body: commentText } })).then((c) => {
                          setComments((m) => ({ ...m, [p.id]: Array.isArray(c) ? c : (c as any)?.comment ? [(c as any).comment] : (c as any) }));
                          setCommentText("");
                          setReplyParent(null);
                          setPosts((all) =>
                            all.map((x) => (x.id === p.id ? { ...x, comments: x.comments + 1 } : x)),
                          );
                        });
                      }}
                    >
                      <input
                        className="flex-1 rounded-full border-0 bg-paper px-3 py-1.5 text-sm outline-none"
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        placeholder={replyParent ? "Write a reply…" : "Write a comment…"}
                      />
                      <button type="submit" className="text-sm font-semibold text-claret">
                        Post
                      </button>
                    </form>
                  ) : null}
                </div>
              ) : null}
            </article>
              );
            });
          })()}
        </div>

        <div className="mt-4 flex justify-center gap-2 pb-10">
          <button
            type="button"
            className={btnLine}
            onClick={() => {
              setCursor(null);
              void loadFeed(true);
            }}
          >
            Refresh feed
          </button>
          {cursor ? (
            <button type="button" className={btnClass} onClick={() => void loadFeed(false)}>
              Load more posts
            </button>
          ) : null}
        </div>
          </div>{/* end center column */}

          {/* Right rail — desktop only */}
          {settings?.adsEnabled && settings?.adsShowRightRail ? (
            <aside className="hidden lg:block">
              <div className="sticky top-4 space-y-3">
                <AutoRotatingAd
                  placement="community_right"
                  slotIndex={1}
                  className="overflow-hidden rounded-lg border border-line bg-card/80 p-2"
                />
              </div>
            </aside>
          ) : (
            <div className="hidden lg:block" />
          )}
        </div>{/* end grid */}
      </div>
</SiteFrame>
  );
}
