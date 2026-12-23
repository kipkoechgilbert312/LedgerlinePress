/**
 * Hope Stories — public discovery feed (admin-driven, nothing hardcoded on the page).
 */
import { useEffect, useMemo, useState } from "react";
import { routeParent } from "@/components/route-parent";
import { createFileRoute, Link } from "@tanstack/react-router";
import { hopeSettingsFn, listHopeStoriesFn } from "@/lib/news/api-functions";
import { PageAd } from "@/components/page-ad";
import { HopeFooter, HopeNav } from "@/components/hope-chrome";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

export const Route = createFileRoute("/hope")({
  head: () => ({
    meta: [
      { title: "Hope Stories · LedgerlinePress" },
      {
        name: "description",
        content: "Good news from our contributors — inspiring community stories on LedgerlinePress.",
      },
    ],
  }),
  component: routeParent(HopeStoriesPage),
});

type Story = {
  id: string;
  title: string;
  body: string;
  category: string;
  locationName?: string;
  authorName: string;
  authorHandle?: string;
  authorAvatar?: string;
  authorVerified?: boolean;
  images: { url: string; caption?: string }[];
  publishedAt?: string;
  featured?: boolean;
  likes?: number;
  views?: number;
};

const FALLBACK_CATEGORIES = [
  "All",
  "Community",
  "Health",
  "Youth",
  "Education",
  "Kindness",
  "Resilience",
  "Women",
  "Environment",
  "Opportunity",
  "Innovation",
  "Giving",
];

const CATEGORY_PLACEHOLDERS: Record<string, string> = {
  Community: "https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=1200&q=80",
  Health: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80",
  Youth: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=80",
  Education: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1200&q=80",
  Kindness: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1200&q=80",
  Resilience: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=1200&q=80",
  Women: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=1200&q=80",
  Environment: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80",
  Opportunity: "https://images.unsplash.com/photo-1500937386664-56d1dfef3033?auto=format&fit=crop&w=1200&q=80",
  Innovation: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
  Giving: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=1200&q=80",
  default: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1200&q=80",
};

function storyImage(s: Story) {
  const url = s.images?.[0]?.url;
  if (url) return url;
  return CATEGORY_PLACEHOLDERS[s.category] || CATEGORY_PLACEHOLDERS.default;
}

function excerpt(body: string, lines = 2) {
  const plain = String(body || "")
    .replace(/[#*_`>/\\-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const words = plain.split(" ");
  const max = lines === 2 ? 28 : 40;
  return words.length > max ? words.slice(0, max).join(" ") + "…" : plain;
}

function readMinutes(body: string) {
  const words = String(body || "").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 180));
}

function HopeStoriesPage() {
  const { user } = useCurrentUserState();
  const [settings, setSettings] = useState<{
    enabled: boolean;
    pageTitle: string;
    pageSubtitle: string;
    categories?: string[];
  } | null>(null);
  const [stories, setStories] = useState<Story[]>([]);
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const categories = useMemo(() => {
    const fromAdmin = (settings?.categories || []).filter(Boolean);
    const list = fromAdmin.length ? fromAdmin : FALLBACK_CATEGORIES;
    const normalized = list.map((c) => c.trim()).filter(Boolean);
    if (!normalized.some((c) => c.toLowerCase() === "all")) {
      return ["All", ...normalized];
    }
    return normalized;
  }, [settings]);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [s, feed] = await Promise.all([
        hopeSettingsFn().catch(() => null),
        listHopeStoriesFn({
          data: {
            limit: 48,
            category: category && category !== "All" ? category : undefined,
          },
        }).catch(() => ({ stories: [] })),
      ]);
      if (s) {
        setSettings({
          enabled: (s as any).enabled !== false,
          pageTitle: (s as any).pageTitle || "Hope stories",
          pageSubtitle: (s as any).pageSubtitle || "Good news from our contributors.",
          categories: Array.isArray((s as any).categories) ? (s as any).categories : undefined,
        });
      } else {
        setSettings({
          enabled: true,
          pageTitle: "Hope stories",
          pageSubtitle: "Good news from our contributors.",
        });
      }
      const list = Array.isArray((feed as any)?.stories) ? (feed as any).stories : [];
      setStories(list);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load stories");
      setStories([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  if (settings && settings.enabled === false) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold text-slate-900">Hope Stories</h1>
        <p className="mt-2 text-slate-500">This section is currently unavailable.</p>
        <Link to="/" className="mt-6 inline-block font-medium text-rose-700 underline">
          Back home
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f5f3] text-slate-900">
      <HopeNav />

      {/* Header */}
      <section className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-rose-600">Hope</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            {settings?.pageTitle || "Hope stories"}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-500">
            {settings?.pageSubtitle || "Good news from our contributors."}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/hope/new"
              className="inline-flex items-center rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white no-underline shadow-sm transition hover:bg-rose-500"
            >
              Share a story
            </Link>
            {user ? (
              <Link
                to="/hope/dashboard"
                className="inline-flex items-center rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 no-underline transition hover:bg-slate-50"
              >
                Contributor studio
              </Link>
            ) : (
              <Link
                to="/login/hope"
                className="inline-flex items-center rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 no-underline transition hover:bg-slate-50"
              >
                Contributor sign in
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Category chips */}
      <div className="sticky top-0 z-10 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 py-3 sm:px-6 [scrollbar-width:none]">
          {categories.map((c) => {
            const active = category === c || (c === "All" && (!category || category === "All"));
            return (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={
                  "shrink-0 rounded-full px-4 py-2 text-sm font-medium transition " +
                  (active
                    ? "bg-slate-900 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200")
                }
              >
                {c}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
        <PageAd pageKey="hope" className="mb-8" />

        {error ? (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
            <button type="button" className="ml-3 font-semibold underline" onClick={() => void load()}>
              Retry
            </button>
          </div>
        ) : null}

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-80 animate-pulse rounded-2xl bg-white ring-1 ring-slate-100" />
            ))}
          </div>
        ) : stories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-20 text-center">
            <p className="text-lg font-semibold text-slate-800">No stories in this category yet</p>
            <p className="mt-2 text-sm text-slate-500">Try another filter or check back soon.</p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {stories.map((s) => (
              <Link
                key={s.id}
                to="/hope/$id"
                params={{ id: s.id }}
                className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-[0_1px_3px_rgba(15,23,42,0.06)] ring-1 ring-slate-200/80 no-underline transition hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-16px_rgba(15,23,42,0.18)]"
              >
                <div className="relative aspect-video overflow-hidden bg-slate-100">
                  <img
                    src={storyImage(s)}
                    alt=""
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                  {s.category ? (
                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-800 shadow-sm">
                      {s.category}
                    </span>
                  ) : null}
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <h2 className="text-[15px] font-semibold leading-snug tracking-tight text-slate-900 line-clamp-2">
                    {s.title}
                  </h2>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-500">{excerpt(s.body)}</p>
                  <div className="mt-auto flex items-center gap-2.5 pt-4">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200">
                      {s.authorAvatar ? (
                        <img src={s.authorAvatar} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <span className="text-xs font-semibold text-slate-500">
                          {(s.authorName || "C").slice(0, 1).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-slate-800">
                        {s.authorName || "Contributor"}
                        {s.authorVerified ? (
                          <span className="ml-1 text-[10px] font-medium text-emerald-600">Verified</span>
                        ) : null}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Contributor · {readMinutes(s.body)} min read
                      </p>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <HopeFooter />
    </main>
  );
}
