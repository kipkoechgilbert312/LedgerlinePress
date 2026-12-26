import { T } from "@/lib/site-copy";
/**
 * Top-nav Community Reporters — published updates only (images, social, engagement).
 * Register / how-it-works / earn live only at /reporters/join (Me / footer pathway).
 */
import { useEffect, useState } from "react";
import { routeParent } from "@/components/route-parent";
import { createFileRoute, Link } from "@tanstack/react-router";
import { listCommunityReporterPostsFn } from "@/lib/news/api-functions";
import { SiteFrame } from "@/components/site-frame";
import { PageAd } from "@/components/page-ad";
import { FairHomeFeed } from "@/components/fair-home-feed";

export const Route = createFileRoute("/reporters")({
  head: () => ({
    meta: [
      { title: "Community Reporter updates · LedgerlinePress" },
      {
        name: "description",
        content: "Local field updates from community reporters.",
      },
    ],
  }),
  component: routeParent(ReportersUpdatesPage),
});

function ReportersUpdatesPage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [err, setErr] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    void listCommunityReporterPostsFn({ data: { limit: 48 } })
      .then((r: any) => {
        const payload = r && typeof r === "object" ? r : {};
        const list = Array.isArray(payload.posts)
          ? payload.posts
          : Array.isArray(payload.submissions)
            ? payload.submissions
            : Array.isArray(payload)
              ? payload
              : [];
        setPosts(list);
      })
      .catch((e: any) => {
        setPosts([]);
        setErr(e?.message || "Could not load updates");
      })
      .finally(() => setReady(true));
  }, []);

  const stories = posts.map((p) => ({
    id: String(p.id),
    slug: p.slug || p.id,
    title: p.title || p.headline || "Community update",
    category: p.category || "community",
    coverUrl: p.coverUrl || p.cover_url || p.imageUrl || p.image_url || "",
    publishedOn: p.publishedAt || p.published_at || p.createdAt || p.created_at,
    excerpt: p.excerpt || p.body || p.caption || "",
    authorName: p.displayName || p.display_name || p.authorName || "Reporter",
  }));

  return (
    <SiteFrame>
      <header className="mx-auto mb-6 max-w-6xl rounded-3xl border-b-8 border-amber-400 bg-slate-950 p-7 text-white sm:p-10">
        <h2 className="font-serif text-4xl font-bold"><T k="reporters_title" /></h2>
        <p className="mt-3 max-w-xl text-white/80"><T k="reporters_text" /></p>
      </header>
      <div className="mx-auto max-w-3xl px-4 py-6">
        <PageAd pageKey="reporters" className="mb-4" />
        {!ready ? null : err ? (
          <p className="text-sm text-red-800">{err}</p>
        ) : posts.length === 0 ? (
          <p className="py-16 text-center text-sm text-mute"><T k="reporters_no_published_community_reports_yet" /></p>
        ) : (
          <div className="ll-zigzag space-y-6">
            {posts.map((p) => {
              const img = p.coverUrl || p.cover_url || p.imageUrl || p.image_url;
              const title = p.title || p.headline || "Community update";
              const body = p.excerpt || p.caption || p.body || "";
              return (
                <article
                  key={p.id}
                  className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm"
                >
                  {img ? (
                    <img src={img} alt="" className="aspect-[16/10] w-full object-cover" loading="lazy" />
                  ) : null}
                  <div className="p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-claret">
                      {p.category || "Community"} · {p.displayName || p.display_name || "Reporter"}
                    </p>
                    <h2 className="mt-1 text-lg font-semibold text-ink">{title}</h2>
                    {body ? (
                      <p className="mt-2 line-clamp-4 text-sm leading-relaxed text-mute">{String(body).slice(0, 400)}</p>
                    ) : null}
                    <div className="mt-3 flex flex-wrap gap-3 text-xs text-mute">
                      <span>👍 {p.likes || 0}</span>
                      <span>💬 {p.comments || 0}</span>
                      <span><T k="reporters_share" /></span>
                    </div>
                  </div>
                </article>
              );
            })}
            {/* Mixed discovery under updates */}
            <div className="border-t border-line pt-6">
              <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-ink"><T k="reporters_you_may_also_like" /></h3>
              <FairHomeFeed stories={stories as any} limit={12} adsEnabled jobsEnabled={false} />
            </div>
          </div>
        )}
      </div>
    </SiteFrame>
  );
}
