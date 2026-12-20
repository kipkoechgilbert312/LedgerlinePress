/**
 * Ledgerline Entertainment home — memes, comedy, viral content.
 */
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  listEntertainmentPostsFn,
  toggleEntertainmentLikeFn,
  shareEntertainmentPostFn,
} from "@/lib/news/api-functions";
import { SiteFrame } from "@/components/site-frame";
import { AuthModalTrigger } from "@/components/auth-modal";
import { RequireAuthButton } from "@/components/require-auth-action";
import { btnClass, btnLine, inputClass } from "@/components/ui";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { PageAd } from "@/components/page-ad";

export const Route = createFileRoute("/entertainment/")({
  head: () => ({
    meta: [
      { title: "Ledgerline Entertainment · Memes, comedy & viral content" },
      {
        name: "description",
        content: "Discover memes, comedy videos and viral entertainment. Upload, compete and follow creators on LedgerlinePress.",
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

const NAV = [
  { to: "/entertainment", label: "Home", sort: "latest" },
  { to: "/entertainment", label: "Trending", sort: "trending" },
  { to: "/entertainment", label: "Latest", sort: "latest" },
  { to: "/entertainment/competitions", label: "Competitions" },
  { to: "/entertainment/create", label: "Upload" },
  { to: "/entertainment/dashboard", label: "Creator dashboard" },
];

const CATS = [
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
  const { user } = useCurrentUserState();
  const [posts, setPosts] = useState<Post[]>([]);
  const [settings, setSettings] = useState<any>(null);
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
      setSettings(res?.settings || null);
      setPosts(Array.isArray(res?.posts) ? res.posts : []);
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

  const title = settings?.pageTitle || "Ledgerline Entertainment";
  const subtitle = settings?.pageSubtitle || "Memes, comedy and viral moments.";

  const featured = posts.filter((p) => p.isFeatured).slice(0, 3);
  const feed = posts;

  return (
    <SiteFrame>
      <div className="min-h-screen bg-[#0b0b12] text-white">
        <header className="border-b border-white/10 bg-gradient-to-br from-violet-950 via-[#12081f] to-fuchsia-950">
          <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-fuchsia-300/90">LedgerlinePress</p>
                <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
                <p className="mt-3 text-sm text-violet-100/85 sm:text-base">{subtitle}</p>
                <div className="mt-6 flex flex-wrap gap-2">
                  <Link
                    to="/entertainment/create"
                    className="rounded-full bg-fuchsia-500 px-5 py-2.5 text-sm font-semibold text-white no-underline hover:bg-fuchsia-400"
                  >
                    Upload meme / video
                  </Link>
                  <Link
                    to="/entertainment/competitions"
                    className="rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-white no-underline hover:bg-white/10"
                  >
                    Competitions
                  </Link>
                </div>
              </div>
              <div className="w-full max-w-xs rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                <p className="text-sm font-semibold">Creator access</p>
                <p className="mt-1 text-xs text-violet-100/80">
                  Entertainment accounts are independent. Same email as Author is allowed — separate password and dashboard.
                </p>
                {user ? (
                  <Link
                    to="/entertainment/dashboard"
                    className="mt-3 block rounded-xl bg-white px-4 py-2.5 text-center text-sm font-semibold text-violet-950 no-underline"
                  >
                    Creator dashboard
                  </Link>
                ) : (
                  <div className="mt-3 flex flex-col gap-2">
                    <AuthModalTrigger
                      mode="register"
                      kind={"entertainment" as any}
                      className="rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-violet-950"
                    >
                      Register as creator
                    </AuthModalTrigger>
                    <AuthModalTrigger
                      mode="login"
                      kind={"entertainment" as any}
                      className="rounded-xl border border-white/30 px-4 py-2.5 text-sm font-semibold text-white"
                    >
                      Sign in
                    </AuthModalTrigger>
                  </div>
                )}
              </div>
            </div>
            <nav className="mt-8 flex flex-wrap gap-2 border-t border-white/10 pt-5 text-sm">
              {NAV.map((n) =>
                n.sort ? (
                  <button
                    key={n.label}
                    type="button"
                    className={
                      "rounded-full px-3 py-1 " +
                      (sort === n.sort && !n.to.includes("competition")
                        ? "bg-white text-violet-950"
                        : "border border-white/20 text-violet-50 hover:bg-white/10")
                    }
                    onClick={() => setSort(n.sort!)}
                  >
                    {n.label}
                  </button>
                ) : (
                  <Link
                    key={n.label}
                    to={n.to}
                    className="rounded-full border border-white/20 px-3 py-1 text-violet-50 no-underline hover:bg-white/10"
                  >
                    {n.label}
                  </Link>
                ),
              )}
            </nav>
          </div>
        </header>

        <div className="mx-auto max-w-6xl px-4 py-8">
          <PageAd pageKey="entertainment" className="mb-6" />

          <div className="flex flex-wrap gap-2">
            {CATS.map((c) => (
              <button
                key={c.id || "all"}
                type="button"
                onClick={() => setCategory(c.id)}
                className={
                  "rounded-full px-3 py-1.5 text-xs font-semibold " +
                  (category === c.id ? "bg-fuchsia-500 text-white" : "bg-white/10 text-violet-100 hover:bg-white/15")
                }
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="mt-4 flex gap-2">
            <input
              className={inputClass + " flex-1 bg-white/10 text-white placeholder:text-violet-200/50 border-white/15"}
              placeholder="Search memes, hashtags, creators…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && void load()}
            />
            <button type="button" className={btnClass + " bg-fuchsia-500 text-white"} onClick={() => void load()}>
              Search
            </button>
          </div>

          {featured.length > 0 ? (
            <section className="mt-8">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-fuchsia-300">Featured viral</h2>
              <div className="mt-3 grid gap-4 sm:grid-cols-3">
                {featured.map((p) => (
                  <PostCard key={p.id} post={p} onRefresh={load} dark />
                ))}
              </div>
            </section>
          ) : null}

          <section className="mt-10">
            <h2 className="font-serif text-2xl text-white">
              {sort === "trending" ? "Trending now" : sort === "discussed" ? "Most discussed" : "Latest uploads"}
            </h2>
            {loading ? (
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="h-64 animate-pulse rounded-2xl bg-white/5" />
                ))}
              </div>
            ) : feed.length === 0 ? (
              <div className="mt-8 rounded-3xl border border-dashed border-white/15 bg-white/5 px-6 py-16 text-center">
                <p className="font-serif text-2xl">No posts yet</p>
                <p className="mt-2 text-sm text-violet-200/80">Be the first to upload a meme or comedy clip.</p>
                <Link to="/entertainment/create" className={btnClass + " mt-6 inline-block bg-fuchsia-500 text-white no-underline"}>
                  Upload content
                </Link>
              </div>
            ) : (
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {feed.map((p) => (
                  <PostCard key={p.id} post={p} onRefresh={load} dark />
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

function PostCard({ post, onRefresh, dark }: { post: Post; onRefresh: () => void; dark?: boolean }) {
  return (
    <article
      className={
        "overflow-hidden rounded-2xl border shadow-lg " +
        (dark ? "border-white/10 bg-white/5" : "border-slate-200 bg-white")
      }
    >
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
            <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-200">Sponsored</span>
          ) : null}
          {post.isFeatured ? (
            <span className="rounded-full bg-fuchsia-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-fuchsia-200">Featured</span>
          ) : null}
          <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-violet-200">{post.category}</span>
        </div>
        <Link to="/entertainment/$id" params={{ id: post.id }} className="mt-2 block font-semibold text-white no-underline hover:text-fuchsia-200">
          {post.title || "Untitled"}
        </Link>
        <p className="mt-1 line-clamp-2 text-xs text-violet-200/80">{post.caption}</p>
        <p className="mt-2 text-[11px] text-violet-300/70">
          {post.authorName} · {post.views} views · {post.likes} likes
        </p>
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
          >
            Like
          </RequireAuthButton>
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
          >
            Share
          </RequireAuthButton>
          <Link
            to="/entertainment/$id"
            params={{ id: post.id }}
            className="ml-auto text-xs font-semibold text-fuchsia-300 no-underline"
          >
            Open
          </Link>
        </div>
      </div>
    </article>
  );
}
