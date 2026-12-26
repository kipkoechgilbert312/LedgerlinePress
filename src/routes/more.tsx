/**
 * "More" (bottom navigation). Shows the social channels the admin added
 * (Telegram, Facebook, X, YouTube …). No sign-in or account links here.
 */
import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { listPublicSocialLinksFn, type PublicSocialLink } from "@/lib/news/social-public-function";

export const Route = createFileRoute("/more")({
  head: () => ({
    meta: [
      { title: "Follow LedgerlinePress · Social channels" },
      { name: "description", content: "Follow LedgerlinePress on Telegram, Facebook, X, YouTube and more." },
    ],
  }),
  component: MorePage,
});

type Brand = { bg: string; glyph: string; label: string };

const BRANDS: Record<string, Brand> = {
  telegram: { bg: "from-sky-400 to-blue-600", glyph: "✈", label: "Telegram" },
  facebook: { bg: "from-blue-500 to-blue-700", glyph: "f", label: "Facebook" },
  x: { bg: "from-zinc-700 to-black", glyph: "𝕏", label: "X" },
  youtube: { bg: "from-red-500 to-red-700", glyph: "▶", label: "YouTube" },
  instagram: { bg: "from-fuchsia-500 via-pink-500 to-orange-400", glyph: "◎", label: "Instagram" },
  linkedin: { bg: "from-sky-600 to-blue-800", glyph: "in", label: "LinkedIn" },
  tiktok: { bg: "from-zinc-900 to-zinc-700", glyph: "♪", label: "TikTok" },
  whatsapp: { bg: "from-emerald-400 to-green-600", glyph: "✆", label: "WhatsApp" },
  github: { bg: "from-slate-700 to-slate-900", glyph: "</>", label: "GitHub" },
  threads: { bg: "from-zinc-800 to-black", glyph: "@", label: "Threads" },
  link: { bg: "from-slate-500 to-slate-700", glyph: "↗", label: "Website" },
};

function brandFor(icon: string): Brand {
  return BRANDS[icon] || BRANDS.link;
}

function hostOf(url: string) {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function MorePage() {
  const [links, setLinks] = useState<PublicSocialLink[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    void listPublicSocialLinksFn()
      .then((rows) => {
        if (!cancelled) setLinks(Array.isArray(rows) ? rows : []);
      })
      .catch(() => {
        if (!cancelled) setLinks([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <SiteFrame>
      <div className="mx-auto max-w-3xl px-4 pb-16 pt-8">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-claret p-7 text-white shadow-xl sm:p-10">
          <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-amber-300">Stay connected</p>
          <h1 className="mt-2 font-serif text-3xl font-bold leading-tight sm:text-4xl">Follow LedgerlinePress</h1>
          <p className="mt-3 max-w-md text-sm text-white/75">
            Breaking news, jobs, recipes and community updates — straight to the channels you already use.
          </p>
        </section>

        {links === null ? (
          <p className="mt-10 text-center text-sm text-slate-500">Loading channels…</p>
        ) : links.length === 0 ? (
          <p className="mt-10 rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
            Our social channels will appear here soon.
          </p>
        ) : (
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {links.map((l) => {
              const b = brandFor(l.icon);
              return (
                <li key={l.id}>
                  <a
                    href={l.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 no-underline shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
                  >
                    <span
                      className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${b.bg} text-lg font-black text-white shadow-md`}
                      aria-hidden="true"
                    >
                      {b.glyph}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-slate-900">{l.name || b.label}</span>
                      <span className="block truncate text-xs text-slate-500">{hostOf(l.url)}</span>
                    </span>
                    <span className="text-lg text-slate-400 transition group-hover:translate-x-1 group-hover:text-claret" aria-hidden="true">
                      ›
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </SiteFrame>
  );
}
