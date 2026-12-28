import { pageHead } from "@/lib/news/seo-page";
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { listPressPackagesFn, listPressReleasesFn } from "@/lib/news/api-functions";

export const Route = createFileRoute("/press/")({
  head: ({ matches }) => pageHead("/press", "Press", "Press releases and announcements published on LedgerlinePress.", matches),
  component: PressWirePage,
});

function PressWirePage() {
  const [packages, setPackages] = useState<any[]>([]);
  const [releases, setReleases] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [enabled, setEnabled] = useState(true);

  async function load(search = q) {
    const [p, list] = await Promise.all([
      listPressPackagesFn(),
      listPressReleasesFn({ data: { q: search || undefined } }),
    ]);
    setEnabled(p.enabled);
    setPackages(p.packages || []);
    setReleases(list.releases || []);
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!enabled) {
    return (
      <main className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="font-display text-2xl">Press wire</h1>
        <p className="mt-2 text-mute">Currently unavailable.</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold">Press release wire</h1>
          <p className="mt-1 text-sm text-mute">
            Companies distribute official releases across Ledgerline. Packages start from paid
            placement.
          </p>
        </div>
        <Link
          to="/press/submit"
          className="rounded-full bg-claret px-4 py-2 text-sm font-semibold text-white"
        >
          Submit a release
        </Link>
      </div>

      <section className="mt-8">
        <h2 className="font-semibold">Packages</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {packages.map((p) => (
            <div key={p.id} className="rounded-xl border border-line bg-card p-4 text-sm">
              <p className="font-semibold">{p.name}</p>
              <p className="mt-1 text-mute">{p.description}</p>
              <p className="mt-2 text-lg font-semibold">
                {(p.priceCents / 100).toLocaleString()} {p.currency}
              </p>
              <ul className="mt-2 space-y-0.5 text-xs text-mute">
                <li>{p.daysFeatured} days on wire</li>
                {p.includeHomepage ? <li>Homepage strip</li> : null}
                {p.includeNewsletter ? <li>Newsletter window</li> : null}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <form
        className="mt-10 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void load();
        }}
      >
        <input
          className="flex-1 rounded-lg border border-line px-3 py-2 text-sm"
          placeholder="Search releases…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <button type="submit" className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-paper">
          Search
        </button>
      </form>

      <ul className="mt-6 space-y-3">
        {releases.map((r) => (
          <li key={r.id} className="rounded-xl border border-line bg-card p-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-mute">
              {r.featured ? (
                <span className="rounded-full bg-claret/10 px-2 py-0.5 font-semibold text-claret">
                  Featured
                </span>
              ) : null}
              <span>{r.companyName}</span>
              {r.publishedAt ? <span>· {String(r.publishedAt).slice(0, 10)}</span> : null}
            </div>
            <h2 className="mt-1 font-display text-lg font-semibold">
              <Link to="/press/$slug" params={{ slug: r.slug }} className="hover:text-claret">
                {r.title}
              </Link>
            </h2>
            <p className="mt-1 line-clamp-2 text-sm text-mute">{r.summary}</p>
          </li>
        ))}
        {!releases.length ? (
          <p className="py-8 text-center text-mute">No published releases yet.</p>
        ) : null}
      </ul>
    </main>
  );
}
