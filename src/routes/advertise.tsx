import { routeParent } from "@/components/route-parent";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome } from "@/lib/news/api-functions";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass } from "@/components/ui";
import { HouseAdSlot } from "@/components/house-ad";

/**
 * Public advertising page. Booking happens inside the advertiser dashboard
 * (New campaign), so this page only explains the options and links there.
 */
export const Route = createFileRoute("/advertise")({
  loader: async () => {
    const home = await getHome();
    return { chrome: home?.chrome };
  },
  head: () => ({
    meta: [
      { title: "Advertise on Ledgerline · Self-serve placements" },
      {
        name: "description",
        content:
          "Businesses buy homepage, category, sponsored article, newsletter and featured-business ads directly. Choose dates, pay, track performance.",
      },
    ],
  }),
  component: routeParent(AdvertisePage),
});

const OPTIONS = [
  { t: "Sponsored article fees", d: "Native stories under Sponsored with your branding and shareable URL." },
  { t: "Homepage & category ads", d: "Premium homepage banner or targeted category-page placements." },
  { t: "Newsletter sponsorships", d: "Logo + CTA in the Ledgerline email newsletter." },
  { t: "Featured business", d: "Directory spotlight and homepage business announcement strip." },
];

function AdvertisePage() {
  const { chrome } = Route.useLoaderData();
  const { user } = useCurrentUserState();

  return (
    <SiteFrame chrome={chrome}>
      <section className="relative overflow-hidden bg-[#111827] text-white">
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "url(https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1600&q=80)",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#111827] via-[#111827]/90 to-[#111827]/50" />
        <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">Advertise</p>
          <h1 className="mt-3 max-w-2xl font-serif text-4xl font-semibold leading-tight sm:text-5xl">Reach LedgerlinePress audiences</h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-200">
            Self-serve placements across homepage, categories, sponsored articles and more. Pick a placement, upload your advert,
            choose dates, pay securely, and track performance — all from your advertiser dashboard.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {user ? (
              <Link to="/advertiser" hash="create" className="rounded-full bg-amber-500 px-4 py-2 text-sm font-semibold text-ink no-underline">
                Create a campaign
              </Link>
            ) : (
              <Link to="/register/advertiser" className="rounded-full bg-amber-500 px-4 py-2 text-sm font-semibold text-ink no-underline">
                Create an advertiser account
              </Link>
            )}
            <Link to={user ? "/advertiser" : "/login/advertiser"} className="rounded-full border border-white/30 px-4 py-2 text-sm font-semibold text-white no-underline">
              {user ? "Open my dashboard" : "Sign in"}
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-3 py-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-claret">Self-serve ads</p>
            <h1 className="mt-1 font-serif text-3xl text-ink">Advertise on Ledgerline</h1>
            <p className="mt-2 max-w-2xl text-sm text-mute">
              Businesses register, pick a placement, upload their advert, choose campaign dates, pay, and track performance from the
              dashboard. No manual negotiation required.
            </p>
          </div>
          <Link to="/advertiser" className={btnClass + " text-sm"}>
            {user ? "My dashboard →" : "Advertiser sign in →"}
          </Link>
        </div>

        <HouseAdSlot placement="advertise" className="mt-6" />

        <section className="mt-8 grid gap-3 sm:grid-cols-2">
          {OPTIONS.map((x) => (
            <div key={x.t} className="rounded-xl border border-line bg-card p-4">
              <p className="text-sm font-semibold text-ink">{x.t}</p>
              <p className="mt-1 text-xs text-mute">{x.d}</p>
            </div>
          ))}
        </section>

        <section className="mt-8 rounded-2xl border border-line bg-card p-5">
          <h2 className="font-serif text-lg text-ink">More revenue products</h2>
          <p className="mt-1 text-sm text-mute">
            Boost visibility beyond display ads. Each product is labelled and time-boxed with clear expiry.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Link to="/newsletter/sponsor" className="rounded-xl border border-line px-3 py-3 hover:border-claret/50">
              <p className="text-sm font-semibold text-ink">Newsletter sponsor</p>
              <p className="text-xs text-mute">Logo + CTA in the email digest.</p>
            </Link>
            <Link to="/jobs/boost" className="rounded-xl border border-line px-3 py-3 hover:border-claret/50">
              <p className="text-sm font-semibold text-ink">Jobs boost</p>
              <p className="text-xs text-mute">Premium placement on CareerBridge.</p>
            </Link>
            <Link to="/classifieds" className="rounded-xl border border-line px-3 py-3 hover:border-claret/50">
              <p className="text-sm font-semibold text-ink">Classifieds bump</p>
              <p className="text-xs text-mute">Push a SokoHub listing to the top for 24h.</p>
            </Link>
            <Link to="/leads" className="rounded-xl border border-line px-3 py-3 hover:border-claret/50">
              <p className="text-sm font-semibold text-ink">Lead marketplace</p>
              <p className="text-xs text-mute">Consent-based enquiries for providers.</p>
            </Link>
          </div>
        </section>
      </div>
    </SiteFrame>
  );
}
