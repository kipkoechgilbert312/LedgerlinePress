/**
 * Explore All Services (strategy section 3). A permanent, searchable directory of
 * every service the admin has enabled. Anonymous visitors can use all of it. Signed-in
 * readers can pin favourites, which only changes their quick links, never this list.
 */
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { SiteFrame } from "@/components/site-frame";
import { listPublicNavFn } from "@/lib/news/nav-layout-function";
import { getPage } from "@/lib/news/api-functions";
import { applyServiceMeta, buildServiceDirectory, groupServices, searchServices, type ServiceEntry } from "@/lib/news/service-directory";
import { useHomePrefs } from "@/lib/news/use-home-prefs";
import { MAX_PINS } from "@/components/personalize-panel";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

import { listServiceMetaFn } from "@/lib/news/service-meta-function";

function linksFrom(r: any): any[] {
  return Array.isArray(r) ? r : r?.links || [];
}

export const Route = createFileRoute("/explore-services")({
  loader: async () => {
    const [top, footer, page, meta] = await Promise.all([
      listPublicNavFn({ data: { location: "top" } }).catch(() => []),
      listPublicNavFn({ data: { location: "footer" } }).catch(() => []),
      getPage({ data: "about" }).catch(() => null),
      listServiceMetaFn().catch(() => []),
    ]);
    return { links: [...linksFrom(top), ...linksFrom(footer)], chrome: (page as any)?.chrome, meta: meta as any[] };
  },
  head: () => ({
    meta: [
      { title: "Explore all services · LedgerlinePress" },
      { name: "description", content: "Every LedgerlinePress service in one place: news, jobs, events, business, careers, learning, recipes, entertainment and more." },
    ],
  }),
  component: ExploreServices,
});

function ExploreServices() {
  const { links, chrome, meta } = Route.useLoaderData() as { links: any[]; chrome?: any; meta?: any[] };
  const entries: ServiceEntry[] = useMemo(() => applyServiceMeta(buildServiceDirectory(links), meta || []), [links, meta]);
  const [query, setQuery] = useState("");
  const groups = useMemo(() => groupServices(searchServices(entries, query)), [entries, query]);
  const { user, isPending } = useCurrentUserState();
  const home = useHomePrefs();
  const signedIn = !!user && !isPending && home.status === "ready";
  const pinned = signedIn ? entries.filter((e) => home.prefs.pins.includes(e.href)) : [];

  const togglePin = async (href: string) => {
    const has = home.prefs.pins.includes(href);
    if (!has && home.prefs.pins.length >= MAX_PINS) return;
    const pins = has ? home.prefs.pins.filter((p) => p !== href) : [...home.prefs.pins, href];
    await home.save({ ...home.prefs, pins });
  };

  return (
    <SiteFrame chrome={chrome}>
      <main className="mx-auto max-w-[1100px] px-3 py-6 sm:px-5">
        <h1 className="font-serif text-3xl font-bold">Explore all services</h1>
        <p className="mt-2 text-sm text-neutral-700">Everything LedgerlinePress offers, in one place. Search by name or pick a category.</p>

        <div className="mt-4">
          <label htmlFor="service-search" className="sr-only">Search services</label>
          <input
            id="service-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search services, for example jobs or recipes"
            className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>

        {pinned.length ? (
          <section aria-labelledby="pinned-heading" className="mt-6">
            <h2 id="pinned-heading" className="font-serif text-xl font-bold">Your pinned services</h2>
            <ul className="mt-2 flex flex-wrap gap-2">
              {pinned.map((e) => (
                <li key={e.href}>
                  <Link to={e.href as any} className="inline-flex rounded-full bg-neutral-900 px-3 py-1 text-xs font-bold text-white no-underline">{e.label}</Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {!entries.length ? (
          <p className="mt-8 text-sm text-neutral-600">Services are unavailable right now. Please try again shortly.</p>
        ) : !groups.length ? (
          <p className="mt-8 text-sm text-neutral-600">No service matches “{query}”. Try a shorter word.</p>
        ) : null}

        {groups.map((g) => (
          <section key={g.category} aria-labelledby={`cat-${g.category.replace(/\W+/g, "-")}`} className="mt-8">
            <h2 id={`cat-${g.category.replace(/\W+/g, "-")}`} className="font-serif text-xl font-bold">{g.category}</h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {g.items.map((e) => {
                const isPinned = signedIn && home.prefs.pins.includes(e.href);
                return (
                  <li key={e.href} className="flex items-start justify-between gap-2 rounded-xl border border-neutral-200 bg-white p-3">
                    <Link to={e.href as any} className="min-w-0 flex-1 no-underline">
                      <span className="block text-sm font-bold text-neutral-900">
                        {e.icon ? <span className="mr-1" aria-hidden>{e.icon}</span> : null}
                        {e.label}
                        {e.status && e.status !== "active" ? <span className="ml-2 text-xs font-normal text-neutral-500">({e.status})</span> : null}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-neutral-500">{e.href}</span>
                    </Link>
                    {signedIn ? (
                      <button
                        type="button"
                        onClick={() => togglePin(e.href)}
                        aria-pressed={isPinned}
                        className="shrink-0 rounded-md border border-neutral-300 px-2 py-1 text-[11px] font-bold hover:border-rose-500"
                      >
                        {isPinned ? "Unpin" : "Pin"}
                      </button>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}

        <p className="mt-10 text-xs text-neutral-600">
          {signedIn ? "Pinning only changes your quick links. This directory always lists every active service. " : "Sign in to pin favourite services. "}
          <Link to="/more" className="font-semibold text-rose-700 underline">More pages</Link>
          {" · "}
          <Link to="/" className="font-semibold text-rose-700 underline">Back to the homepage</Link>
        </p>
      </main>
    </SiteFrame>
  );
}
