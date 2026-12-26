import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { PageAd } from "@/components/page-ad";
import { FOOTER_PRODUCTS, SECTIONS } from "@/lib/brand-labels";
import { useEffect, useState } from "react";
import { listEnabledNavHrefsFn } from "@/lib/news/enabled-nav-function";
import { hubVisible } from "@/lib/news/nav-hubs";

export const Route = createFileRoute("/explore")({
  head: () => ({
    meta: [
      { title: "Explore LedgerlinePress services" },
      {
        name: "description",
        content:
          "CareerBridge, SokoHub, BizConnect, StudyHub, EventsHub, Pulse, HeartBridge, Kenya Tools, and more.",
      },
    ],
  }),
  component: ExplorePage,
});

function ExplorePage() {
  // Only hubs the admin has enabled in the navigation are listed (deleted/disabled stay hidden).
  const [enabled, setEnabled] = useState<string[] | null | undefined>(undefined);
  useEffect(() => {
    void listEnabledNavHrefsFn().then((h: any) => setEnabled(Array.isArray(h) ? h : null)).catch(() => setEnabled(null));
  }, []);
  const candidates = [
    ...FOOTER_PRODUCTS,
    SECTIONS.digitalStore,
    SECTIONS.hope,
    SECTIONS.readerRewards,
    SECTIONS.community,
  ];
  const all = enabled === undefined ? [] : candidates.filter((c: any) => hubVisible(c.href, enabled));
  return (
    <SiteFrame>
      <div className="mx-auto max-w-4xl px-4 py-10">
        <PageAd pageKey="explore" className="mb-6" />
        <h1 className="font-serif text-3xl text-ink">Explore LedgerlinePress</h1>
        <p className="mt-2 max-w-2xl text-sm text-mute">
          Interactive services with clear value: listings, unlocks, subscriptions, downloads, and advertising.
          Public pages are viewable without an account where appropriate; participation requires sign-in when
          LedgerlinePress enables it.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {all.map((s) => (
            <Link
              key={s.href + s.name}
              to={s.href}
              className="rounded-2xl border border-line bg-white p-5 shadow-sm transition hover:border-claret/40"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-claret">{s.tagline}</p>
              <h2 className="mt-1 font-serif text-xl text-ink">{s.name}</h2>
              <p className="mt-1 text-sm text-mute">{s.description}</p>
            </Link>
          ))}
        </div>
      </div>
    </SiteFrame>
  );
}
