import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  getHopeStoryFn,
  listHopeStoriesFn,
  addHopeCommentFn,
  toggleHopeLikeFn,
  shareHopeStoryFn,
  pledgeHopeHelpFn,
  reportHopeFn,
} from "@/lib/news/api-functions";
import { PageAd } from "@/components/page-ad";

export const Route = createFileRoute("/hope/$id")({
  component: HopeStoryDetail,
});

type Comment = {
  id: string;
  parentId: string;
  body: string;
  name: string;
  createdAt: string;
};

function HopeStoryDetail() {
  const { id } = Route.useParams();
  const [story, setStory] = useState<any>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [body, setBody] = useState("");
  const [replyTo, setReplyTo] = useState("");
  const [error, setError] = useState("");
  const [pledgeAmount, setPledgeAmount] = useState("");
  const [flash, setFlash] = useState("");
  const [related, setRelated] = useState<any[]>([]);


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
        more = openList.filter((s: any) => s.id !== id && !same.some((x: any) => x.id === s.id)).slice(0, 4 - same.length);
      }
      setRelated([...same, ...more].slice(0, 4));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Not found");
    }
  }

  useEffect(() => {
    void load();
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

  if (error && !story) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-red-700">{error}</p>
        <Link to="/hope" className="mt-4 inline-block text-claret underline">
          Back to Hope Stories
        </Link>
      </main>
    );
  }

  if (!story) {
    return <main className="p-8 text-center text-mute">Loading…</main>;
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Link to="/hope" className="text-sm text-claret">
        ← Hope Stories
      </Link>
      <article className="mt-4">
        <h1 className="font-display text-3xl font-semibold">{story.title}</h1>
        <p className="mt-2 text-sm text-mute">
          {story.authorName}
          {story.authorVerified ? " ✓ verified" : ""} · {story.locationName || "—"} ·{" "}
          {story.category}
        </p>
        <div className="mt-4 grid gap-3">
          {(story.images || []).map((im: { url: string; caption: string }, i: number) => (
            <figure key={i}>
              <img src={im.url} alt={im.caption || ""} className="w-full rounded-xl object-cover" />
              {im.caption ? <figcaption className="mt-1 text-xs text-mute">{im.caption}</figcaption> : null}
            </figure>
          ))}
        </div>
        <div className="prose mt-6 max-w-none whitespace-pre-wrap text-[15px] leading-relaxed">
          {story.body}
        </div>

        {story.seekingHelp ? (
          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <p className="font-semibold text-amber-900">This person is seeking help</p>
            {story.helpGoalCents > 0 ? (
              <p className="mt-1 text-sm">
                Goal {(story.helpGoalCents / 100).toFixed(0)} {story.helpCurrency} · Raised{" "}
                {(story.helpReceivedCents / 100).toFixed(0)}
              </p>
            ) : null}
            {story.paymentMethod || story.paymentDetails ? (
              <p className="mt-2 text-sm">
                Preferred: <strong>{story.paymentMethod}</strong> — {story.paymentDetails}
              </p>
            ) : null}
            <div className="mt-3 flex flex-wrap gap-2">
              <input
                className="w-32 rounded border border-line px-2 py-1 text-sm"
                placeholder="Amount (cents)"
                value={pledgeAmount}
                onChange={(e) => setPledgeAmount(e.target.value)}
              />
              <button
                type="button"
                className="rounded bg-amber-800 px-3 py-1 text-sm font-semibold text-white"
                onClick={() =>
                  void pledgeHopeHelpFn({
                    data: { storyId: story.id, amountCents: Number(pledgeAmount) || 0 },
                  })
                    .then((r) => setFlash(r.message))
                    .catch((e) => setError(e instanceof Error ? e.message : "Failed"))
                }
              >
                Pledge support
              </button>
            </div>
            <p className="mt-2 text-xs text-mute">
              Pledges are recorded here; complete payment using the details above. Beware of scams —
              prefer verified posters.
            </p>
          </div>
        ) : null}

        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            className="rounded-full border border-line px-3 py-1 text-sm"
            onClick={() => void toggleHopeLikeFn({ data: { storyId: story.id } }).then(load)}
          >
            ♥ {story.likes}
          </button>
          <button
            type="button"
            className="rounded-full border border-line px-3 py-1 text-sm"
            onClick={() =>
              void shareHopeStoryFn({ data: { storyId: story.id } }).then(() => {
                void navigator.clipboard.writeText(window.location.href);
                setFlash("Link copied");
                void load();
              })
            }
          >
            Share {story.shares}
          </button>
          <button
            type="button"
            className="rounded-full border border-line px-3 py-1 text-sm text-red-800"
            onClick={() =>
              void reportHopeFn({
                data: { storyId: story.id, reason: "Reported from story page" },
              }).then(() => setFlash("Report submitted"))
            }
          >
            Report
          </button>
        </div>
      </article>

      <PageAd pageKey="hope" className="my-8" />

      <section id="comments" className="mt-10">
        <h2 className="font-display text-xl font-semibold">Comments</h2>
        <form
          className="mt-3 space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            void addHopeCommentFn({
              data: { storyId: story.id, body, parentId: replyTo || undefined },
            })
              .then(() => {
                setBody("");
                setReplyTo("");
                void load();
              })
              .catch((err) => setError(err instanceof Error ? err.message : "Comment failed"));
          }}
        >
          {replyTo ? (
            <p className="text-xs text-mute">
              Replying to a comment{" "}
              <button type="button" className="text-claret" onClick={() => setReplyTo("")}>
                Cancel
              </button>
            </p>
          ) : null}
          <textarea
            className="w-full rounded-lg border border-line bg-card px-3 py-2 text-sm"
            rows={3}
            placeholder="Write a comment…"
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
          <button type="submit" className="rounded bg-claret px-4 py-2 text-sm font-semibold text-white">
            Post comment
          </button>
        </form>

        <ul className="mt-6 space-y-4">
          {tree.roots.map((c) => (
            <li key={c.id} className="rounded-lg border border-line bg-card p-3">
              <p className="text-xs font-semibold">
                {c.name} · <span className="font-normal text-mute">{c.createdAt?.slice?.(0, 16)}</span>
              </p>
              <p className="mt-1 text-sm whitespace-pre-wrap">{c.body}</p>
              <button
                type="button"
                className="mt-1 text-xs text-claret"
                onClick={() => setReplyTo(c.id)}
              >
                Reply
              </button>
              <ul className="mt-2 space-y-2 border-l-2 border-line pl-3">
                {(tree.byParent.get(c.id) || []).map((r) => (
                  <li key={r.id}>
                    <p className="text-xs font-semibold">
                      {r.name} ·{" "}
                      <span className="font-normal text-mute">{r.createdAt?.slice?.(0, 16)}</span>
                    </p>
                    <p className="text-sm whitespace-pre-wrap">{r.body}</p>
                    <button
                      type="button"
                      className="text-xs text-claret"
                      onClick={() => setReplyTo(r.id)}
                    >
                      Reply
                    </button>
                    {(tree.byParent.get(r.id) || []).map((rr) => (
                      <div key={rr.id} className="mt-2 ml-2 border-l border-line pl-2">
                        <p className="text-xs font-semibold">{rr.name}</p>
                        <p className="text-sm whitespace-pre-wrap">{rr.body}</p>
                      </div>
                    ))}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>

      {flash ? <p className="mt-4 text-sm text-emerald-800">{flash}</p> : null}
      {error ? <p className="mt-2 text-sm text-red-700">{error}</p> : null}

      {related.length ? (
        <section className="mt-14 border-t border-slate-200 pt-10">
          <h2 className="text-xl font-semibold tracking-tight text-slate-900">You may like</h2>
          <p className="mt-1 text-sm text-slate-500">More from this category and beyond</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {related.map((s) => {
              const img =
                s.images?.[0]?.url ||
                "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=800&q=80";
              return (
                <Link
                  key={s.id}
                  to="/hope/$id"
                  params={{ id: s.id }}
                  className="group overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200 no-underline transition hover:shadow-md"
                >
                  <div className="aspect-video overflow-hidden bg-slate-100">
                    <img src={img} alt="" className="h-full w-full object-cover" loading="lazy" />
                  </div>
                  <div className="p-4">
                    {s.category ? (
                      <span className="text-[10px] font-bold uppercase tracking-wide text-rose-600">
                        {s.category}
                      </span>
                    ) : null}
                    <h3 className="mt-1 text-sm font-semibold text-slate-900 line-clamp-2">{s.title}</h3>
                    <p className="mt-1 text-xs text-slate-500">{s.authorName || "Contributor"}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}
    </main>
  );
}
