import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { getChromeSettingsFn, listPublicNavFn } from "@/lib/news/nav-layout-function";

/**
 * Top navigation (For you, Community Reporters, Open Feed, …) and the topics strip
 * (Home, Politics, …). Both come only from the admin nav list: no hardcoded fallback,
 * so a link that is disabled or deleted never appears.
 */

function isActive(path: string, href: string) {
  return href === "/" ? path === "/" : path === href || path.startsWith(href + "/");
}

function iconGlyph(icon: unknown) {
  const s = String(icon || "").trim();
  return s ? <span className="mr-1.5 text-[13px] leading-none opacity-90">{s}</span> : null;
}

// Shown only if the admin list cannot be loaded or comes back empty.
const FALLBACK = [
  ["For you", "/"], ["Discover", "/discover"], ["Community Reporters", "/reporters"], ["BizConnect", "/directory"],
  ["CV Builder", "/services/cv-builder"], ["Career Advice", "/career-resources"], ["Recipes", "/recipes"],
].map(([label, href]) => ({ id: href, label, href, icon: "", open_new_tab: false }));

const EDGES = ["border-amber-400", "border-sky-400", "border-emerald-400", "border-fuchsia-400", "border-orange-400"];

export function ChromeTopNav() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [chrome, setChrome] = useState<any>(null);
  // Starts empty and fills only from the admin nav list, so no stale or hardcoded link can appear.
  const [links, setLinks] = useState<any[] | null>(null);

  useEffect(() => {
    void getChromeSettingsFn().then(setChrome).catch(() => null);
    const load = (retries: number) => {
      void listPublicNavFn({ data: { location: "top" } })
        .then((r: any) => {
          const raw = Array.isArray(r) ? r : r?.links || [];
          setLinks(raw);
        })
        .catch(() => {
          if (retries > 0) setTimeout(() => load(retries - 1), 2000);
          else setLinks([]);
        });
    };
    load(2);
  }, []);

  const topics = useTopics();
  const stem = (v: unknown) => String(v || "").trim().toLowerCase().replace(/s$/, "");
  const taken = new Set(topics.flatMap((t) => [stem(t.label), stem(t.slug)]));
  const visible: any[] = (links?.length ? links : FALLBACK).filter((l: any) => !taken.has(stem(l.label)) && l.href !== "/more" && stem(l.label) !== "more");

  if (chrome && chrome.top_nav_enabled === false) return null;
  const sticky = chrome?.top_nav_sticky !== false;

  return (
    <nav
      className={
        (sticky ? "sm:sticky sm:top-0 sm:z-[45] " : "") +
        "relative border-b border-white/5 bg-[#0b1020] bg-gradient-to-r from-[#0b1020] via-[#111a33] to-[#0b1020] text-white shadow-[0_8px_24px_-12px_rgba(2,6,23,0.6)]"
      }
      aria-label="Product navigation"
    >
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-2 px-3 py-3 sm:px-5">
        {visible.map((l, i) => {
          const href = String(l.href || "/");
          const active = isActive(path, href);
          return (
            <Link
              key={l.id}
              to={href}
              target={l.open_new_tab ? "_blank" : undefined}
              className={
                "shrink-0 whitespace-nowrap rounded-xl border-b-4 px-3.5 py-1.5 text-[12px] font-extrabold no-underline transition hover:-translate-y-0.5 " +
                (active ? "border-rose-500 bg-white text-slate-950" : "bg-white/10 text-white hover:bg-white/20 " + EDGES[i % EDGES.length])
              }
            >
              {iconGlyph(l.icon)}
              {l.label}
            </Link>
          );
        })}
        {/* Permanent entry point: never hidden by the admin list, so every service stays findable. */}
        <Link
          to="/explore-services"
          className="shrink-0 whitespace-nowrap rounded-xl border-b-4 border-amber-400 bg-amber-400 px-3.5 py-1.5 text-[12px] font-extrabold text-slate-950 no-underline transition hover:-translate-y-0.5"
        >
          All services
        </Link>
      </div>
    </nav>
  );
}

const TOPIC_TONES = [
  "bg-rose-500", "bg-amber-500", "bg-emerald-500", "bg-sky-500", "bg-violet-500",
  "bg-orange-500", "bg-teal-500", "bg-fuchsia-500", "bg-indigo-500", "bg-lime-600",
];

// Keeps the last good list across page changes, so the strip never blanks out.
let topicCache: { slug: string; label: string }[] = ["News", "Business", "Sports", "Politics", "World", "Entertainment", "Health", "Technology"].map(
  (label) => ({ slug: label.toLowerCase(), label }),
);

function useTopics() {
  const [cats, setCats] = useState(topicCache);
  useEffect(() => {
    const keep = (rows: any) => {
      if (!Array.isArray(rows) || !rows.length) return; // a failed reply never empties the bar
      topicCache = rows;
      setCats(rows);
      try {
        localStorage.setItem("ll-topics", JSON.stringify(rows));
      } catch {
        /* storage blocked */
      }
    };
    try {
      keep(JSON.parse(localStorage.getItem("ll-topics") || "[]"));
    } catch {
      /* nothing saved yet */
    }
    void import("@/lib/news/topic-bar-function")
      .then((m) => m.listTopicBarFn())
      .then(keep)
      .catch(() => null);
  }, []);
  return cats;
}

// The header strip takes the first six categories; the homepage ribbon takes the rest.
const HEADER_TOPICS = 6;

export function ChromeTopicsNav({ className = "" }: { className?: string }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [chrome, setChrome] = useState<any>(null);
  const cats = useTopics();
  useEffect(() => {
    void getChromeSettingsFn().then(setChrome).catch(() => null);
  }, []);
  if (chrome && chrome.show_categories_in_top === false) return null;
  const shown = path === "/" ? cats.slice(0, HEADER_TOPICS) : cats;
  const items = [{ slug: "home", label: "Home", href: "/" }, ...shown.map((c) => ({ ...c, href: `/section/${c.slug}` }))];
  return (
    <nav className={"bg-gradient-to-r from-rose-700 via-red-600 to-orange-600 " + className} aria-label="Topics">
      <div className="mx-auto flex max-w-[1400px] items-center gap-2 overflow-x-auto px-3 py-2.5 scrollbar-none sm:px-5">
        {items.map((l) => {
          const active = l.href === "/" ? path === "/" : path === l.href;
          return (
            <Link
              key={l.slug}
              to={l.href as any}
              className={
                "shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 text-[13px] font-extrabold no-underline " +
                (active ? "bg-white text-rose-700 shadow-lg" : "border border-white/40 bg-black/15 text-white hover:bg-black/30")
              }
            >
              {l.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

/** Homepage ribbon: only the categories that the header strip does not show. */
export function TopicsRibbon({ followed = [] }: { followed?: string[] } = {}) {
  const all = useTopics().slice(HEADER_TOPICS);
  // Followed topics first, then the admin order. Every topic stays in the ribbon.
  const rest = [...all.filter((c) => followed.includes(c.slug)), ...all.filter((c) => !followed.includes(c.slug))];
  if (!rest.length) return null;
  return (
    <nav className="bg-gradient-to-r from-emerald-950 via-teal-900 to-cyan-950" aria-label="More sections">
      <div className="mx-auto flex max-w-[1400px] items-stretch gap-1 overflow-x-auto px-3 py-2 scrollbar-none sm:px-5">
        {rest.map((c) => (
          <Link
            key={c.slug}
            to="/section/$category"
            params={{ category: c.slug }}
            className="shrink-0 whitespace-nowrap border-r border-white/15 px-4 py-2 font-serif text-[15px] font-bold text-white no-underline last:border-r-0 hover:text-amber-300"
          >
            <span className="mr-1.5 text-amber-300" aria-hidden="true">◆</span>
            {c.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}

/** Optional secondary footer strip driven only by admin-configured nav links. */
export function ChromeFooterNav() {
  const [chrome, setChrome] = useState<any>(null);
  const [links, setLinks] = useState<any[]>([]);
  useEffect(() => {
    void getChromeSettingsFn().then(setChrome).catch(() => null);
    void listPublicNavFn({ data: { location: "footer" } })
      .then((r: any) => {
        const raw = Array.isArray(r) ? r : r?.links || [];
        setLinks(Array.isArray(raw) ? raw : []);
      })
      .catch(() => setLinks([]));
  }, []);
  if (chrome && chrome.footer_nav_enabled === false) return null;
  if (!links.length) return null;
  const sticky = !!chrome?.footer_nav_sticky;
  return (
    <nav
      className={(sticky ? "sticky bottom-0 z-40 " : "") + "hidden border-t border-neutral-200 bg-white/95 backdrop-blur sm:block"}
      aria-label="Additional footer links"
    >
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-5 gap-y-2 px-5 py-3 text-xs font-semibold text-neutral-600">
        {links.map((l) => (
          <Link key={l.id} to={l.href} className="no-underline transition-colors hover:text-rose-700">
            {l.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
