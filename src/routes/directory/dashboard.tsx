/**
 * BizConnect Business Studio dashboard.
 */
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { listDirectoryFn, submitDirectoryFn } from "@/lib/news/api-functions";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { BizConnectStudioShell, type BizTab } from "@/components/bizconnect-studio-shell";
import { btnClass, inputClass, areaClass } from "@/components/ui";
import { SiteFrame } from "@/components/site-frame";

export const Route = createFileRoute("/directory/dashboard")({
  head: () => ({
    meta: [
      { title: "BizConnect Studio · LedgerlinePress" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: BizConnectDashboardPage,
});

function BizConnectDashboardPage() {
  const { user, isPending } = useCurrentUserState();
  if (isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4f7fb] text-sm text-slate-500">
        Opening BizConnect Studio…
      </div>
    );
  }
  if (!user) {
    return (
      <SiteFrame>
        <div className="mx-auto max-w-md px-4 py-16 text-center">
          <h1 className="font-serif text-2xl text-ink">Sign in to BizConnect</h1>
          <p className="mt-2 text-sm text-mute">Manage your business listings and enquiries.</p>
          <a
            href="/login/business?redirect=/directory/dashboard"
            className={btnClass + " mt-6 inline-block bg-sky-700 text-white"}
          >
            Sign in
          </a>
          <p className="mt-4 text-xs text-mute">
            New?{" "}
            <a href="/register/business" className="font-semibold text-sky-800 underline">
              Create a BizConnect account
            </a>
          </p>
        </div>
      </SiteFrame>
    );
  }
  return <BizConnectStudio />;
}

function BizConnectStudio() {
  const { user } = useCurrentUserState();
  const [tab, setTab] = useState<BizTab>("overview");
  const [listings, setListings] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [summary, setSummary] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");

  async function load() {
    try {
      const r = await listDirectoryFn({ data: {} });
      setListings(Array.isArray(r?.listings) ? r.listings : []);
    } catch {
      setListings([]);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      const r = await submitDirectoryFn({
        data: { name, category, summary, phone, email, city },
      });
      setMsg(r?.message || "Submitted for review.");
      setName("");
      setCategory("");
      setSummary("");
      setPhone("");
      setEmail("");
      setCity("");
      setTab("listings");
      await load();
    } catch (err: any) {
      setMsg(String(err?.message || err));
    } finally {
      setBusy(false);
    }
  }

  function onTab(id: BizTab) {
    if (id === "guidelines") {
      window.location.href = "/directory";
      return;
    }
    setTab(id);
  }

  const verified = listings.some((b) => b.verified);

  return (
    <BizConnectStudioShell
      active={tab}
      onTab={onTab}
      welcomeName={user?.name || user?.email || "Business"}
      verified={verified}
      statusLabel={listings.length ? "Active member" : "Get started"}
    >
      {msg ? (
        <p className="mb-4 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2 text-sm text-sky-950">{msg}</p>
      ) : null}

      {tab === "overview" ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["Listings", listings.length],
              ["Verified", listings.filter((b) => b.verified).length],
              ["Featured", listings.filter((b) => b.featured).length],
              ["Pending", listings.filter((b) => !b.verified && !b.featured).length],
            ].map(([label, val]) => (
              <div key={String(label)} className="rounded-2xl border border-sky-100 bg-white p-4 shadow-sm">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
                <p className="mt-1 text-2xl font-bold text-ink">{val}</p>
              </div>
            ))}
          </div>
          <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-ink">Quick actions</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className={btnClass + " bg-sky-700 text-sm text-white"} onClick={() => setTab("add")}>
                Submit a business
              </button>
              <button type="button" className={btnClass + " text-sm"} onClick={() => setTab("listings")}>
                View listings
              </button>
              <Link to="/directory" className={btnClass + " text-sm no-underline"}>
                Public directory
              </Link>
            </div>
            <p className="mt-4 text-sm text-mute">
              New listings are reviewed by the desk before they appear publicly. Featured placement is controlled by
              administrators.
            </p>
          </div>
        </div>
      ) : null}

      {tab === "listings" || tab === "featured" ? (
        <div className="space-y-3">
          <h2 className="font-serif text-xl text-ink">
            {tab === "featured" ? "Featured listings" : "Directory listings"}
          </h2>
          {(tab === "featured" ? listings.filter((b) => b.featured) : listings).map((b) => (
            <article key={b.id} className="rounded-2xl border border-sky-100 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-semibold text-ink">{b.name}</h3>
                {b.verified ? (
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                    Verified
                  </span>
                ) : (
                  <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                    Under review
                  </span>
                )}
                {b.featured ? (
                  <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-800">
                    Featured
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-sm text-mute">
                {b.category} · {b.city}
              </p>
              <p className="mt-2 text-sm text-slate-700">{b.summary}</p>
            </article>
          ))}
          {!listings.length ? <p className="text-sm text-mute">No listings yet. Add your first business.</p> : null}
        </div>
      ) : null}

      {tab === "add" ? (
        <form onSubmit={submit} className="max-w-lg space-y-3 rounded-2xl border border-sky-100 bg-white p-5 shadow-sm">
          <h2 className="font-serif text-xl text-ink">Add a business</h2>
          <input className={inputClass + " w-full"} placeholder="Business name" value={name} onChange={(e) => setName(e.target.value)} required />
          <input className={inputClass + " w-full"} placeholder="Category (e.g. Clinic, Tutoring)" value={category} onChange={(e) => setCategory(e.target.value)} />
          <textarea className={areaClass + " w-full"} rows={3} placeholder="Short summary" value={summary} onChange={(e) => setSummary(e.target.value)} />
          <div className="grid gap-2 sm:grid-cols-3">
            <input className={inputClass} placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <input className={inputClass} placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input className={inputClass} placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} />
          </div>
          <button type="submit" disabled={busy} className={btnClass + " bg-sky-700 text-white"}>
            {busy ? "Submitting…" : "Submit for review"}
          </button>
        </form>
      ) : null}

      {tab === "leads" ? (
        <div className="rounded-2xl border border-sky-100 bg-white p-5 text-sm text-mute shadow-sm">
          Enquiries from the public contact form appear here when the desk enables lead routing for your listing.
        </div>
      ) : null}

      {tab === "profile" || tab === "payments" ? (
        <div className="rounded-2xl border border-sky-100 bg-white p-5 text-sm text-mute shadow-sm">
          {tab === "profile"
            ? "Your BizConnect identity is tied to this service account. Update display details when the desk enables profile editing."
            : "Featured placements and premium directory packages are configured by administrators. Payment methods use the platform checkout when you upgrade a listing."}
        </div>
      ) : null}
    </BizConnectStudioShell>
  );
}
