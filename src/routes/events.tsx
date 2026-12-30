import { withRule } from "@/lib/news/seo-page";
import { EventShowcase } from "@/components/event-showcase";
/**
 * Public Events discovery. Organizer tools live under Me → EventsHub.
 * Layout: a search band, a featured event, date and location chips, category tiles,
 * the admin-managed showcase sections, then the full filterable directory.
 */
import { T, useCopy } from "@/lib/site-copy";
import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link, Outlet, useChildMatches } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { listPublicEventsFn } from "@/lib/news/api-functions";
import { EventDiscoveryCard, EventFeatureTile } from "@/components/event-card";
import { PageAd } from "@/components/page-ad";

export const Route = createFileRoute("/events")({
  head: ({ matches }) => withRule("/events", matches, {
    meta: [
      { title: "Upcoming Events · LedgerlinePress" },
      {
        name: "description",
        content:
          "Discover concerts, workshops, networking and community events on LedgerlinePress. Filter by category, date, location and price.",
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

type DateMode = "any" | "today" | "tomorrow" | "weekend" | "week" | "month";
const DATE_OPTIONS: [DateMode, string][] = [
  ["any", "Any date"],
  ["today", "Today"],
  ["tomorrow", "Tomorrow"],
  ["weekend", "This weekend"],
  ["week", "Next 7 days"],
  ["month", "This month"],
];
const ONLINE = "__online__";

const CATEGORY_ICONS: [RegExp, string][] = [
  [/music|concert|jazz|festival/i, "🎵"],
  [/tech|digital|innovation|startup/i, "💻"],
  [/business|network|career|finance/i, "💼"],
  [/food|drink|cuisine/i, "🍽️"],
  [/health|wellness|fitness/i, "🩺"],
  [/art|design|film|theatre|theater/i, "🎨"],
  [/sport/i, "⚽"],
  [/community|charity|volunteer|faith|religio/i, "🤝"],
  [/education|workshop|training|learn/i, "📚"],
];
function categoryIcon(c: string) {
  return CATEGORY_ICONS.find(([re]) => re.test(c))?.[1] ?? "🎟️";
}

function dayStart(t: Date) {
  return new Date(t.getFullYear(), t.getMonth(), t.getDate()).getTime();
}

/** Calendar-day test in Nairobi-agnostic local time, for the date chips. */
function matchesDate(e: any, mode: DateMode, now: Date): boolean {
  if (mode === "any") return true;
  const t = Date.parse(e.startsAt || "");
  if (!t) return false;
  const d = new Date(t);
  const diffDays = Math.round((dayStart(d) - dayStart(now)) / 864e5);
  if (mode === "today") return diffDays === 0;
  if (mode === "tomorrow") return diffDays === 1;
  if (mode === "weekend") return diffDays >= 0 && diffDays <= 7 && (d.getDay() === 0 || d.getDay() === 6);
  if (mode === "week") return diffDays >= 0 && diffDays <= 7;
  if (mode === "month") return diffDays >= 0 && diffDays <= 31;
  return true;
}

/** The soonest upcoming event, featured events first. */
function pickFeatured(items: any[]) {
  const now = Date.now();
  const upcoming = items.filter((e) => Date.parse(e.startsAt || "") >= now);
  if (!upcoming.length) return null;
  return [...upcoming].sort(
    (a, b) => Number(!!b.isFeatured) - Number(!!a.isFeatured) || Date.parse(a.startsAt) - Date.parse(b.startsAt),
  )[0];
}

const chip = (on: boolean) =>
  "shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition " +
  (on
    ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
    : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50");

function PublicEventsPage() {
  const initial = (Route.useLoaderData() as any)?.events;
  const copy = useCopy();
  // admin's list, plus any new category already used by a published event
  const CATEGORIES = [...new Set([...copy.events_categories.split("\n"), ...((Route.useLoaderData() as any)?.events || []).map((e: any) => e.category)].map((c) => String(c || "").trim()).filter(Boolean))];
  const [items, setItems] = useState<any[]>(Array.isArray(initial) ? initial : []);
  const [selectedCats, setSelectedCats] = useState<string[]>([]);
  const [q, setQ] = useState("");
  const [dateMode, setDateMode] = useState<DateMode>("any");
  const [priceMode, setPriceMode] = useState<"all" | "free" | "paid">("all");
  const [cityFilter, setCityFilter] = useState("");
  const [sort, setSort] = useState<"relevance" | "date" | "price">("relevance");
  const [filtersOpen, setFiltersOpen] = useState(false);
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

  const cities = useMemo(
    () => [...new Set(items.map((e) => String(e.city || "").trim()).filter(Boolean))].sort(),
    [items],
  );
  const hasOnline = useMemo(() => items.some((e) => e.isOnline), [items]);
  const featured = useMemo(() => pickFeatured(items), [items]);

  const filtered = useMemo(() => {
    const now = new Date();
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
    if (cityFilter) {
      list = list.filter((e) => (cityFilter === ONLINE ? !!e.isOnline : String(e.city || "").trim() === cityFilter));
    }
    if (priceMode === "free") list = list.filter((e) => e.isFree || !e.priceCents);
    if (priceMode === "paid") list = list.filter((e) => !e.isFree && e.priceCents > 0);
    list = list.filter((e) => matchesDate(e, dateMode, now));

    if (sort === "date") {
      list.sort((a, b) => Date.parse(a.startsAt || "") - Date.parse(b.startsAt || ""));
    } else if (sort === "price") {
      list.sort((a, b) => (a.priceCents || 0) - (b.priceCents || 0));
    } else {
      list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || Date.parse(a.startsAt || "") - Date.parse(b.startsAt || ""));
    }
    return list;
  }, [items, q, selectedCats, cityFilter, priceMode, dateMode, sort]);

  function toggleCat(c: string) {
    setSelectedCats((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  }

  function clearAll() {
    setSelectedCats([]);
    setDateMode("any");
    setPriceMode("all");
    setCityFilter("");
    setQ("");
  }

  const activeChips: { key: string; label: string; clear: () => void }[] = [
    ...selectedCats.map((c) => ({ key: `c-${c}`, label: c, clear: () => toggleCat(c) })),
    ...(cityFilter ? [{ key: "city", label: cityFilter === ONLINE ? "Online" : cityFilter, clear: () => setCityFilter("") }] : []),
    ...(dateMode !== "any" ? [{ key: "date", label: DATE_OPTIONS.find(([id]) => id === dateMode)?.[1] || "Date", clear: () => setDateMode("any") }] : []),
    ...(priceMode !== "all" ? [{ key: "price", label: priceMode === "free" ? "Free" : "Paid", clear: () => setPriceMode("all") }] : []),
    ...(q.trim() ? [{ key: "q", label: `"${q.trim()}"`, clear: () => setQ("") }] : []),
  ];
  const isBrowsing = activeChips.length === 0;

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

  const filterCount = selectedCats.length + (cityFilter ? 1 : 0) + (dateMode !== "any" ? 1 : 0) + (priceMode !== "all" ? 1 : 0);

  return (
    <SiteFrame>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Search band */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(99,102,241,0.35),transparent_45%),radial-gradient(circle_at_85%_0%,rgba(244,63,94,0.28),transparent_40%)]"
        />
        <div className="relative mx-auto max-w-7xl px-4 pb-8 pt-8 sm:px-6 sm:pt-12">
          <p className="text-xs text-slate-400">
            <T k="events_home" />{" "}
            <span className="text-amber-300"><T k="events_upcoming_events" /></span>
          </p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl"><T k="events_upcoming_events" /></h1>
          <p className="mt-3 max-w-2xl text-sm text-slate-300 sm:text-base"><T k="events_discover_local_experiences_concerts_work" /></p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <span aria-hidden className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">⌕</span>
              <input
                type="search"
                aria-label="Search events"
                className="w-full rounded-2xl border-0 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 shadow-lg placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-300"
                placeholder="Search events by name, venue or town…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <select
                aria-label="Sort events"
                className="flex-1 rounded-2xl border-0 bg-white px-4 py-3 text-sm font-semibold text-slate-800 shadow-lg focus:outline-none focus:ring-2 focus:ring-amber-300 sm:flex-none"
                value={sort}
                onChange={(e) => setSort(e.target.value as any)}
              >
                <option value="relevance">Sort: Relevance</option>
                <option value="date">Sort: Date</option>
                <option value="price">Sort: Price</option>
              </select>
              <button
                type="button"
                onClick={() => setFiltersOpen((o) => !o)}
                aria-expanded={filtersOpen}
                aria-controls="event-filters"
                className="rounded-2xl bg-white/10 px-4 py-3 text-sm font-semibold text-white ring-1 ring-white/25 hover:bg-white/15 lg:hidden"
              >
                Filters{filterCount ? ` (${filterCount})` : ""}
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <div className="pt-6">
          <PageAd pageKey="events" className="mb-6" />
        </div>

        {/* Featured event */}
        {isBrowsing && featured ? (
          <section aria-label="Featured event" className="mb-10">
            <EventFeatureTile event={featured} badge={featured.isFeatured ? "Featured" : "Next up"} />
          </section>
        ) : null}

        {/* Date chips */}
        <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Filter by date">
          {DATE_OPTIONS.map(([id, label]) => (
            <button key={id} type="button" onClick={() => setDateMode(id)} aria-pressed={dateMode === id} className={chip(dateMode === id)}>
              {label}
            </button>
          ))}
        </div>

        {/* Location chips */}
        {cities.length || hasOnline ? (
          <div className="-mx-4 mb-8 flex items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Filter by location">
            <span className="shrink-0 text-[11px] font-bold uppercase tracking-wider text-slate-400">Location</span>
            <button type="button" onClick={() => setCityFilter("")} aria-pressed={!cityFilter} className={chip(!cityFilter)}>All locations</button>
            {cities.map((c) => (
              <button key={c} type="button" onClick={() => setCityFilter(cityFilter === c ? "" : c)} aria-pressed={cityFilter === c} className={chip(cityFilter === c)}>
                {c}
              </button>
            ))}
            {hasOnline ? (
              <button type="button" onClick={() => setCityFilter(cityFilter === ONLINE ? "" : ONLINE)} aria-pressed={cityFilter === ONLINE} className={chip(cityFilter === ONLINE)}>
                Online
              </button>
            ) : null}
          </div>
        ) : null}

        {/* Category tiles */}
        {isBrowsing && CATEGORIES.length ? (
          <section aria-labelledby="events-categories-heading" className="mb-12">
            <h2 id="events-categories-heading" className="mb-3 text-lg font-extrabold text-slate-900">Browse by category</h2>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-4 xl:grid-cols-8">
              {CATEGORIES.map((c) => {
                const count = items.filter((e) => String(e.category || "").toLowerCase() === c.toLowerCase()).length;
                const on = selectedCats.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggleCat(c)}
                    aria-pressed={on}
                    className={
                      "group flex items-center gap-3 rounded-2xl border bg-white p-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md " +
                      (on ? "border-indigo-600 ring-2 ring-indigo-600" : "border-slate-200 hover:border-indigo-200")
                    }
                  >
                    <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-xl">{categoryIcon(c)}</span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-bold text-slate-900">{c}</span>
                      <span className="text-[11px] text-slate-500">{count} {count === 1 ? "event" : "events"}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        ) : null}

        <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
          {/* Filters: always visible on desktop, a toggled panel on mobile */}
          <aside
            id="event-filters"
            className={(filtersOpen ? "block " : "hidden ") + "w-full shrink-0 lg:sticky lg:top-24 lg:block lg:w-64"}
          >
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900"><T k="events_filters" /></h2>
                <button type="button" className="text-xs font-semibold text-indigo-600 hover:underline" onClick={clearAll}>
                  <T k="events_clear_all" />
                </button>
              </div>

              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400"><T k="events_categories_label" /></p>
              <ul className="mt-2 space-y-1.5">
                {CATEGORIES.map((c) => (
                  <li key={c}>
                    <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                      <input type="checkbox" className="rounded border-slate-300 text-indigo-600" checked={selectedCats.includes(c)} onChange={() => toggleCat(c)} />
                      {c}
                    </label>
                  </li>
                ))}
              </ul>

              <p className="mt-5 text-[11px] font-bold uppercase tracking-wide text-slate-400"><T k="events_date" /></p>
              <ul className="mt-2 space-y-1.5">
                {DATE_OPTIONS.map(([id, label]) => (
                  <li key={id}>
                    <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                      <input type="radio" name="dateFilter" className="border-slate-300 text-indigo-600" checked={dateMode === id} onChange={() => setDateMode(id)} />
                      {label}
                    </label>
                  </li>
                ))}
              </ul>

              <p className="mt-5 text-[11px] font-bold uppercase tracking-wide text-slate-400"><T k="events_price" /></p>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  aria-pressed={priceMode === "free"}
                  onClick={() => setPriceMode(priceMode === "free" ? "all" : "free")}
                  className={"rounded-lg border px-3 py-1.5 text-xs font-semibold " + (priceMode === "free" ? "border-indigo-600 bg-indigo-50 text-indigo-700" : "border-slate-200 text-slate-600")}
                ><T k="events_free" /></button>
                <button
                  type="button"
                  aria-pressed={priceMode === "paid"}
                  onClick={() => setPriceMode(priceMode === "paid" ? "all" : "paid")}
                  className={"rounded-lg border px-3 py-1.5 text-xs font-semibold " + (priceMode === "paid" ? "border-indigo-600 bg-indigo-50 text-indigo-700" : "border-slate-200 text-slate-600")}
                ><T k="events_paid" /></button>
              </div>
            </div>
          </aside>

          <div className="min-w-0 flex-1">
            {/* Admin-managed sections, shown while nothing is filtered */}
            {isBrowsing ? (
              <div className="mb-14">
                <EventShowcase events={items} />
              </div>
            ) : null}

            <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                  {isBrowsing ? "All upcoming events" : "Matching events"}
                </h2>
                <p className="mt-0.5 text-sm text-slate-500">
                  <T k="events_showing" />{" "}<strong className="text-slate-800">{filtered.length}</strong>
                  {loading ? " · updating…" : null}
                </p>
              </div>
            </div>

            {activeChips.length ? (
              <div className="mb-5 flex flex-wrap items-center gap-2">
                {activeChips.map((c) => (
                  <button
                    key={c.key}
                    type="button"
                    onClick={c.clear}
                    className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-800 ring-1 ring-indigo-200 hover:bg-indigo-100"
                  >
                    {c.label}
                    <span aria-hidden>×</span>
                    <span className="sr-only">Remove filter</span>
                  </button>
                ))}
                <button type="button" onClick={clearAll} className="text-xs font-semibold text-slate-500 hover:underline">
                  <T k="events_clear_all" />
                </button>
              </div>
            ) : null}

            {filtered.length ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
                {filtered.map((e) => (
                  <EventDiscoveryCard key={e.id} event={e} />
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                <p className="text-3xl" aria-hidden>🎟️</p>
                <p className="mt-3 font-bold text-slate-900"><T k="events_no_events_match_these_filters" /></p>
                <p className="mt-1 text-sm text-slate-500">
                  <T k="events_organizers_publish_through" />{" "}
                  <Link to="/eventshub" className="font-semibold text-indigo-700"><T k="events_eventshub" /></Link>.
                </p>
                {activeChips.length ? (
                  <button type="button" onClick={clearAll} className="mt-5 rounded-full bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700">
                    <T k="events_clear_all" />
                  </button>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </div>
    </SiteFrame>
  );
}
