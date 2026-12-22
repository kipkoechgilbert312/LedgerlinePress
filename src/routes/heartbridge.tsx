/**
 * HeartBridge public programme portal + advice / introduction discovery feed.
 * Settings copy from admin when present.
 */
import { useEffect, useMemo, useState } from "react";
import { routeParent } from "@/components/route-parent";
import { createFileRoute, Link } from "@tanstack/react-router";
import { listHeartBridgeFn, shareHeartBridgeFn, toggleHeartBridgeLikeFn } from "@/lib/news/api-functions";
import { listHubCategoriesFn } from "@/lib/news/api-functions";
import { HubCategoryBar } from "@/components/hub-category-bar";
import { PageAd } from "@/components/page-ad";
import { ProfileAvatar } from "@/components/profile-avatar";
import { SiteFrame } from "@/components/site-frame";
import { btnClass, btnLine, inputClass } from "@/components/ui";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

export const Route = createFileRoute("/heartbridge")({
  head: () => ({
    meta: [
      { title: "HeartBridge · Advice & connections · LedgerlinePress" },
      {
        name: "description",
        content:
          "Seek relationship advice, share experiences, and discover personal introductions on HeartBridge.",
      },
    ],
  }),
  component: routeParent(HeartBridgePage),
});

type Req = {
  id: string;
  kind: string;
  title: string;
  teaser: string;
  body: string;
  isPaywalled: boolean;
  unlockPriceCents: number;
  category: string;
  seeking: string;
  likes: number;
  commentsCount: number;
  shares: number;
  authorName: string;
  authorHandle: string;
  authorAvatar: string;
  authorVerified?: boolean;
  publishedAt: string;
  imageUrl: string;
  isFeatured?: boolean;
};

type HbSettings = {
  enabled?: boolean;
  pageTitle?: string;
  pageSubtitle?: string;
  adsEnabled?: boolean;
  premiumPostCents?: number;
  unlockCents?: number;
  guidelinesMd?: string;
  aboutMd?: string;
  guestAdvice?: boolean;
};

const TOPICS = [
  "Relationship advice",
  "Reconciliation",
  "Personal introductions",
  "Marriage & partnership",
  "Friendship",
  "Family",
  "Healing",
  "Success stories",
];

function money(cents: number) {
  if (!cents || cents <= 0) return "";
  return `KES ${(cents / 100).toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
}

function HeartBridgePage() {
  const { user } = useCurrentUserState();
  const [settings, setSettings] = useState<HbSettings | null>(null);
  const [requests, setRequests] = useState<Req[]>([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [kind, setKind] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res: any = await listHeartBridgeFn({
        data: {
          q: q || undefined,
          category: category || undefined,
          kind: kind || undefined,
          limit: 36,
        },
      });
      setSettings(res?.settings || {});
      setRequests(Array.isArray(res?.requests) ? res.requests : Array.isArray(res?.posts) ? res.posts : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load HeartBridge");
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, kind]);

  const title = settings?.pageTitle || "HeartBridge";
  const subtitle =
    settings?.pageSubtitle ||
    "Advice, reconciliation, success stories and personal introductions — with privacy and respect.";

  if (settings && settings.enabled === false) {
    return (
      <SiteFrame>
        <div className="mx-auto max-w-lg px-4 py-16 text-center">
          <h1 className="font-serif text-2xl">HeartBridge</h1>
          <p className="mt-2 text-sm text-mute">This section is currently unavailable.</p>
        </div>
      </SiteFrame>
    );
  }

  return (
    <SiteFrame>
      <section className="relative overflow-hidden bg-[#1a0f1c] text-white">
        <div
          className="absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              "url(https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=1600&q=80)",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1a0f1c] via-[#1a0f1c]/92 to-[#1a0f1c]/45" />
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-22">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-fuchsia-200">HeartBridge</p>
          <h1 className="mt-4 max-w-2xl font-serif text-4xl font-semibold leading-tight sm:text-5xl">
            Advice. Connection.
            <br />
            Stories of the heart.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-fuchsia-50/90">{subtitle}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/heartbridge/new" className={btnClass + " bg-fuchsia-600 text-white no-underline"}>
              Share or seek advice
            </Link>
            <a href="#discover" className={btnLine + " border-white/30 bg-white/10 text-white no-underline"}>
              Explore posts
            </a>
            {user ? (
              <Link to="/heartbridge/dashboard" className={btnLine + " border-white/30 text-white no-underline"}>
                Member Studio
              </Link>
            ) : (
              <>
                <Link to="/register/heartbridge" className={btnLine + " border-white/30 text-white no-underline"}>
                  Join HeartBridge
                </Link>
                <Link to="/login/heartbridge" className={btnLine + " border-white/30 text-white no-underline"}>
                  Sign in
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        {settings?.adsEnabled !== false ? <PageAd pageKey="heartbridge" className="mb-8" /> : null}

        <section className="grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className="font-serif text-2xl text-ink">About the programme</h2>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-mute">
              {(settings?.aboutMd || "").trim() ||
                "HeartBridge is LedgerlinePress’s space for relationship advice, reconciliation stories, success stories and optional personal introductions. Posts may be moderated. Private profile details stay protected. Paid unlocks, when enabled by admin, support creators — amounts are in KES and configured on the desk."}
            </p>
          </div>
          <div className="rounded-3xl border border-fuchsia-100 bg-white p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-fuchsia-900">How it works</h3>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-mute">
              <li>Register a HeartBridge account (separate from Author or Employer).</li>
              <li>Complete your profile and privacy preferences.</li>
              <li>Post advice requests, guidance or introductions.</li>
              <li>Editors may review content before it goes live.</li>
              <li>Earn when admin enables creator rewards / paid access.</li>
            </ol>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link to="/register/heartbridge" className={btnClass + " bg-fuchsia-800 text-sm text-white no-underline"}>
                Register
              </Link>
              <Link to="/login/heartbridge" className={btnLine + " text-sm no-underline"}>
                Sign in
              </Link>
              <Link to="/heartbridge/partners" className={btnLine + " text-sm no-underline"}>
                Partners
              </Link>
            </div>
          </div>
        </section>

        <section className="mt-12">
          <h2 className="font-serif text-2xl text-ink">Topics</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCategory("")}
              className={
                "rounded-full px-3 py-1.5 text-xs font-semibold " +
                (!category ? "bg-fuchsia-800 text-white" : "border border-slate-200 bg-white text-slate-700")
              }
            >
              All
            </button>
            {TOPICS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={
                  "rounded-full px-3 py-1.5 text-xs font-semibold " +
                  (category === c ? "bg-fuchsia-800 text-white" : "border border-slate-200 bg-white text-slate-700")
                }
              >
                {c}
              </button>
            ))}
          </div>
        </section>

        {(settings?.guidelinesMd || "").trim() ? (
          <section className="mt-10 rounded-2xl border border-fuchsia-100 bg-[#fdf8fc] p-5">
            <h2 className="font-serif text-xl text-ink">Guidelines</h2>
            <p className="mt-2 whitespace-pre-wrap text-sm text-mute">{settings?.guidelinesMd}</p>
          </section>
        ) : null}

        <section id="discover" className="mt-12 scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl text-ink">{title}</h2>
              <p className="mt-1 text-sm text-mute">Latest advice and introductions</p>
            </div>
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                void load();
              }}
            >
              <input
                className={inputClass + " rounded-full"}
                placeholder="Search…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
              <button type="submit" className={btnClass + " bg-fuchsia-800 text-sm text-white"}>
                Search
              </button>
            </form>
          </div>

          {error ? <p className="mt-4 text-sm text-red-800">{error}</p> : null}
          {loading ? (
            <p className="mt-8 text-sm text-mute">Loading…</p>
          ) : requests.length === 0 ? (
            <p className="mt-8 rounded-2xl border border-dashed border-fuchsia-200 bg-white py-16 text-center text-sm text-mute">
              No published HeartBridge posts yet.
            </p>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {requests.map((r) => (
                <Link
                  key={r.id}
                  to="/heartbridge/$id"
                  params={{ id: r.id }}
                  className="group overflow-hidden rounded-2xl border border-fuchsia-100 bg-white shadow-sm no-underline transition hover:shadow-md"
                >
                  <div className="aspect-[16/10] bg-fuchsia-50">
                    {r.imageUrl ? (
                      <img src={r.imageUrl} alt="" className="h-full w-full object-cover" loading="lazy" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-fuchsia-200">HeartBridge</div>
                    )}
                  </div>
                  <div className="p-4">
                    <div className="flex items-center gap-2">
                      <ProfileAvatar src={r.authorAvatar} name={r.authorName} size={28} />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-ink">{r.authorName || "Member"}</p>
                        <p className="text-[10px] uppercase tracking-wide text-fuchsia-700">
                          {r.category || r.kind || "Advice"}
                        </p>
                      </div>
                    </div>
                    <h3 className="mt-2 text-[15px] font-semibold leading-snug text-ink group-hover:text-fuchsia-900">
                      {r.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-sm text-mute">{r.teaser || r.body}</p>
                    <p className="mt-3 text-xs text-mute">
                      ❤️ {r.likes || 0} · 💬 {r.commentsCount || 0}
                      {r.isPaywalled && r.unlockPriceCents
                        ? ` · Unlock ${money(r.unlockPriceCents)}`
                        : ""}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="mt-14 rounded-3xl bg-[#1a0f1c] px-6 py-10 text-center text-white">
          <h2 className="font-serif text-2xl">Ready to join the conversation?</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-fuchsia-100/80">
            Create a HeartBridge account, set privacy preferences, and open your Member Studio.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/register/heartbridge" className={btnClass + " bg-fuchsia-600 text-white no-underline"}>
              Register
            </Link>
            <Link to="/login/heartbridge" className={btnLine + " border-white/30 text-white no-underline"}>
              Sign in
            </Link>
            <Link to="/heartbridge/dashboard" className={btnLine + " border-white/30 text-white no-underline"}>
              Studio
            </Link>
          </div>
        </section>
      </div>
    </SiteFrame>
  );
}
