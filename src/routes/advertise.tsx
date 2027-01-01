import { useEffect, useMemo, useState } from "react";
import { routeParent } from "@/components/route-parent";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import {
  getHome,
  getFeatureTermsFn,
} from "@/lib/news/api-functions";
import {
  listAdPlacementsFn,
  quoteAdCampaignFn,
  createAdCampaignFn,
  adFreeTrialEligibilityFn,
} from "@/lib/news/self-serve-ads-function";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass, inputClass, areaClass } from "@/components/ui";
import { PaymentOptionsPanel } from "@/components/payment-verify-form";
import { HouseAdSlot } from "@/components/house-ad";
import { ImageUploadField } from "@/components/image-upload-field";

export const Route = createFileRoute("/advertise")({
  loader: async () => {
    const [home, placements, terms] = await Promise.all([
      getHome(),
      listAdPlacementsFn().catch(() => ({ placements: [] })),
      getFeatureTermsFn({ data: { key: "ads" } }).catch(() => ({ terms: null })),
    ]);
    return {
      chrome: home?.chrome,
      placements: placements?.placements || [],
      terms: terms?.terms ?? null,
    };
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

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}
function plusDaysISO(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

function AdvertisePage() {
  const { chrome, placements, terms } = Route.useLoaderData();
  const { user } = useCurrentUserState();

  const [placementId, setPlacementId] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [categorySlug, setCategorySlug] = useState("");
  const [startDate, setStartDate] = useState(todayISO());
  const [endDate, setEndDate] = useState(plusDaysISO(7));
  const [blink, setBlink] = useState(true);
  const [freeTrial, setFreeTrial] = useState(false);
  const [trialEligible, setTrialEligible] = useState(false);
  const [quote, setQuote] = useState<{ days: number; amountCents: number } | null>(null);
  const [note, setNote] = useState("");
  const [campaignId, setCampaignId] = useState("");
  const [amount, setAmount] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (placements?.length && !placementId) setPlacementId(placements[0].id);
  }, [placements, placementId]);

  useEffect(() => {
    if (!user) {
      setTrialEligible(false);
      return;
    }
    void adFreeTrialEligibilityFn()
      .then((r: any) => setTrialEligible(!!r?.eligible))
      .catch(() => setTrialEligible(false));
  }, [user?.id]);

  const selected = useMemo(
    () => placements?.find((p: any) => p.id === placementId),
    [placements, placementId],
  );

  useEffect(() => {
    if (!placementId || !startDate || !endDate) return;
    let cancelled = false;
    (async () => {
      try {
        const q = await quoteAdCampaignFn({
          data: { placementId, startDate, endDate },
        });
        if (!cancelled) setQuote({ days: q.days, amountCents: q.amountCents });
      } catch {
        if (!cancelled) setQuote(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [placementId, startDate, endDate]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      setNote("Register or sign in first to create a campaign.");
      return;
    }
    setBusy(true);
    setNote("");
    try {
      const res = await createAdCampaignFn({
        data: {
          placementId,
          businessName,
          title,
          body,
          imageUrl,
          linkUrl,
          categorySlug: selected?.placement_type === "category" ? categorySlug : "",
          startDate,
          endDate: freeTrial ? plusDaysISO(2) : endDate,
          blink,
          freeTrial: !!freeTrial && trialEligible,
        },
      });
      setNote(res.message);
      setCampaignId(res.campaignId);
      setAmount(res.amountCents);
    } catch (err: any) {
      setNote(err?.message || "Could not create campaign.");
    } finally {
      setBusy(false);
    }
  }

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
          <h1 className="mt-3 max-w-2xl font-serif text-4xl font-semibold leading-tight sm:text-5xl">
            Reach LedgerlinePress audiences
          </h1>
          <a href="/advertiser" className="mt-4 inline-block rounded-full bg-white px-5 py-2 text-sm font-semibold text-slate-900 no-underline">
            Register and submit a campaign
          </a>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-200">
            Self-serve placements across homepage, categories, sponsored articles and more. Pick dates, pay securely,
            and track performance — terms and prices are managed by administrators.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#placements" className="rounded-full bg-amber-500 px-4 py-2 text-sm font-semibold text-ink no-underline">
              View placements
            </a>
            <a href="#book" className="rounded-full border border-white/30 px-4 py-2 text-sm font-semibold text-white no-underline">
              Book a campaign
            </a>
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-4xl px-3 py-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-claret">Self-serve ads</p>
            <h1 className="mt-1 font-serif text-3xl text-ink">Advertise on Ledgerline</h1>
            <p className="mt-2 max-w-2xl text-sm text-mute">
              Businesses register, pick a placement, upload their advert, choose campaign dates, pay,
              and track performance from the dashboard — no manual negotiation required.
            </p>
          </div>
          <Link to="/advertise/dashboard" className={btnClass + " text-sm"}>
            My campaigns →
          </Link>
        </div>

        <HouseAdSlot placement="advertise" className="mt-6" />

        <section className="mt-8 grid gap-3 sm:grid-cols-2">
          {[
            {
              t: "Sponsored article fees",
              d: "Native stories under Sponsored with your branding and shareable URL.",
            },
            {
              t: "Homepage & category ads",
              d: "Premium homepage banner or targeted category-page placements.",
            },
            {
              t: "Newsletter sponsorships",
              d: "Logo + CTA in the Ledgerline email newsletter.",
            },
            {
              t: "Featured business",
              d: "Directory spotlight and homepage business announcement strip.",
            },
          ].map((x) => (
            <div key={x.t} className="rounded-xl border border-line bg-card p-4">
              <p className="font-semibold text-sm text-ink">{x.t}</p>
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

        {terms?.summary ? (
          <p className="mt-6 rounded-lg border border-line bg-slate-50 px-4 py-3 text-sm text-slate-700">
            {terms?.summary}
          </p>
        ) : null}

        <h2 className="mt-10 font-serif text-xl text-ink">1. Choose a placement</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {(placements || []).map((p: any) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPlacementId(p.id)}
              className={`rounded-xl border p-4 text-left transition ${
                placementId === p.id
                  ? "border-claret bg-claret/5 ring-1 ring-claret/30"
                  : "border-line bg-card hover:border-slate-300"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-lg">{p.icon || "📢"}</span>
                <p className="font-semibold text-sm">{p.name}</p>
                {p.premium ? (
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-900">
                    Premium
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-xs text-mute">{p.description}</p>
              <p className="mt-2 text-sm font-serif text-claret">
                From KSh {((p.base_price_cents || 0) / 100).toLocaleString()}
                {p.price_per_day_cents
                  ? ` + ${((p.price_per_day_cents || 0) / 100).toLocaleString()}/day`
                  : ""}
              </p>
              {Array.isArray(p.features) && p.features.length ? (
                <ul className="mt-2 space-y-0.5 text-[11px] text-mute">
                  {p.features.slice(0, 3).map((f: string) => (
                    <li key={f}>• {f}</li>
                  ))}
                </ul>
              ) : null}
            </button>
          ))}
        </div>

        {!user ? (
          <p className="mt-8 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm">
            <Link to="/register/advertiser" className="font-medium text-teal-800 underline">
              Register as an advertiser
            </Link>{" "}
            or <Link to="/login/advertiser" className="font-medium text-teal-800 underline">sign in</Link>{" "}
            to upload an advert and book dates.
          </p>
        ) : (
          <form onSubmit={submit} className="mt-8 space-y-4 rounded-xl border border-line bg-card p-5">
            <h2 className="font-serif text-xl text-ink">2. Upload your advert</h2>
            <div>
              <label className="text-sm font-medium">Business / campaign name</label>
              <input
                className={inputClass + " mt-1 w-full"}
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Acme Ltd"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Headline</label>
              <input
                className={inputClass + " mt-1 w-full"}
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Short, clear offer"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Body (optional)</label>
              <textarea
                className={areaClass + " mt-1 w-full"}
                rows={2}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="One or two lines under the headline"
              />
            </div>
            <ImageUploadField label="Advert image" value={imageUrl} onChange={setImageUrl} />
            <div>
              <label className="text-sm font-medium">Destination URL</label>
              <input
                className={inputClass + " mt-1 w-full"}
                required
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://yoursite.com or /directory/acme"
              />
            </div>
            {selected?.placement_type === "category" ? (
              <div>
                <label className="text-sm font-medium">Category slug</label>
                <input
                  className={inputClass + " mt-1 w-full"}
                  value={categorySlug}
                  onChange={(e) => setCategorySlug(e.target.value)}
                  placeholder="business, tech, lifestyle…"
                />
              </div>
            ) : null}
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={blink}
                onChange={(e) => setBlink(e.target.checked)}
              />
              Eye-catching blink on image / title
            </label>

            <h2 className="pt-2 font-serif text-xl text-ink">3. Campaign dates</h2>
            {user && trialEligible ? (
              <label className="mt-2 flex items-start gap-2 rounded-lg border border-claret/30 bg-claret/5 px-3 py-2 text-sm">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={freeTrial}
                  onChange={(e) => {
                    const on = e.target.checked;
                    setFreeTrial(on);
                    if (on) {
                      setStartDate(todayISO());
                      setEndDate(plusDaysISO(2));
                    }
                  }}
                />
                <span>
                  <span className="font-semibold text-ink">Start with a free 3-day trial</span>
                  <span className="block text-xs text-mute">
                    One trial per account. Creative is reviewed before it goes live. Expires automatically after the trial window.
                  </span>
                </span>
              </label>
            ) : user ? (
              <p className="mt-2 text-xs text-mute">Free trial already used on this account (or unavailable).</p>
            ) : null}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium">Start</label>
                <input
                  type="date"
                  className={inputClass + " mt-1 w-full"}
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div>
                <label className="text-sm font-medium">End</label>
                <input
                  type="date"
                  className={inputClass + " mt-1 w-full"}
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>

            {quote ? (
              <p className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-800">
                <strong>{quote.days}</strong> day{quote.days === 1 ? "" : "s"} ·{" "}
                <strong className="text-claret">
                  KSh {(quote.amountCents / 100).toLocaleString()}
                </strong>
                {selected ? ` · ${selected.name}` : ""}
              </p>
            ) : null}

            <button type="submit" className={btnClass} disabled={busy}>
              {busy
                ? "Submitting…"
                : quote && quote.amountCents > 0
                  ? "Submit & continue to payment"
                  : "Submit for review"}
            </button>
            {note ? <p className="text-sm text-green-800">{note}</p> : null}

            {amount > 0 && campaignId ? (
              <div className="pt-2">
                <h2 className="font-serif text-xl text-ink">4. Pay</h2>
                <p className="mt-1 text-sm text-mute">
                  Complete payment to schedule the campaign for your selected dates.
                </p>
                <div className="mt-3">
                  <PaymentOptionsPanel
                    featureKey="ads"
                    amountCents={amount}
                    refId={campaignId}
                    description={`Ledgerline ad · ${businessName || title}`}
                  />
                </div>
              </div>
            ) : null}
          </form>
        )}

        <div className="mt-10">
        </div>
      </div>
    </SiteFrame>
  );
}
