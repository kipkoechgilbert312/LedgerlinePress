/**
 * Hope Stories — public programme portal + discovery feed.
 */
import { useEffect, useState } from "react";
import { routeParent } from "@/components/route-parent";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  hopeSettingsFn,
  listHopeStoriesFn,
  toggleHopeLikeFn,
  shareHopeStoryFn,
  listHubCategoriesFn,
} from "@/lib/news/api-functions";
import { HubCategoryBar } from "@/components/hub-category-bar";
import { PageAd } from "@/components/page-ad";
import { HopeFooter, HopeNav } from "@/components/hope-chrome";
import { btnClass, btnLine } from "@/components/ui";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

export const Route = createFileRoute("/hope")({
  head: () => ({
    meta: [
      { title: "Hope Stories · LedgerlinePress" },
      {
        name: "description",
        content:
          "Discover inspiring journeys, acts of kindness and community transformations. Share a Hope Story on LedgerlinePress.",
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
  seekingHelp: boolean;
  helpGoalCents: number;
  helpReceivedCents: number;
  helpCurrency: string;
  locationName: string;
  likes: number;
  comments: number;
  shares: number;
  authorName: string;
  authorHandle: string;
  authorVerified: boolean;
  images: { url: string; caption: string }[];
  publishedAt: string;
};

const CATEGORIES = [
  "Inspirational Journeys",
  "Human Resilience",
  "Community Transformation",
  "Acts of Kindness",
  "Education & Opportunity",
  "Women Empowerment",
  "Youth Achievement",
  "Health & Wellbeing",
  "Entrepreneurship",
  "Giving & Charity",
  "Environmental Impact",
  "Social Innovation",
];

function HopeStoriesPage() {
  const { user } = useCurrentUserState();
  const [settings, setSettings] = useState<{
    enabled: boolean;
    pageTitle: string;
    pageSubtitle: string;
    premiumRequired: boolean;
  } | null>(null);
  const [stories, setStories] = useState<Story[]>([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load(search = q) {
    setLoading(true);
    setError("");
    try {
      const [s, list] = await Promise.all([
        hopeSettingsFn(),
        listHopeStoriesFn({
          data: {
            q: search || undefined,
            category: category || undefined,
            limit: 36,
          },
        }),
      ]);
      setSettings(s as any);
      setStories(((list as any).stories || []) as Story[]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load stories");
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
        <h1 className="font-serif text-2xl">Hope Stories</h1>
        <p className="mt-2 text-mute">This section is currently unavailable.</p>
        <Link to="/" className="mt-6 inline-block text-claret underline">
          Back home
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf6f4] text-ink">
      <HopeNav />

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#2a1518] text-white">
        <div
          className="absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              "url(https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1600&q=80)",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#2a1518] via-[#2a1518]/92 to-[#2a1518]/50" />
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose-200">Hope Stories</p>
          <h1 className="mt-4 max-w-2xl font-serif text-4xl font-semibold leading-tight sm:text-5xl">
            Every Life Has a Story.
            <br />
            Every Story Can Inspire Hope.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-rose-50/90">
            Discover inspiring journeys, remarkable people, acts of kindness and community transformations.
            Share a story and help positive change reach further.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/hope/new" className={btnClass + " bg-rose-600 text-white no-underline"}>
              Share a Hope Story
            </Link>
            <a href="#discover" className={btnLine + " border-white/30 bg-white/10 text-white no-underline"}>
              Explore stories
            </a>
            {user ? (
              <Link to="/hope/dashboard" className={btnLine + " border-white/30 text-white no-underline"}>
                Contributor Studio
              </Link>
            ) : (
              <Link to="/register/hope" className={btnLine + " border-white/30 text-white no-underline"}>
                Become a Hope Contributor
              </Link>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <PageAd pageKey="hope" className="mb-8" />

        {/* Programme intro */}
        <section className="grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className="font-serif text-2xl text-ink">What Hope Stories is</h2>
            <p className="mt-3 text-sm leading-relaxed text-mute">
              Hope Stories is LedgerlinePress&apos;s programme for authentic, uplifting journalism: journeys of
              resilience, community transformation, education, health, entrepreneurship and kindness. Stories are
              reviewed by editors. Contributions that meet programme rules may earn rewards in KES when earnings
              are enabled by administrators. Donations to verified initiatives are separate from contributor earnings.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-slate-700">
              <li>• Anyone may read and share published stories</li>
              <li>• Contributors register, complete verification, then submit</li>
              <li>• Editorial review protects accuracy, consent and dignity</li>
              <li>• Organizations may share verified impact stories</li>
            </ul>
          </div>
          <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-rose-900">Participation pathways</h3>
            <ul className="mt-3 space-y-2 text-sm text-mute">
              <li><strong className="text-ink">Story contributors</strong> — original written stories</li>
              <li><strong className="text-ink">Photographers & videographers</strong> — visual contributions</li>
              <li><strong className="text-ink">Story subjects</strong> — sharing lived experience</li>
              <li><strong className="text-ink">Organizations</strong> — verified impact stories</li>
              <li><strong className="text-ink">Hope partners</strong> — legitimate sponsorship of initiatives</li>
            </ul>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link to="/register/hope" className={btnClass + " bg-rose-700 text-sm text-white no-underline"}>
                Register
              </Link>
              <Link to="/login/hope" className={btnLine + " text-sm no-underline"}>
                Sign in
              </Link>
              <Link to="/hope/guidelines" className={btnLine + " text-sm no-underline"}>
                Guidelines
              </Link>
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="mt-12">
          <h2 className="font-serif text-2xl text-ink">Story categories</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCategory("")}
              className={
                "rounded-full px-3 py-1.5 text-xs font-semibold " +
                (!category ? "bg-rose-800 text-white" : "border border-slate-200 bg-white text-slate-700")
              }
            >
              All
            </button>
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={
                  "rounded-full px-3 py-1.5 text-xs font-semibold " +
                  (category === c ? "bg-rose-800 text-white" : "border border-slate-200 bg-white text-slate-700")
                }
              >
                {c}
              </button>
            ))}
          </div>
        </section>

        {/* Discovery */}
        <section id="discover" className="mt-12 scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl text-ink">Discover Hope Stories</h2>
              <p className="mt-1 text-sm text-mute">Featured and latest published contributions</p>
            </div>
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                void load(q);
              }}
            >
              <input
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm"
                placeholder="Search stories…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
              <button type="submit" className={btnClass + " bg-rose-800 text-sm text-white"}>
                Search
              </button>
            </form>
          </div>

          {error ? <p className="mt-4 text-sm text-red-800">{error}</p> : null}
          {loading ? (
            <p className="mt-8 text-sm text-mute">Loading stories…</p>
          ) : stories.length === 0 ? (
            <p className="mt-8 rounded-2xl border border-dashed border-rose-200 bg-white py-16 text-center text-sm text-mute">
              No published Hope Stories yet. Be the first to share one.
            </p>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {stories.map((s) => {
                const img = s.images?.[0]?.url;
                return (
                  <Link
                    key={s.id}
                    to="/hope/$id"
                    params={{ id: s.id }}
                    className="group overflow-hidden rounded-2xl border border-rose-100 bg-white shadow-sm no-underline transition hover:shadow-md"
                  >
                    <div className="aspect-[16/10] bg-rose-50">
                      {img ? (
                        <img src={img} alt="" className="h-full w-full object-cover transition group-hover:scale-[1.02]" loading="lazy" />
                      ) : (
                        <div className="flex h-full items-center justify-center text-rose-200">Hope</div>
                      )}
                    </div>
                    <div className="p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-rose-700">
                        {s.category || "Hope"} · {s.authorName || "Contributor"}
                      </p>
                      <h3 className="mt-1 text-[15px] font-semibold leading-snug text-ink group-hover:text-rose-900">
                        {s.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-sm text-mute">{s.body}</p>
                      <p className="mt-3 text-xs text-mute">
                        ❤️ {s.likes || 0} · 💬 {s.comments || 0} · ↗ {s.shares || 0}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Safeguarding note */}
        <section className="mt-14 rounded-3xl border border-rose-100 bg-white p-6 sm:p-8">
          <h2 className="font-serif text-xl text-ink">Ethical storytelling</h2>
          <p className="mt-2 text-sm leading-relaxed text-mute">
            Hope Stories requires informed consent, protection of minors and vulnerable people, honesty about claims,
            and transparent sponsorship. We do not exploit suffering for engagement. See{" "}
            <Link to="/hope/guidelines" className="font-semibold text-rose-800 underline">
              guidelines
            </Link>{" "}
            and{" "}
            <Link to="/hope/safety" className="font-semibold text-rose-800 underline">
              safety
            </Link>
            .
          </p>
        </section>
      </div>

      <HopeFooter />
    </main>
  );
}
