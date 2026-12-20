import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  getHeartBridgeRequestFn,
  addHeartBridgeCommentFn,
  toggleHeartBridgeLikeFn,
  reactHeartBridgeFn,
  shareHeartBridgeFn,
  reportHeartBridgeFn,
  recordHeartBridgeUnlockFn,
  reactHeartBridgeCommentFn,
} from "@/lib/news/api-functions";
import { PageAd } from "@/components/page-ad";
import { ProfileAvatar } from "@/components/profile-avatar";
import { RequireAuthButton, RequireAuthGate } from "@/components/require-auth-action";
import { ReportActivityButton } from "@/components/report-activity";
import { SiteFrame } from "@/components/site-frame";
import { btnClass, inputClass, areaClass } from "@/components/ui";

export const Route = createFileRoute("/heartbridge/$id")({
  component: HeartBridgeDetail,
});

type Comment = {
  id: string;
  parentId: string;
  body: string;
  likes: number;
  createdAt: string;
  authorName: string;
  authorHandle: string;
  authorAvatar: string;
};

function HeartBridgeDetail() {
  const { id } = Route.useParams();
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await getHeartBridgeRequestFn({ data: { id } });
      setData(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function submitComment(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    try {
      await addHeartBridgeCommentFn({
        data: { requestId: id, body: comment, parentId: replyTo || undefined },
      });
      setComment("");
      setReplyTo(null);
      setMsg("Comment posted.");
      void load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Could not post comment");
    }
  }

  if (loading) {
    return (
      <SiteFrame>
        <div className="mx-auto max-w-2xl px-4 py-16 text-center text-sm text-mute">Loading…</div>
      </SiteFrame>
    );
  }
  if (error || !data?.request) {
    return (
      <SiteFrame>
        <div className="mx-auto max-w-2xl px-4 py-16 text-center">
          <p className="text-sm text-amber-800">{error || "Not found"}</p>
          <Link to="/heartbridge" className="mt-4 inline-block text-claret underline">
            Back to Advice Corner
          </Link>
        </div>
      </SiteFrame>
    );
  }

  const r = data?.request;
  const comments: Comment[] = data.comments || [];
  const top = comments.filter((c) => !c.parentId);
  const repliesOf = (pid: string) => comments.filter((c) => c.parentId === pid);
  const settings = data?.settings || null;

  return (
    <SiteFrame>
      <article className="mx-auto max-w-2xl px-4 py-8">
        <Link to="/heartbridge" className="text-xs text-claret hover:underline">
          ← Advice Corner
        </Link>

        <div className="mt-4 flex gap-4">
          <ProfileAvatar src={r.authorAvatar} name={r.authorName} style="half" size="lg" />
          <div>
            <span className="rounded-full bg-claret/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-claret">
              {r.kind === "reconciliation"
                ? "Reconciliation Request"
                : r.kind === "success"
                  ? "Success Story"
                  : "Advice Request"}
            </span>
            <h1 className="mt-1 font-serif text-2xl text-ink md:text-3xl">{r.title}</h1>
            <p className="mt-1 text-xs text-mute">
              Posted by {r.authorName}
              {r.publishedAt
                ? ` · ${new Date(r.publishedAt).toLocaleString(undefined, {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}`
                : ""}
              {r.seeking ? ` · Seeking: ${r.seeking}` : ""}
              {r.category ? ` · ${r.category}` : ""}
            </p>
          </div>
        </div>

        {r.imageUrl ? (
          <div className="mt-5 overflow-hidden rounded-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={r.imageUrl} alt="" className="max-h-80 w-full object-cover" />
          </div>
        ) : null}

        <div className="prose prose-sm mt-6 max-w-none text-ink">
          {r.isPaywalled && !r.unlocked ? (
            <>
              <p className="whitespace-pre-wrap leading-relaxed">{r.teaser}</p>
              <div className="mt-6 rounded-2xl border border-claret/30 bg-claret/5 p-5 text-center">
                <p className="font-serif text-lg text-claret">Continue reading</p>
                <p className="mt-1 text-sm text-mute">
                  This story continues behind a small unlock. Support the community and read the full
                  advice request.
                </p>
                <p className="mt-3 text-2xl font-semibold text-ink">
                  {(r.unlockPriceCents / 100).toFixed(0)} KES
                </p>
                <button
                  type="button"
                  className={btnClass + " mt-4 bg-claret text-white"}
                  onClick={async () => {
                    try {
                      // Record unlock (wire to real STK / Paystack in production via existing payment flows)
                      await recordHeartBridgeUnlockFn({
                        data: {
                          requestId: id,
                          amountCents: r.unlockPriceCents,
                          method: "platform",
                        },
                      });
                      setMsg("Unlocked. Refreshing…");
                      void load();
                    } catch (err) {
                      setMsg(err instanceof Error ? err.message : "Payment required — complete checkout");
                    }
                  }}
                >
                  Unlock full story
                </button>
                <p className="mt-2 text-[11px] text-mute">
                  Payments go through LedgerlinePress. Secure checkout.
                </p>
              </div>
            </>
          ) : (
            <p className="whitespace-pre-wrap leading-relaxed">{r.body}</p>
          )}
          {r.kind === "success" && r.successOutcome ? (
            <div className="mt-4 rounded-xl border border-teal-200 bg-teal-50 p-4">
              <p className="text-xs font-semibold uppercase text-teal-800">Outcome</p>
              <p className="mt-1 whitespace-pre-wrap text-sm text-teal-900">{r.successOutcome}</p>
            </div>
          ) : null}
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line pt-4 text-sm">
          <button
            type="button"
            className="rounded-full border px-3 py-1 hover:border-claret hover:text-claret"
            onClick={async () => {
              try {
                await toggleHeartBridgeLikeFn({ data: { requestId: id } });
                void load();
              } catch {
                setMsg("Sign in to like");
              }
            }}
          >
            ♥ {r.likes}
          </button>
          {["heart", "support", "insight"].map((re) => (
            <button
              key={re}
              type="button"
              className="rounded-full border px-3 py-1 text-xs capitalize hover:border-claret"
              onClick={async () => {
                try {
                  await reactHeartBridgeFn({ data: { requestId: id, reaction: re } });
                  void load();
                } catch {
                  setMsg("Sign in to react");
                }
              }}
            >
              {re}
              {data.reactions?.[re] ? ` ${data.reactions[re]}` : ""}
            </button>
          ))}
          <button
            type="button"
            className="rounded-full border px-3 py-1 hover:border-claret"
            onClick={async () => {
              try {
                await shareHeartBridgeFn({ data: { requestId: id } });
                if (navigator.share) {
                  await navigator.share({ title: r.title, url: window.location.href });
                } else {
                  await navigator.clipboard.writeText(window.location.href);
                  setMsg("Link copied");
                }
              } catch {
                /* */
              }
            }}
          >
            Share
          </button>
          <div className="ml-auto">
            <ReportActivityButton
              targetType="post"
              targetId={id}
              label="Report suspicious activity"
            />
          </div>
        </div>

        {reportOpen ? (
          <form
            className="mt-3 space-y-2 rounded-xl border p-3"
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await reportHeartBridgeFn({ data: { requestId: id, reason: reportReason } });
                setReportOpen(false);
                setReportReason("");
                setMsg("Report received. LedgerlinePress will review it.");
              } catch (err) {
                setMsg(err instanceof Error ? err.message : "Could not report");
              }
            }}
          >
            <textarea
              className={areaClass}
              rows={2}
              placeholder="Why are you reporting this?"
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              required
            />
            <button type="submit" className={btnClass}>
              Submit report
            </button>
          </form>
        ) : null}

        {msg ? <p className="mt-3 text-sm text-teal-800">{msg}</p> : null}

        {settings?.adsEnabled ? <PageAd placement="heartbridge_inline" className="my-6" /> : null}

        {/* Comments */}
        <section className="mt-8">
          <h2 className="font-serif text-xl text-ink">
            Advice &amp; comments · {r.commentsCount}
          </h2>
          <p className="mt-1 text-xs text-mute">Be constructive. Replies welcome on every comment.</p>

          <RequireAuthGate>
          <form onSubmit={submitComment} className="mt-4 space-y-2">
            {replyTo ? (
              <p className="text-xs text-mute">
                Replying to a comment{" "}
                <button type="button" className="text-claret underline" onClick={() => setReplyTo(null)}>
                  Cancel
                </button>
              </p>
            ) : null}
            <textarea
              className={areaClass}
              rows={3}
              placeholder="Offer advice or encouragement…"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              required
            />
            <button type="submit" className={btnClass + " bg-claret text-white"}>
              Post advice
            </button>
          </form>
          </RequireAuthGate>

          <ul className="mt-6 space-y-4">
            {top.map((c) => (
              <li key={c.id} className="rounded-xl border border-line p-3">
                <div className="flex gap-3">
                  <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-sand">
                    {c.authorAvatar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={c.authorAvatar} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-mute">
                        {(c.authorName || "?")[0]}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-ink">
                      {c.authorName}{" "}
                      <span className="font-normal text-mute">
                        · {new Date(c.createdAt).toLocaleString(undefined, { dateStyle: "medium" })}
                      </span>
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm">{c.body}</p>
                    <div className="mt-1 flex gap-3 text-xs">
                      <button
                        type="button"
                        className="text-claret hover:underline"
                        onClick={() => setReplyTo(c.id)}
                      >
                        Reply
                      </button>
                      <RequireAuthButton
                        className="text-mute hover:text-claret"
                        onClick={async () => {
                          try {
                            await reactHeartBridgeCommentFn({ data: { commentId: c.id, reaction: "like" } });
                            void load();
                          } catch { /* */ }
                        }}
                      >
                        ♥ Like{c.likes ? ` ${c.likes}` : ""}
                      </RequireAuthButton>
                      <RequireAuthButton
                        className="text-mute hover:text-claret"
                        onClick={async () => {
                          try {
                            await reactHeartBridgeCommentFn({ data: { commentId: c.id, reaction: "support" } });
                            void load();
                          } catch { /* */ }
                        }}
                      >
                        Support
                      </RequireAuthButton>
                    </div>
                  </div>
                </div>
                {repliesOf(c.id).length > 0 ? (
                  <ul className="mt-3 space-y-3 border-l-2 border-sand pl-4">
                    {repliesOf(c.id).map((rep) => (
                      <li key={rep.id} className="flex gap-2">
                        <div className="h-7 w-7 shrink-0 overflow-hidden rounded-full bg-sand">
                          {rep.authorAvatar ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={rep.authorAvatar} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[10px] font-semibold text-mute">
                              {(rep.authorName || "?")[0]}
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="text-xs font-semibold">
                            {rep.authorName}{" "}
                            <span className="font-normal text-mute">
                              · {new Date(rep.createdAt).toLocaleString(undefined, { dateStyle: "medium" })}
                            </span>
                          </p>
                          <p className="mt-0.5 whitespace-pre-wrap text-sm">{rep.body}</p>
                          <button
                            type="button"
                            className="text-[11px] text-claret hover:underline"
                            onClick={() => setReplyTo(rep.id)}
                          >
                            Reply
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      </article>
    </SiteFrame>
  );
}
