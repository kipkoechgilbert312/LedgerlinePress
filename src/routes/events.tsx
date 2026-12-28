import { withRule } from "@/lib/news/seo-page";
import { EventShowcase } from "@/components/event-showcase";
/**
 * Public Events discovery — Upcoming Events style (filters + grid).
 * Organizer tools live under Me → EventsHub.
 */
import { T, useCopy } from "@/lib/site-copy";
import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link, Outlet, useChildMatches } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { listPublicEventsFn } from "@/lib/news/api-functions";
import { EventDiscoveryCard } from "@/components/event-card";
import { PageAd } from "@/components/page-ad";
import { inputClass } from "@/components/ui";

export const Route = createFileRoute("/events")({
  head: ({ matches }) => withRule("/events", matches, {
    meta: [
      { title: "Upcoming Events · LedgerlinePress" },
      {
        name: "description",
        content:
          "Discover concerts, workshops, networking and community events on LedgerlinePress. Filter by category, date and price.",
      },
      { name: "robots", content: "index,follow,max-image-preview:large" },
    ],
    links: [{ rel: "canonical", href: "/events" }],
  }),
  loader: async () => ({ events: await listPublicEventsFn({ data: { limit: 60 } }).catch(() => []) }),
  component: EventsLayout,
});

/**
 * `/events` is the parent of `/events/dashboard` (events.dashboard.tsx). Without an
 * <Outlet /> the parent page swallowed the child, so signing in to EventsHub landed on
 * this public listing instead of the organizer studio. Render the child when one matches.
 */
function EventsLayout() {
  const childMatches = useChildMatches();
  if (childMatches.length > 0) return <Outlet />;
  return <PublicEventsPage />;
}


function PublicEventsPage() {
  const initial = (Route.useLoaderData() as any)?.events;
  const copy = useCopy();
  // admin's list, plus any new category already used by a published event
  const CATEGORIES = [...new Set([...copy.events_categories.split("\n"), ...((Route.useLoaderData() as any)?.events || []).map((e: any) => e.category)].map((c) => String(c || "").trim()).filter(Boolean))];
  const [items, setItems] = useState<any[]>(Array.isArray(initial) ? initial : []);
  const [selectedCats, setSelectedCats] = useState<string[]>([]);
  const [q, setQ] = useState("");
  const [dateFilter, setDateFilter] = useState<"any" | "today" | "weekend" | "custom">("any");
  const [priceMode, setPriceMode] = useState<"all" | "free" | "paid">("all");
  const [sort, setSort] = useState<"relevance" | "date" | "price">("relevance");
  const [loading, setLoading] = useState(false);

  // Load + light polling so new/published events appear without full page refresh
  useEffect(() => {
    let cancelled = false;
    async function load(silent = false) {
      if (!silent) setLoading(true);
      try {
        const list = await listPublicEventsFn({ data: { limit: 60 } });
        if (!cancelled) setItems(Array.isArray(list) ? list : []);
      } catch {
        if (!cancelled) setItems([]);
      } finally {
        if (!cancelled && !silent) setLoading(false);
      }
    }
    void load(true);
    const id = window.setInterval(() => void load(true), 25000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, []);

  const filtered = useMemo(() => {
    let list = [...items];
    const ql = q.toLowerCase().trim();
    if (ql) {
      list = list.filter(
        (e) =>
          e.title?.toLowerCase().includes(ql) ||
          e.description?.toLowerCase().includes(ql) ||
          e.city?.toLowerCase().includes(ql) ||
          e.locationName?.toLowerCase().includes(ql),
      );
    }
    if (selectedCats.length) {
      list = list.filter((e) => selectedCats.some((c) => (e.category || "").toLowerCase() === c.toLowerCase()));
    }
    if (priceMode === "free") list = list.filter((e) => e.isFree || !e.priceCents);
    if (priceMode === "paid") list = list.filter((e) => !e.isFree && e.priceCents > 0);

    const now = Date.now();
    if (dateFilter === "today") {
      list = list.filter((e) => {
        const t = Date.parse(e.startsAt || "");
        if (!t) return false;
        const d = new Date(t);
        const n = new Date();
        return d.toDateString() === n.toDateString();
      });
    } else if (dateFilter === "weekend") {
      list = list.filter((e) => {
        const t = Date.parse(e.startsAt || "");
        if (!t || t < now) return false;
        return t <= now + 7 * 864e5;
      });
    }

    if (sort === "date") {
      list.sort((a, b) => Date.parse(a.startsAt || "") - Date.parse(b.startsAt || ""));
    } else if (sort === "price") {
      list.sort((a, b) => (a.priceCents || 0) - (b.priceCents || 0));
    } else {
      list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || Date.parse(a.startsAt || "") - Date.parse(b.startsAt || ""));
    }
    return list;
  }, [items, q, selectedCats, priceMode, dateFilter, sort]);

  function toggleCat(c: string) {
    setSelectedCats((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "LedgerlinePress Upcoming Events",
    numberOfItems: filtered.length,
    itemListElement: filtered.slice(0, 20).map((e, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `/event/${e.slug}`,
      name: e.title,
    })),
  };

  return (
    <SiteFrame>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="border-b border-slate-100 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
          <p className="text-xs text-slate-400"><T k="events_home" />{" "}<span className="text-indigo-600"><T k="events_upcoming_events" /></span>
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"><T k="events_upcoming_events" /></h1>
          <p className="mt-2 max-w-xl text-sm text-slate-500"><T k="events_discover_local_experiences_concerts_work" />{" "}</p>
          {/* Horizontal category chips — placed below title so event grid sits higher */}
          <div className="mt-4 flex flex-wrap gap-2">
            {CATEGORIES.map((c) => {
              const active = selectedCats.includes(c);
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggleCat(c)}
                  className={
                    "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition " +
                    (active
                      ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                      : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50")
                  }
                >
                  {c}
                </button>
              );
            })}
            {selectedCats.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedCats([])}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100"
              ><T k="events_clear" />{" "}</button>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <PageAd pageKey="events" className="mb-6" />

        <div className="flex flex-col gap-6 lg:flex-row">
          {/* Filters sidebar */}
          <aside className="w-full shrink-0 lg:w-64">
            <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900"><T k="events_filters" /></h2>
                <button
                  type="button"
                  className="text-xs font-semibold text-indigo-600"
                  onClick={() => {
                    setSelectedCats([]);
                    setDateFilter("any");
                    setPriceMode("all");
                    setQ("");
                  }}
                ><T k="events_clear_all" />{" "}</button>
              </div>

              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400"><T k="events_categories_label" /></p>
              <ul className="mt-2 space-y-1.5">
                {CATEGORIES.map((c) => (
                  <li key={c}>
                    <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                      <input
                        type="checkbox"
                        className="rounded border-slate-300 text-indigo-600"
                        checked={selectedCats.includes(c)}
                        onChange={() => toggleCat(c)}
                      />
                      {c}
                    </label>
                  </li>
                ))}
              </ul>

              <p className="mt-5 text-[11px] font-bold uppercase tracking-wide text-slate-400"><T k="events_date" /></p>
              <ul className="mt-2 space-y-1.5">
                {(
                  [
                    ["any", "Any Date"],
                    ["today", "Today"],
                    ["weekend", "This Week"],
                  ] as const
                ).map(([id, label]) => (
                  <li key={id}>
                    <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                      <input
                        type="radio"
                        name="dateFilter"
                        className="border-slate-300 text-indigo-600"
                        checked={dateFilter === id}
                        onChange={() => setDateFilter(id)}
                      />
                      {label}
                    </label>
                  </li>
                ))}
              </ul>

              <p className="mt-5 text-[11px] font-bold uppercase tracking-wide text-slate-400"><T k="events_price" /></p>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setPriceMode(priceMode === "free" ? "all" : "free")}
                  className={
                    "rounded-lg border px-3 py-1.5 text-xs font-semibold " +
                    (priceMode === "free"
                      ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                      : "border-slate-200 text-slate-600")
                  }
                ><T k="events_free" />{" "}</button>
                <button
                  type="button"
                  onClick={() => setPriceMode(priceMode === "paid" ? "all" : "paid")}
                  className={
                    "rounded-lg border px-3 py-1.5 text-xs font-semibold " +
                    (priceMode === "paid"
                      ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                      : "border-slate-200 text-slate-600")
                  }
                ><T k="events_paid" />{" "}</button>
              </div>
            </div>
          </aside>

          {/* Main grid */}
          <div className="min-w-0 flex-1">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <div className="relative min-w-[200px] flex-1">
                <input
                  className={inputClass + " w-full rounded-xl border-slate-200 pl-9"}
                  placeholder="Search events by name or venue…"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                />
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">⌕</span>
              </div>
              <select
                className={inputClass + " rounded-xl border-slate-200"}
                value={sort}
                onChange={(e) => setSort(e.target.value as any)}
              >
                <option value="relevance">Sort: Relevance</option>
                <option value="date">Sort: Date</option>
                <option value="price">Sort: Price</option>
              </select>
            </div>

            {!q && !selectedCats.length && priceMode === "all" && dateFilter === "any" ? <EventShowcase events={items} /> : null}

            <p className="mb-3 text-sm text-slate-500"><T k="events_showing" />{" "}<strong className="text-slate-800">{filtered.length}</strong>
              {loading ? " · updating…" : null}
            </p>

            {filtered.length ? (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {filtered.map((e) => (
                  <EventDiscoveryCard key={e.id} event={e} />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-16 text-center">
                <p className="font-semibold text-slate-800"><T k="events_no_events_match_these_filters" /></p>
                <p className="mt-1 text-sm text-slate-500"><T k="events_organizers_publish_through" />{" "}
                  <Link to="/eventshub" className="font-semibold text-indigo-700"><T k="events_eventshub" />{" "}</Link>
                  .
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </SiteFrame>
  );
}
