import { pageHead } from "@/lib/news/seo-page";
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { listTendersFn, tenderSettingsFn } from "@/lib/news/api-functions";

export const Route = createFileRoute("/tenders/")({
  head: ({ matches }) => pageHead("/tenders", "Tenders", "Find tender notices and procurement opportunities listed on LedgerlinePress.", matches),
  component: TendersPage,
});

function TendersPage() {
  const [settings, setSettings] = useState<any>(null);
  const [tenders, setTenders] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [orgType, setOrgType] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const [s, list] = await Promise.all([
        tenderSettingsFn(),
        listTendersFn({
          data: {
            q: q || undefined,
            category: category || undefined,
            orgType: orgType || undefined,
          },
        }),
      ]);
      setSettings(s);
      setTenders(list.tenders || []);
      setCategories(list.categories || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, orgType]);

  if (settings && !settings.enabled) {
    return (
      <main className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="font-display text-2xl">Tenders</h1>
        <p className="mt-2 text-mute">This board is currently unavailable.</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold">
            {settings?.pageTitle || "Tenders & RFPs"}
          </h1>
          <p className="mt-1 text-sm text-mute">
            {settings?.pageSubtitle || "Government and corporate tenders."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/tenders/subscribe"
            className="rounded-full bg-claret px-4 py-2 text-sm font-semibold text-white"
          >
            Bidder subscription
          </Link>
          <Link
            to="/tenders/new"
            className="rounded-full border border-line px-4 py-2 text-sm font-semibold"
          >
            Post a tender
          </Link>
        </div>
      </div>

      <form
        className="mt-6 flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void load();
        }}
      >
        <input
          className="min-w-[180px] flex-1 rounded-lg border border-line px-3 py-2 text-sm"
          placeholder="Search title, org, reference…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select
          className="rounded-lg border border-line px-3 py-2 text-sm"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          className="rounded-lg border border-line px-3 py-2 text-sm"
          value={orgType}
          onChange={(e) => setOrgType(e.target.value)}
        >
          <option value="">All issuers</option>
          <option value="government">Government</option>
          <option value="corporate">Corporate</option>
          <option value="ngo">NGO</option>
          <option value="other">Other</option>
        </select>
        <button type="submit" className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-paper">
          Search
        </button>
      </form>

      {loading ? <p className="mt-8 text-mute">Loading…</p> : null}

      <ul className="mt-8 space-y-4">
        {tenders.map((t) => (
          <li key={t.id} className="rounded-xl border border-line bg-card p-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-mute">
              {t.isFeatured ? (
                <span className="rounded-full bg-claret/10 px-2 py-0.5 font-semibold text-claret">
                  Featured
                </span>
              ) : null}
              <span className="capitalize">{t.organizationType}</span>
              {t.categoryName ? <span>· {t.categoryName}</span> : null}
              {t.referenceCode ? <span>· Ref {t.referenceCode}</span> : null}
            </div>
            <h2 className="mt-1 font-display text-lg font-semibold">
              <Link to="/tenders/$slug" params={{ slug: t.slug }} className="hover:text-claret">
                {t.title}
              </Link>
            </h2>
            <p className="mt-1 text-sm font-medium">{t.organization}</p>
            <p className="mt-1 line-clamp-2 text-sm text-mute">{t.summary}</p>
            <div className="mt-3 flex flex-wrap gap-3 text-xs text-mute">
              {t.closingAt ? <span>Closes {String(t.closingAt).slice(0, 10)}</span> : null}
              {t.locationName ? <span>· {t.locationName}</span> : null}
              {t.budgetText ? <span>· Budget {t.budgetText}</span> : null}
              <span>· {t.bidsCount} bids</span>
            </div>
          </li>
        ))}
        {!loading && !tenders.length ? (
          <p className="py-12 text-center text-mute">No open tenders match your filters.</p>
        ) : null}
      </ul>
    </main>
  );
}
