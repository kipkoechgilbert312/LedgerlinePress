/**
 * Ledgerline Entertainment — public feed only.
 * Upload, creator tools and earnings live in /entertainment/dashboard.
 */
import { T } from "@/lib/site-copy";
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  listEntertainmentPostsFn,
  toggleEntertainmentLikeFn,
  shareEntertainmentPostFn,
} from "@/lib/news/api-functions";
import { SiteFrame } from "@/components/site-frame";
import { RequireAuthButton } from "@/components/require-auth-action";
import { btnLine, inputClass } from "@/components/ui";
import { PageAd } from "@/components/page-ad";
import { DistributionPlacement } from "@/components/distribution-placement";

export const Route = createFileRoute("/entertainment/")({
  head: () => ({
    meta: [
      { title: "Ledgerline Entertainment · Memes, comedy & viral content" },
      {
        name: "description",
        content: "Discover memes, comedy videos and viral entertainment from Kenya and beyond.",
      },
    ],
  }),
  component: EntertainmentHome,
});

type Post = {
  id: string;
  title: string;
  caption: string;
  mediaUrl: string;
  mediaType: string;
  category: string;
  likes: number;
  commentsCount: number;
  shares: number;
  views: number;
  authorName: string;
  isFeatured?: boolean;
  isSponsored?: boolean;
  hashtags?: string;
};

const SORTS = [
  { id: "trending", label: "Trending" },
  { id: "latest", label: "Latest" },
  { id: "discussed", label: "Most discussed" },
];

const DEFAULT_CATS = [
  { id: "", label: "All" },
  { id: "memes", label: "Memes" },
  { id: "comedy-videos", label: "Comedy videos" },
  { id: "funny-pictures", label: "Funny pictures" },
  { id: "viral-videos", label: "Viral videos" },
  { id: "jokes", label: "Jokes" },
  { id: "celebrity", label: "Celebrity" },
  { id: "african", label: "African" },
  { id: "kenya", label: "Kenya" },
];

function EntertainmentHome() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState(DEFAULT_CATS);
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("trending");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const res: any = await listEntertainmentPostsFn({
        data: { category: category || undefined, sort, q: q || undefined, limit: 36 },
      });
      setPosts(Array.isArray(res?.posts) ? res.posts : []);
      // Admin-managed categories when server provides them
      if (Array.isArray(res?.categories) && res.categories.length) {
        setCategories([
          { id: "", label: "All" },
          ...res.categories.map((c: any) => ({
            id: c.id || c.slug || c,
            label: c.label || c.name || String(c.id || c),
          })),
        ]);
      }
    } catch {
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, sort]);

  return (
    <SiteFrame>

      <section className="relative overflow-hidden bg-[#1a1025] text-white">
        <div
          className="absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              "url(https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1600&q=80)",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1a1025] via-[#1a1025]/92 to-[#1a1025]/40" />
        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-200"><T k="entertainmentindex_entertainment" /></p>
          <h1 className="mt-3 max-w-xl font-serif text-3xl font-semibold sm:text-4xl"><T k="entertainmentindex_memes_comedy_viral_moments" />{" "}</h1>
          <p className="mt-3 max-w-lg text-sm text-violet-50/90"><T k="entertainmentindex_discover_funny_pictures_jokes_and_videos" />{" "}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <a href="#feed" className="rounded-full bg-violet-600 px-4 py-2 text-sm font-semibold text-white no-underline"><T k="entertainmentindex_browse_feed" />{" "}</a>
            <Link to="/entertainment/dashboard" className="rounded-full border border-white/30 px-4 py-2 text-sm font-semibold text-white no-underline"><T k="entertainmentindex_creator_studio" />{" "}</Link>
            <Link to="/register/entertainment" className="rounded-full border border-white/30 px-4 py-2 text-sm font-semibold text-white no-underline"><T k="entertainmentindex_become_a_creator" />{" "}</Link>
          </div>
        </div>
      </section>
<div className="min-h-screen bg-[#0b0b12] text-white">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
          <PageAd pageKey="entertainment" className="mb-4" />
          <DistributionPlacement placement="entertainment_feed" limit={2} className="mb-6" />

          {/* Sort chips */}
          <div className="flex flex-wrap gap-2">
            {SORTS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSort(s.id)}
                className={
                  "rounded-full px-3 py-1.5 text-xs font-semibold transition " +
                  (sort === s.id ? "bg-white text-violet-950" : "border border-white/20 text-violet-50 hover:bg-white/10")
                }
              >
                {s.label}
              </button>
            ))}
          </div>

          {/* Category chips — admin can extend via API categories */}
          <div className="mt-3 flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c.id || "all"}
                type="button"
                onClick={() => setCategory(c.id)}
                className={
                  "rounded-full px-3 py-1.5 text-xs font-semibold transition " +
                  (category === c.id ? "bg-fuchsia-500 text-white" : "bg-white/10 text-violet-100 hover:bg-white/15")
                }
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="mt-4 flex gap-2">
            <input
              className={inputClass + " flex-1 border-white/15 bg-white/10 text-white placeholder:text-violet-200/50"}
              placeholder="Search memes, hashtags, creators…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && void load()}
            />
            <button
              type="button"
              className="rounded-xl bg-fuchsia-500 px-4 py-2 text-sm font-semibold text-white"
              onClick={() => void load()}
            ><T k="entertainmentindex_search" />{" "}</button>
          </div>

          <section className="mt-8">
            <h1 className="font-serif text-2xl text-white sm:text-3xl">
              {sort === "trending" ? "Trending now" : sort === "discussed" ? "Most discussed" : "Latest"}
            </h1>

            {loading ? (
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="h-64 animate-pulse rounded-2xl bg-white/5" />
                ))}
              </div>
            ) : posts.length === 0 ? (
              <div className="mt-8 rounded-3xl border border-dashed border-white/15 bg-white/5 px-6 py-16 text-center">
                <p className="font-serif text-2xl text-white"><T k="entertainmentindex_no_published_updates" /></p>
                <p className="mt-2 text-sm text-violet-200/75"><T k="entertainmentindex_new_memes_jokes_and_clips_will_appear_he" />{" "}</p>
              </div>
            ) : (
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {posts.map((p) => (
                  <PostCard key={p.id} post={p} onRefresh={load} />
                ))}
              </div>
            )}
          </section>

          <PageAd pageKey="entertainment_bottom" className="mt-10" />
        </div>
      </div>
    </SiteFrame>
  );
}

function PostCard({ post, onRefresh }: { post: Post; onRefresh: () => void }) {
  return (
    <article className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 shadow-lg">
      <Link to="/entertainment/$id" params={{ id: post.id }} className="block aspect-square overflow-hidden bg-black/40">
        {post.mediaType === "video" ? (
          <video src={post.mediaUrl} className="h-full w-full object-cover" muted playsInline preload="metadata" />
        ) : post.mediaUrl ? (
          <img src={post.mediaUrl} alt="" className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <div className="flex h-full items-center justify-center p-4 text-center text-sm text-violet-200">{post.caption}</div>
        )}
      </Link>
      <div className="p-4">
        <div className="flex flex-wrap gap-1">
          {post.isSponsored ? (
            <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-200"><T k="entertainmentindex_sponsored" /></span>
          ) : null}
          {post.isFeatured ? (
            <span className="rounded-full bg-fuchsia-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-fuchsia-200"><T k="entertainmentindex_featured" /></span>
          ) : null}
          <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-violet-200">{post.category}</span>
        </div>
        <Link
          to="/entertainment/$id"
          params={{ id: post.id }}
          className="mt-2 block font-semibold text-white no-underline hover:text-fuchsia-200"
        >
          {post.title || "Untitled"}
        </Link>
        <p className="mt-1 line-clamp-2 text-xs text-violet-200/80">{post.caption}</p>
        <p className="mt-2 text-[11px] text-violet-300/70">
          {post.authorName} · {post.views}{" "}<T k="entertainmentindex_views" />{" "}{post.likes}{" "}<T k="entertainmentindex_likes" />{" "}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <RequireAuthButton
            className={btnLine + " border-white/20 text-xs text-white"}
            onClick={async () => {
              try {
                await toggleEntertainmentLikeFn({ data: { postId: post.id } });
                onRefresh();
              } catch {
                /* */
              }
            }}
          ><T k="entertainmentindex_like" />{" "}</RequireAuthButton>
          <RequireAuthButton
            className={btnLine + " border-white/20 text-xs text-white"}
            onClick={async () => {
              try {
                await shareEntertainmentPostFn({ data: { postId: post.id } });
                const url = `${typeof window !== "undefined" ? window.location.origin : ""}/entertainment/${post.id}`;
                await navigator.clipboard?.writeText(url);
              } catch {
                /* */
              }
            }}
          ><T k="entertainmentindex_share" />{" "}</RequireAuthButton>
          <Link to="/entertainment/$id" params={{ id: post.id }} className="ml-auto text-xs font-semibold text-fuchsia-300 no-underline"><T k="entertainmentindex_open" />{" "}</Link>
        </div>
      </div>
    </article>
  );
}
