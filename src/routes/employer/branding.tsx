import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import {
  listBrandingPacksFn,
  myEmployerBrandingFn,
  purchaseBrandingPackFn,
  updateCompanyBrandingFn,
} from "@/lib/news/api-functions";

export const Route = createFileRoute("/employer/branding")({
  component: EmployerBrandingPage,
});

function money(cents: number, currency = "KES") {
  return `${(cents / 100).toLocaleString()} ${currency}`;
}

function EmployerBrandingPage() {
  const { user, isPending } = useCurrentUserState();
  const [packs, setPacks] = useState<any[]>([]);
  const [enabled, setEnabled] = useState(true);
  const [companies, setCompanies] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [companyId, setCompanyId] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [bannerUrl, setBannerUrl] = useState("");
  const [brandColor, setBrandColor] = useState("#7a1f2b");
  const [tagline, setTagline] = useState("");
  const [aboutShort, setAboutShort] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState("");

  async function refresh() {
    try {
      const [p, mine] = await Promise.all([listBrandingPacksFn(), myEmployerBrandingFn()]);
      setEnabled(p.enabled);
      setPacks(p.packs || []);
      setCompanies(mine.companies || []);
      setOrders(mine.orders || []);
      if (!companyId && mine.companies?.[0]) {
        const c = mine.companies[0];
        setCompanyId(c.id);
        setLogoUrl(c.logoUrl || "");
        setBannerUrl(c.bannerUrl || "");
        setBrandColor(c.brandColor || "#7a1f2b");
        setTagline(c.tagline || "");
        setAboutShort(c.aboutShort || "");
        setWebsiteUrl(c.websiteUrl || "");
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Sign in as an employer");
    }
  }

  useEffect(() => {
    if (!user) return;
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  if (isPending) {
    return (
      <main className="mx-auto max-w-lg px-4 py-16 text-center text-mute">Checking session…</main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="font-display text-xl font-semibold">Employer branding</h1>
        <p className="mt-2 text-sm text-mute">Sign in to manage company branding packs and logo.</p>
        <Link to="/login" search={{ redirect: "/employer/branding" } as any} className="mt-4 inline-block text-claret underline">
          Sign in
        </Link>
      </main>
    );
  }

  if (err && !companies.length && !packs.length) {
    return (
      <main className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-red-700">{err}</p>
        <Link to="/employer/dashboard" className="mt-4 inline-block text-claret underline">
          Open employer dashboard
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Link to="/employer/dashboard" className="text-sm text-claret">
        ← Employer dashboard
      </Link>
      <h1 className="mt-2 font-display text-2xl font-semibold">Featured employer branding</h1>
      <p className="mt-1 text-sm text-mute">
        Stand out on the jobs board with logo, badge, banner, and priority placement. Choose a pack
        below — payments use your wallet balance.
      </p>

      {!enabled ? (
        <p className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm">
          Branding packs are temporarily disabled by LedgerlinePress.
        </p>
      ) : null}

      <section className="mt-8">
        <h2 className="font-semibold">Your company branding</h2>
        {companies.length === 0 ? (
          <p className="mt-2 text-sm text-mute">
            No company yet. Create one when posting a job, then return here.
          </p>
        ) : (
          <form
            className="mt-3 space-y-2 rounded-xl border border-line bg-card p-4"
            onSubmit={(e) => {
              e.preventDefault();
              void updateCompanyBrandingFn({
                data: {
                  companyId,
                  logoUrl,
                  bannerUrl,
                  brandColor,
                  tagline,
                  aboutShort,
                  websiteUrl,
                },
              })
                .then(() => {
                  setMsg("Branding saved.");
                  void refresh();
                })
                .catch((ex) => setErr(ex instanceof Error ? ex.message : "Save failed"));
            }}
          >
            <select
              className="w-full rounded border border-line px-3 py-2 text-sm"
              value={companyId}
              onChange={(e) => {
                setCompanyId(e.target.value);
                const c = companies.find((x) => x.id === e.target.value);
                if (c) {
                  setLogoUrl(c.logoUrl || "");
                  setBannerUrl(c.bannerUrl || "");
                  setBrandColor(c.brandColor || "#7a1f2b");
                  setTagline(c.tagline || "");
                  setAboutShort(c.aboutShort || "");
                  setWebsiteUrl(c.websiteUrl || "");
                }
              }}
            >
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                  {c.isFeatured ? " · Featured" : ""}
                </option>
              ))}
            </select>
            <input
              className="w-full rounded border border-line px-3 py-2 text-sm"
              placeholder="Logo image URL"
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
            />
            <input
              className="w-full rounded border border-line px-3 py-2 text-sm"
              placeholder="Banner image URL"
              value={bannerUrl}
              onChange={(e) => setBannerUrl(e.target.value)}
            />
            <div className="flex gap-2">
              <input
                className="w-28 rounded border border-line px-3 py-2 text-sm"
                placeholder="#color"
                value={brandColor}
                onChange={(e) => setBrandColor(e.target.value)}
              />
              <input
                className="flex-1 rounded border border-line px-3 py-2 text-sm"
                placeholder="Tagline"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
              />
            </div>
            <textarea
              className="w-full rounded border border-line px-3 py-2 text-sm"
              rows={2}
              placeholder="Short about (shown on spotlight)"
              value={aboutShort}
              onChange={(e) => setAboutShort(e.target.value)}
            />
            <input
              className="w-full rounded border border-line px-3 py-2 text-sm"
              placeholder="Website URL"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
            />
            <button type="submit" className="rounded bg-ink px-4 py-2 text-sm font-semibold text-paper">
              Save branding
            </button>
            {companies.find((c) => c.id === companyId)?.isFeatured ? (
              <p className="text-sm text-emerald-800">
                Featured until{" "}
                {String(companies.find((c) => c.id === companyId)?.featuredUntil || "").slice(0, 10)}
              </p>
            ) : null}
          </form>
        )}
      </section>

      <section className="mt-10">
        <h2 className="font-semibold">Branding packs</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {packs.map((p) => (
            <article key={p.id} className="flex flex-col rounded-xl border border-line bg-card p-4">
              <h3 className="font-display text-lg font-semibold">{p.name}</h3>
              <p className="mt-1 flex-1 text-sm text-mute">{p.description}</p>
              <ul className="mt-3 space-y-1 text-xs text-ink/80">
                {p.featuredBadge ? <li>✓ Featured badge</li> : null}
                {p.logoOnListings ? <li>✓ Logo on job cards</li> : null}
                {p.jobsBoardBanner ? <li>✓ Jobs board banner</li> : null}
                {p.homepageSpotlight ? <li>✓ Homepage spotlight</li> : null}
                {p.customColor ? <li>✓ Brand color</li> : null}
                {p.analytics ? <li>✓ Basic analytics</li> : null}
                <li>✓ Up to {p.maxFeaturedJobs} boosted jobs</li>
                <li>✓ {p.durationDays} days</li>
              </ul>
              <p className="mt-3 text-lg font-semibold">{money(p.priceCents, p.currency)}</p>
              <button
                type="button"
                disabled={!enabled || !!busy || !companyId}
                className="mt-2 rounded-lg bg-claret py-2 text-sm font-semibold text-white disabled:opacity-50"
                onClick={() => {
                  setBusy(p.id);
                  setErr("");
                  void purchaseBrandingPackFn({
                    data: { packId: p.id, companyId, payMethod: "wallet" },
                  })
                    .then((r) => {
                      setMsg(r.message);
                      void refresh();
                    })
                    .catch((ex) => setErr(ex instanceof Error ? ex.message : "Purchase failed"))
                    .finally(() => setBusy(""));
                }}
              >
                {busy === p.id ? "Processing…" : "Buy with wallet"}
              </button>
            </article>
          ))}
        </div>
      </section>

      {orders.length ? (
        <section className="mt-10">
          <h2 className="font-semibold">Orders</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {orders.map((o) => (
              <li key={o.id} className="flex justify-between border-b border-line py-2">
                <span>
                  {o.packName} · {o.status}
                </span>
                <span className="text-mute">
                  {money(o.amountCents)}
                  {o.endsAt ? ` · until ${String(o.endsAt).slice(0, 10)}` : ""}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {msg ? <p className="mt-4 text-sm text-emerald-800">{msg}</p> : null}
      {err ? <p className="mt-2 text-sm text-red-700">{err}</p> : null}
    </main>
  );
}
