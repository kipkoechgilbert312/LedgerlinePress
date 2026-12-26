import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  getEntertainmentPostFn,
  addEntertainmentCommentFn,
  toggleEntertainmentLikeFn,
  saveEntertainmentPostFn,
  reportEntertainmentFn,
  followEntertainmentCreatorFn,
} from "@/lib/news/api-functions";
import { SiteFrame } from "@/components/site-frame";
import { RequireAuthButton } from "@/components/require-auth-action";
import { btnClass, btnLine, areaClass } from "@/components/ui";
import { CrossDiscoveryRail } from "@/components/cross-discovery-rail";

export const Route = createFileRoute("/entertainment/$id")({
  loader: async ({ params }) => {
    try {
      const { getEntertainmentPostFn } = await import("@/lib/news/api-functions");
      return await getEntertainmentPostFn({ data: { id: params.id } });
    } catch {
      return null;
    }
  },
  head: ({ loaderData }) => {
    const p = (loaderData as any)?.post || loaderData;
    const title = p?.title || "Entertainment";
    const desc = (p?.caption || title || "").slice(0, 200);
    const raw = p?.mediaUrl || p?.media_url || "/og.jpg";
    const origin =
      (typeof process !== "undefined" && (process.env.SITE_URL || process.env.BETTER_AUTH_URL || process.env.PUBLIC_SITE_URL)) ||
      "";
    const abs = (u: string) => {
      if (!u) return "";
      if (String(u).startsWith("http")) return String(u);
      if (!origin) return String(u);
      return `${String(origin).replace(/\/$/, "")}${String(u).startsWith("/") ? u : `/${u}`}`;
    };
    const image = abs(String(raw));
    const url = abs(`/entertainment/${p?.id || ""}`);
    return {
      meta: [
        { title: `${title} · Entertainment · LedgerlinePress` },
        { name: "description", content: desc },
        { property: "og:type", content: "article" },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:url", content: url },
        { property: "og:image", content: image },
        { property: "og:image:secure_url", content: image },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        { property: "og:image:alt", content: title },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: desc },
        { name: "twitter:image", content: image },
        { name: "twitter:image:alt", content: title },
      ],
    };
  },
  component: PostDetail,
});

function PostDetail() {
  const { id } = Route.useParams();
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");
  const [comment, setComment] = useState("");
  const [msg, setMsg] = useState("");

  async function load() {
    try {
      const res = await getEntertainmentPostFn({ data: { id } });
      setData(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Not found");
    }
  }

  useEffect(() => {
    void load();
  }, [id]);

  if (error) {
    return (
      <SiteFrame>
        <div className="mx-auto max-w-lg px-4 py-16 text-center text-sm text-mute">{error}</div>
      </SiteFrame>
    );
  }
  if (!data?.post) {
    return (
      <SiteFrame>
        <div className="mx-auto max-w-lg px-4 py-16 text-center text-sm text-mute">Loading…</div>
      </SiteFrame>
    );
  }
  const p = data.post;

  return (
    <SiteFrame>
      <div className="mx-auto max-w-2xl px-4 py-8">
        <Link to="/entertainment" className="text-sm text-fuchsia-700 underline">
          ← Entertainment
        </Link>
        <article className="mt-4 overflow-hidden rounded-2xl border border-line bg-card shadow-sm">
          {p.mediaUrl ? (
            p.mediaType === "video" ? (
              <video src={p.mediaUrl} controls className="w-full bg-black" />
            ) : (
              <img loading="lazy" decoding="async" src={p.mediaUrl} alt="" className="w-full object-contain bg-muted" />
            )
          ) : null}
          <div className="p-5">
            <h1 className="font-serif text-2xl text-ink">{p.title}</h1>
            <p className="mt-1 text-sm text-mute">
              {p.authorName} · {p.views} views · {p.likes} likes · {p.commentsCount} comments
            </p>
            <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-ink">{p.caption}</p>
            {p.hashtags ? <p className="mt-2 text-xs text-fuchsia-800">{p.hashtags}</p> : null}
            <div className="mt-4 flex flex-wrap gap-2">
              <RequireAuthButton
                className={btnLine}
                onClick={async () => {
                  await toggleEntertainmentLikeFn({ data: { postId: p.id } });
                  void load();
                }}
              >
                {data.liked ? "Unlike" : "Like"}
              </RequireAuthButton>
              <RequireAuthButton
                className={btnLine}
                onClick={async () => {
                  await saveEntertainmentPostFn({ data: { postId: p.id } });
                  void load();
                }}
              >
                {data.saved ? "Saved" : "Save"}
              </RequireAuthButton>
              <RequireAuthButton
                className={btnLine}
                onClick={async () => {
                  await followEntertainmentCreatorFn({ data: { creatorId: p.userId } });
                  setMsg("Follow updated.");
                }}
              >
                Follow creator
              </RequireAuthButton>
              <RequireAuthButton
                className={btnLine}
                onClick={async () => {
                  await reportEntertainmentFn({ data: { postId: p.id, reason: "Reported from post page" } });
                  setMsg("Report submitted.");
                }}
              >
                Report
              </RequireAuthButton>
            </div>
            {msg ? <p className="mt-2 text-sm text-teal-800">{msg}</p> : null}
          </div>
        </article>

        <section className="mt-8">
          <h2 className="font-serif text-xl">Comments</h2>
          <form
            className="mt-3 space-y-2"
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await addEntertainmentCommentFn({ data: { postId: p.id, body: comment } });
                setComment("");
                void load();
              } catch (err) {
                setMsg(err instanceof Error ? err.message : "Could not comment");
              }
            }}
          >
            <textarea className={areaClass} rows={3} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Add a comment…" />
            <button type="submit" className={btnClass + " bg-fuchsia-600 text-white"}>
              Post comment
            </button>
          </form>
          <ul className="mt-4 space-y-3">
            {(data.comments || []).map((c: any) => (
              <li key={c.id} className="rounded-xl border border-line bg-card p-3 text-sm">
                <p className="font-semibold text-ink">{c.authorName}</p>
                <p className="mt-1 text-mute">{c.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <CrossDiscoveryRail
          placement="entertainment_detail"
          kind="entertainment"
          category={p.category || "memes"}
          title={p.title}
          excludeIds={[p.id]}
          heading="More laughs, news & opportunities"
        />
      </div>
    </SiteFrame>
  );
}
