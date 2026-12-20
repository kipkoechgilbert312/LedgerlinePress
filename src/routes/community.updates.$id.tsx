import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { btnClass, areaClass } from "@/components/ui";
import { CommunityEngagementBar } from "@/components/community-engagement";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { getCommunityUpdateFn, getCommunityUpdateAuthedFn } from "@/lib/news/community-updates-function";
import { listOpenFeedCommentsFn } from "@/lib/news/open-feed-engage-function";
import { openFeedCommentFn } from "@/lib/news/open-feed-creator-function";
import { socialViewFn } from "@/lib/news/social-feed";
import { pageMeta, cleanText } from "@/lib/news/seo-engine";

export const Route = createFileRoute("/community/updates/$id")({
  head: ({ params }) =>
    pageMeta({
      title: "Community update · LedgerlinePress",
      description: "A community update from LedgerlinePress.",
      path: `/community/updates/${params.id}`,
    }),
  component: UpdatePage,
});

function UpdatePage() {
  const { id } = Route.useParams();
  const { user, isPending } = useCurrentUserState();
  const [it, setIt] = useState<any>(null);
  const [missing, setMissing] = useState(false);
  const [comments, setComments] = useState<any[]>([]);
  const [draft, setDraft] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    if (isPending) return;
    const load = user ? getCommunityUpdateAuthedFn({ data: { id } }) : getCommunityUpdateFn({ data: { id } });
    void load.then((r: any) => (r ? setIt(r) : setMissing(true))).catch(() => setMissing(true));
    void listOpenFeedCommentsFn({ data: { postId: id } }).then((r: any) => setComments(Array.isArray(r) ? r : [])).catch(() => undefined);
    // Count one view per reader per day, using the same anonymous reader ID as the rest of the site.
    const key = localStorage.getItem("ll-vid") || (() => { const v = crypto.randomUUID(); localStorage.setItem("ll-vid", v); return v; })();
    void socialViewFn({ data: { postId: id, viewerKey: key } }).catch(() => undefined);
  }, [id, user, isPending]);

  async function postComment() {
    setErr("");
    const body = draft.trim();
    if (body.length < 2) return setErr("Write a comment first.");
    try {
      await openFeedCommentFn({ data: { postId: id, body } });
      setDraft("");
      setComments((await listOpenFeedCommentsFn({ data: { postId: id } })) as any[]);
    } catch (e: any) {
      setErr(e?.message || "Could not post your comment.");
    }
  }

  if (missing) {
    return (
      <SiteFrame>
        <div className="mx-auto max-w-md px-4 py-16 text-center">
          <h1 className="font-serif text-2xl text-[#07152D]">This update is not available</h1>
          <Link to="/" className="mt-4 inline-block text-sm font-semibold text-[#176BFF] underline">Back to the homepage</Link>
        </div>
      </SiteFrame>
    );
  }
  if (!it) return <SiteFrame><p className="p-8 text-sm text-slate-500">Loading…</p></SiteFrame>;

  const url = typeof window !== "undefined" ? window.location.href : `/community/updates/${id}`;
  const [headline, ...rest] = String(it.body || "").split("\n\n");
  return (
    <SiteFrame>
      <article className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#176BFF]">{it.categoryName}</p>
        <h1 className="mt-2 font-serif text-3xl font-semibold leading-tight text-[#07152D] sm:text-4xl">{cleanText(headline, 140)}</h1>
        <p className="mt-2 text-sm text-slate-500">{it.authorName} · {new Date(it.createdAt).toLocaleDateString()}</p>
        {it.imageUrl ? <img src={it.imageUrl} alt="" className="mt-5 w-full rounded-2xl object-cover" /> : null}
        <div className="mt-6 space-y-4 whitespace-pre-line text-[17px] leading-relaxed text-[#07152D]">
          {rest.join("\n\n") || ""}
        </div>

        <div className="mt-8 border-t border-slate-200 pt-6">
          <CommunityEngagementBar
            postId={it.id} title={cleanText(headline, 120)} url={url}
            likes={it.likes} comments={comments.length} shares={it.shares} views={it.views}
            reactions={it.reactions} viewerLiked={it.viewerLiked} signedIn={Boolean(user)} commentsHref="#comments"
          />
        </div>

        <section id="comments" className="mt-10 space-y-4" aria-label="Comments">
          <h2 className="font-serif text-xl font-semibold text-[#07152D]">Comments</h2>
          {comments.length ? (
            <ul className="space-y-3">
              {comments.map((c) => (
                <li key={c.id} className={"rounded-xl border border-slate-200 bg-white p-3 " + (c.parent_id ? "ml-6" : "")}>
                  <p className="text-xs text-slate-500">{c.display_name || "Member"} · {new Date(c.created_at).toLocaleDateString()}</p>
                  <p className="mt-1 text-sm text-[#07152D]">{c.body}</p>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-slate-500">No comments yet.</p>}
          {user ? (
            <div className="space-y-2">
              <textarea className={areaClass + " w-full"} rows={3} maxLength={1000} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Add to the conversation" />
              <button type="button" onClick={postComment} className={btnClass + " bg-[#176BFF] text-white"}>Post comment</button>
              {err ? <p className="text-sm text-rose-700">{err}</p> : null}
            </div>
          ) : (
            <p className="text-sm text-slate-500"><Link to="/login" className="font-semibold text-[#176BFF] underline">Sign in</Link> to comment.</p>
          )}
        </section>
      </article>
    </SiteFrame>
  );
}
