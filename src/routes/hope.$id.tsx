/**
 * Hope Stories — premium story detail with engagement (like, reactions, share, comments/threads).
 */
import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  getHopeStoryFn,
  listHopeStoriesFn,
  addHopeCommentFn,
  toggleHopeLikeFn,
  shareHopeStoryFn,
  recordHopeViewFn,
  recordHopeReaderEventFn,
  reportHopeCommentFn,
  pledgeHopeHelpFn,
  reportHopeFn,
} from "@/lib/news/api-functions";
import { PageAd } from "@/components/page-ad";
import { ShareButtons } from "@/components/share-buttons";
import { ReactionBar } from "@/components/reaction-bar";
import { SiteFrame } from "@/components/site-frame";
import { AuthModalTrigger } from "@/components/auth-modal";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { trackContentOpen } from "@/lib/news/client-engagement";

export const Route = createFileRoute("/hope/$id")({
  component: HopeStoryDetail,
});

type Comment = {
  id: string;
  parentId: string;
  body: string;
  name: string;
  avatarUrl?: string;
  createdAt: string;
};

function formatCount(n?: number) {
  const v = Number(n) || 0;
  if (v >= 1_000_000) return (v / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
  if (v >= 1_000) return (v / 1_000).toFixed(1).replace(/\.0$/, "") + "k";
  return String(v);
}

function readMinutes(body: string) {
  const words = String(body || "").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 180));
}

function isAuthError(msg: string) {
  const m = msg.toLowerCase();
  return (
    m.includes("unauthorized") ||
    m.includes("sign in") ||
    m.includes("signin") ||
    m.includes("not authenticated") ||
    m.includes("authentication")
  );
}

function HopeStoryDetail() {
  const { id } = Route.useParams();
  const { user } = useCurrentUserState();
  const [story, setStory] = useState<any>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [body, setBody] = useState("");
  const [replyTo, setReplyTo] = useState("");
  const [error, setError] = useState("");
  const [commentError, setCommentError] = useState("");
  const [pledgeAmount, setPledgeAmount] = useState("");
  const [flash, setFlash] = useState("");
  const [related, setRelated] = useState<any[]>([]);
  const [liked, setLiked] = useState(false);
  const [likeBusy, setLikeBusy] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  async function load() {
    try {
      const r = await getHopeStoryFn({ data: { id } });
      setStory(r.story);
      setComments(r.comments || []);
      const cat = r.story?.category;
      const feed = await listHopeStoriesFn({
        data: { limit: 24, category: cat || undefined },
      }).catch(() => ({ stories: [] }));
      const all = Array.isArray((feed as any)?.stories) ? (feed as any).stories : [];
      const same = all.filter((s: any) => s.id !== id && s.category === cat).slice(0, 3);
      let more = all.filter((s: any) => s.id !== id && s.category !== cat).slice(0, 4 - same.length);
      if (same.length + more.length < 3) {
        const open = await listHopeStoriesFn({ data: { limit: 24 } }).catch(() => ({ stories: [] }));
        const openList = Array.isArray((open as any)?.stories) ? (open as any).stories : [];
        more = openList
          .filter((s: any) => s.id !== id && !same.some((x: any) => x.id === s.id))
          .slice(0, 4 - same.length);
      }
      // Prefer most-read and least-read as "ad-like" related
      const ranked = [...all]
        .filter((s: any) => s.id !== id)
        .sort((a: any, b: any) => (b.views || 0) - (a.views || 0));
      const spotlight = [ranked[0], ranked[ranked.length - 1]].filter(
        (s, i, arr) => s && arr.findIndex((x) => x?.id === s.id) === i,
      );
      const merged = [...spotlight, ...same, ...more].filter(
        (s, i, arr) => s && arr.findIndex((x) => x.id === s.id) === i,
      );
      setRelated(merged.slice(0, 6));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Not found");
    }
  }

  useEffect(() => {
    void load();
  }, [id]);

  // Genuine view + retention session: once per browser session
  useEffect(() => {
    if (!id || typeof window === "undefined") return;
    const key = `hope-viewed:${id}`;
    let visitorKey = "";
    try {
      visitorKey = localStorage.getItem("ll-voter") || "";
      if (!visitorKey) {
        visitorKey = crypto.randomUUID();
        localStorage.setItem("ll-voter", visitorKey);
      }
      if (sessionStorage.getItem(key)) {
        void recordHopeReaderEventFn({
          data: { visitorKey, storyId: id, eventType: "return" },
        }).catch(() => null);
        return;
      }
      sessionStorage.setItem(key, "1");
    } catch {
      visitorKey = visitorKey || "anon";
    }
    trackContentOpen({ contentType: "hope_story", contentId: id });
    void recordHopeViewFn({ data: { storyId: id } }).catch(() => null);
    void recordHopeReaderEventFn({
      data: { visitorKey, storyId: id, eventType: "view" },
    }).catch(() => null);
  }, [id]);

  const tree = useMemo(() => {
    const roots = comments.filter((c) => !c.parentId);
    const byParent = new Map<string, Comment[]>();
    for (const c of comments) {
      if (!c.parentId) continue;
      const list = byParent.get(c.parentId) || [];
      list.push(c);
      byParent.set(c.parentId, list);
    }
    return { roots, byParent };
  }, [comments]);

  // Split body into paragraphs for mid-story related inserts
  const paragraphs = useMemo(() => {
    const raw = String(story?.body || "");
    const parts = raw.split(/\n{2,}/).map((p: string) => p.trim()).filter(Boolean);
    return parts.length ? parts : raw ? [raw] : [];
  }, [story?.body]);

  const pageUrl =
    typeof window !== "undefined"
      ? window.location.href
      : `https://ledgerline.press/hope/${id}`;

  async function onLike() {
    if (likeBusy) return;
    setLikeBusy(true);
    setError("");
    try {
      const r = await toggleHopeLikeFn({ data: { storyId: story.id } });
      setLiked(Boolean((r as any)?.liked));
      setStory((prev: any) =>
        prev
          ? {
              ...prev,
              likes: Math.max(
                0,
                (prev.likes || 0) + ((r as any)?.liked ? (liked ? 0 : 1) : liked ? -1 : 0),
              ),
            }
          : prev,
      );
      void load();
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Could not like";
      setError(isAuthError(msg) ? "Please sign in to like this story." : msg);
    } finally {
      setLikeBusy(false);
    }
  }

  async function onShareCount() {
    try {
      await shareHopeStoryFn({ data: { storyId: story.id } });
      setFlash("Thanks for sharing");
      setStory((prev: any) => (prev ? { ...prev, shares: (prev.shares || 0) + 1 } : prev));
    } catch {
      /* non-blocking */
    }
  }

  async function onComment(e: React.FormEvent) {
    e.preventDefault();
    setCommentError("");
    if (!body.trim()) return;
    if (!user) {
      setCommentError("Please sign in to comment.");
      return;
    }
    try {
      await addHopeCommentFn({
        data: { storyId: story.id, body, parentId: replyTo || undefined },
      });
      setBody("");
      setReplyTo("");
      void load();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Comment failed";
      setCommentError(
        isAuthError(msg) ? "Please sign in to comment on Hope Stories." : msg,
      );
    }
  }

  if (error && !story) {
    return (
      <SiteFrame>
        <main className="mx-auto max-w-2xl px-4 py-16 text-center">
          <p className="text-red-700">{error}</p>
          <Link to="/hope" className="mt-4 inline-block text-rose-700 underline">
            Back to Hope Stories
          </Link>
        </main>
      </SiteFrame>
    );
  }

  if (!story) {
    return (
      <SiteFrame>
        <main className="flex min-h-[50vh] items-center justify-center p-8">
          <div className="h-10 w-10 animate-pulse rounded-full bg-rose-200" />
        </main>
      </SiteFrame>
    );
  }

  const midInsert = related[0];
  const endRelated = related.slice(1);

  return (
    <SiteFrame>
    <main className="min-h-screen bg-[#f4f1ec] text-slate-900">
      {/* Hero */}
      <div className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto max-w-3xl px-4 pt-6 sm:px-6">
          <Link
            to="/hope"
            className="inline-flex items-center gap-1 text-sm font-medium text-rose-700 no-underline hover:underline"
          >
            ← Hope Stories
          </Link>
        </div>

        {(story.images || [])[0]?.url ? (
          <div className="mx-auto mt-4 max-w-4xl px-4 sm:px-6">
            <div className="overflow-hidden rounded-2xl sm:rounded-3xl">
              <img
                src={story.images[0].url}
                alt={story.images[0].caption || story.title}
                className="aspect-[16/9] w-full object-cover"
              />
            </div>
            {story.images[0].caption ? (
              <p className="mt-2 text-center text-xs text-slate-400">{story.images[0].caption}</p>
            ) : null}
          </div>
        ) : null}

        <article className="mx-auto max-w-3xl px-4 pb-8 pt-6 sm:px-6 sm:pt-8">
          <div className="flex flex-wrap items-center gap-2">
            {story.category ? (
              <span className="rounded-full bg-rose-100 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-rose-800">
                {story.category}
              </span>
            ) : null}
            <span className="text-xs text-slate-400">
              {readMinutes(story.body)} min read
              {story.views != null ? ` · ${formatCount(story.views)} views` : ""}
            </span>
          </div>

          <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            {story.title}
          </h1>

          <div className="mt-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200">
              {story.authorAvatar ? (
                <img src={story.authorAvatar} alt="" className="h-full w-full object-cover" />
              ) : (
                <span className="text-sm font-semibold text-slate-500">
                  {(story.authorName || "C").slice(0, 1).toUpperCase()}
                </span>
              )}
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                {story.authorName || "Contributor"}
                {story.authorVerified ? (
                  <span className="ml-1.5 text-[10px] font-medium text-emerald-600">Verified</span>
                ) : null}
              </p>
              <p className="text-xs text-slate-400">
                {story.locationName || "Hope Stories"}
                {story.publishedAt
                  ? ` · ${String(story.publishedAt).slice(0, 10)}`
                  : ""}
              </p>
            </div>
          </div>
        </article>
      </div>

      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        {/* Engagement bar */}
        <div className="sticky top-0 z-10 -mx-4 mb-8 flex flex-wrap items-center gap-2 border-b border-slate-200/80 bg-[#f4f1ec]/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border sm:bg-white/90 sm:px-4 sm:shadow-sm">
          <button
            type="button"
            disabled={likeBusy}
            onClick={() => void onLike()}
            className={
              "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition " +
              (liked
                ? "border-rose-300 bg-rose-50 text-rose-700"
                : "border-slate-200 bg-white text-slate-700 hover:border-rose-300")
            }
          >
            <span aria-hidden>♥</span>
            {formatCount(story.likes)}
          </button>
          <button
            type="button"
            onClick={() => {
              setShareOpen((o) => !o);
              void onShareCount();
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-semibold text-slate-700 hover:border-rose-300"
          >
            Share {story.shares ? formatCount(story.shares) : ""}
          </button>
          <a
            href="#comments"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-semibold text-slate-700 no-underline hover:border-rose-300"
          >
            💬 {formatCount(story.comments || comments.length)}
          </a>
          <button
            type="button"
            className="ml-auto rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-500 hover:border-red-300 hover:text-red-700"
            onClick={() =>
              void reportHopeFn({
                data: { storyId: story.id, reason: "Reported from story page" },
              })
                .then(() => setFlash("Report submitted"))
                .catch((e) =>
                  setError(
                    isAuthError(e instanceof Error ? e.message : "")
                      ? "Please sign in to report."
                      : e instanceof Error
                        ? e.message
                        : "Failed",
                  ),
                )
            }
          >
            Report
          </button>
        </div>

        {shareOpen ? (
          <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
              Share this story
            </p>
            <ShareButtons
              url={pageUrl}
              title={story.title}
              entityType="hope_story"
              entityId={story.id}
            />
          </div>
        ) : null}

        {flash ? (
          <p className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-900">
            {flash}
          </p>
        ) : null}
        {error ? (
          <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
            {error}{" "}
            {isAuthError(error) ? (
              <AuthModalTrigger
                mode="login"
                kind="author"
                className="font-semibold text-rose-700 underline"
              >
                Sign in
              </AuthModalTrigger>
            ) : null}
          </div>
        ) : null}

        {/* Body with mid-story related insert */}
        <div className="space-y-5 text-[17px] leading-[1.75] text-slate-800">
          {paragraphs.map((p: string, i: number) => (
            <div key={i}>
              <p className="whitespace-pre-wrap">{p}</p>
              {/* Native-ad style related story mid-article */}
              {i === Math.min(2, paragraphs.length - 1) && midInsert ? (
                <RelatedAdCard story={midInsert} label="You may also like" />
              ) : null}
            </div>
          ))}
        </div>

        {/* Extra images */}
        {(story.images || []).length > 1 ? (
          <div className="mt-8 grid gap-4">
            {story.images.slice(1).map((im: { url: string; caption: string }, i: number) => (
              <figure key={i}>
                <img src={im.url} alt={im.caption || ""} className="w-full rounded-2xl object-cover" />
                {im.caption ? (
                  <figcaption className="mt-1 text-xs text-slate-400">{im.caption}</figcaption>
                ) : null}
              </figure>
            ))}
          </div>
        ) : null}

        {/* Help request */}
        {story.seekingHelp ? (
          <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5">
            <p className="font-semibold text-amber-900">This person is seeking help</p>
            {story.helpGoalCents > 0 ? (
              <p className="mt-1 text-sm text-amber-900/80">
                Goal {(story.helpGoalCents / 100).toFixed(0)} {story.helpCurrency || ""} · Raised{" "}
                {(story.helpReceivedCents / 100).toFixed(0)}
              </p>
            ) : null}
            {story.paymentMethod || story.paymentDetails ? (
              <p className="mt-2 text-sm">
                Preferred: <strong>{story.paymentMethod}</strong>
                {story.paymentDetails ? ` — ${story.paymentDetails}` : ""}
              </p>
            ) : null}
            <div className="mt-3 flex flex-wrap gap-2">
              <input
                className="w-32 rounded-lg border border-amber-200 bg-white px-3 py-1.5 text-sm"
                placeholder="Amount (cents)"
                value={pledgeAmount}
                onChange={(e) => setPledgeAmount(e.target.value)}
              />
              <button
                type="button"
                className="rounded-lg bg-amber-800 px-4 py-1.5 text-sm font-semibold text-white"
                onClick={() =>
                  void pledgeHopeHelpFn({
                    data: { storyId: story.id, amountCents: Number(pledgeAmount) || 0 },
                  })
                    .then((r) => setFlash((r as any).message || "Pledge recorded"))
                    .catch((e) =>
                      setError(
                        isAuthError(e instanceof Error ? e.message : "")
                          ? "Please sign in to pledge support."
                          : e instanceof Error
                            ? e.message
                            : "Failed",
                      ),
                    )
                }
              >
                Pledge support
              </button>
            </div>
            <p className="mt-2 text-xs text-amber-900/60">
              Pledges are recorded here; complete payment using the details above. Beware of scams —
              prefer verified posters.
            </p>
          </div>
        ) : null}

        {/* Reactions */}
        <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
            How does this story make you feel?
          </p>
          <ReactionBar articleId={`hope:${story.id}`} />
        </div>

        {/* Share again */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
            Pass it on
          </p>
          <ShareButtons
            url={pageUrl}
            title={story.title}
            entityType="hope_story"
            entityId={story.id}
          />
        </div>

        <PageAd pageKey="hope" className="my-8" />

        {/* Comments */}
        <section id="comments" className="mt-10 scroll-mt-20">
          <h2 className="font-display text-xl font-semibold text-slate-900">
            Conversation
            <span className="ml-2 text-sm font-normal text-slate-400">
              {comments.length}
            </span>
          </h2>

          <form className="mt-4 space-y-3" onSubmit={onComment}>
            {replyTo ? (
              <p className="text-xs text-slate-500">
                Replying to a comment{" "}
                <button type="button" className="text-rose-700" onClick={() => setReplyTo("")}>
                  Cancel
                </button>
              </p>
            ) : null}
            <textarea
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm outline-none ring-rose-200 focus:ring-2"
              rows={3}
              placeholder={user ? "Write a thoughtful comment…" : "Sign in to join the conversation…"}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              disabled={!user}
            />
            {commentError ? (
              <p className="text-sm text-amber-800">
                {commentError}{" "}
                {!user || isAuthError(commentError) ? (
                  <AuthModalTrigger
                    mode="login"
                    kind="author"
                    className="font-semibold text-rose-700 underline"
                  >
                    Sign in
                  </AuthModalTrigger>
                ) : null}
              </p>
            ) : null}
            <div className="flex flex-wrap items-center gap-3">
              {user ? (
                <button
                  type="submit"
                  className="rounded-full bg-rose-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-rose-500"
                >
                  Post comment
                </button>
              ) : (
                <AuthModalTrigger
                  mode="login"
                  kind="author"
                  className="rounded-full bg-rose-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-rose-500"
                >
                  Sign in to comment
                </AuthModalTrigger>
              )}
            </div>
          </form>

          <ul className="mt-8 space-y-4">
            {tree.roots.length === 0 ? (
              <li className="rounded-2xl border border-dashed border-slate-200 bg-white py-10 text-center text-sm text-slate-400">
                Be the first to share a thought.
              </li>
            ) : (
              tree.roots.map((c) => (
                <CommentNode
                  key={c.id}
                  comment={c}
                  replies={tree.byParent.get(c.id) || []}
                  byParent={tree.byParent}
                  onReply={setReplyTo}
                  depth={0}
                />
              ))
            )}
          </ul>
        </section>

        {/* End-of-story related (ad-style) */}
        {endRelated.length ? (
          <section className="mt-14">
            <h2 className="font-display text-lg font-semibold text-slate-900">More hope stories</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {endRelated.map((s) => (
                <RelatedAdCard key={s.id} story={s} label={s.category || "Hope"} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </main>
    </SiteFrame>
  );
}

function CommentNode({
  comment: c,
  replies,
  byParent,
  onReply,
  depth,
}: {
  comment: Comment;
  replies: Comment[];
  byParent: Map<string, Comment[]>;
  onReply: (id: string) => void;
  depth: number;
}) {
  const [reportNote, setReportNote] = useState("");
  return (
    <li
      className={
        "rounded-2xl border border-slate-200 bg-white p-4 shadow-sm " +
        (depth > 0 ? "ml-4 border-l-2 border-l-rose-200 sm:ml-6" : "")
      }
    >
      <div className="flex items-start gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100 text-xs font-semibold text-slate-500">
          {c.avatarUrl ? (
            <img src={c.avatarUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            (c.name || "M").slice(0, 1).toUpperCase()
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-slate-800">
            {c.name}{" "}
            <span className="font-normal text-slate-400">
              · {c.createdAt?.slice?.(0, 16)?.replace("T", " ")}
            </span>
          </p>
          <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{c.body}</p>
          <div className="mt-2 flex flex-wrap gap-3">
            {depth < 3 ? (
              <button
                type="button"
                className="text-xs font-semibold text-rose-700 hover:underline"
                onClick={() => onReply(c.id)}
              >
                Reply
              </button>
            ) : null}
            <button
              type="button"
              className="text-xs text-slate-400 hover:text-red-700"
              onClick={() => {
                void reportHopeCommentFn({
                  data: {
                    commentId: c.id,
                    reason: "user_report",
                    details: reportNote || "Reported from story page",
                  },
                })
                  .then(() => setReportNote("reported"))
                  .catch(() => setReportNote("sign_in"));
              }}
            >
              {reportNote === "reported"
                ? "Reported"
                : reportNote === "sign_in"
                  ? "Sign in to report"
                  : "Report"}
            </button>
          </div>
        </div>
      </div>
      {replies.length ? (
        <ul className="mt-3 space-y-3">
          {replies.map((r) => (
            <CommentNode
              key={r.id}
              comment={r}
              replies={byParent.get(r.id) || []}
              byParent={byParent}
              onReply={onReply}
              depth={depth + 1}
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

function RelatedAdCard({ story: s, label }: { story: any; label: string }) {
  const img =
    s.images?.[0]?.url ||
    "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=800&q=80";
  return (
    <Link
      to="/hope/$id"
      params={{ id: s.id }}
      className="group flex overflow-hidden rounded-2xl border border-slate-200 bg-white no-underline shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative w-28 shrink-0 overflow-hidden bg-slate-100 sm:w-36">
        <img
          src={img}
          alt=""
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          loading="lazy"
        />
      </div>
      <div className="flex flex-1 flex-col justify-center p-3 sm:p-4">
        <p className="text-[10px] font-bold uppercase tracking-wider text-rose-600">{label}</p>
        <p className="mt-1 text-sm font-semibold leading-snug text-slate-900 line-clamp-2 group-hover:text-rose-800">
          {s.title}
        </p>
        <p className="mt-1 text-[11px] text-slate-400">
          {s.authorName || "Contributor"}
          {s.views != null ? ` · ${formatCount(s.views)} views` : ""}
        </p>
      </div>
    </Link>
  );
}
