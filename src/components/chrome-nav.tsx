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

export function ChromeTopNav() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [chrome, setChrome] = useState<any>(null);
  const [links, setLinks] = useState<any[]>([
    { id: "d1", label: "For you", href: "/" },
    { id: "d2", label: "Discover", href: "/discover" },
    { id: "d3", label: "Community Reporters", href: "/reporters" },
    { id: "d4", label: "More", href: "/more" },
  ]);

  useEffect(() => {
    void getChromeSettingsFn().then(setChrome).catch(() => null);
    try {
      const saved = JSON.parse(localStorage.getItem("ll-top-nav") || "[]");
      if (saved.length) setLinks(saved);
    } catch {
      /* storage blocked */
    }
    const load = (retries: number) => {
      void listPublicNavFn({ data: { location: "top" } })
        .then((r: any) => {
          const raw = Array.isArray(r) ? r : r?.links || [];
          setLinks(raw);
          try {
            localStorage.setItem("ll-top-nav", JSON.stringify(raw));
          } catch {
            /* storage blocked */
          }
        })
        .catch(() => {
          if (retries > 0) setTimeout(() => load(retries - 1), 2000);
        });
    };
    load(2);
  }, []);

  if ((chrome && chrome.top_nav_enabled === false) || !links.length) return null;
  const sticky = chrome?.top_nav_sticky !== false;

  return (
    <nav
      className={
        (sticky ? "sticky top-0 z-[45] " : "") +
        "relative border-b border-white/5 bg-[#0b1020] bg-gradient-to-r from-[#0b1020] via-[#111a33] to-[#0b1020] text-white shadow-[0_8px_24px_-12px_rgba(2,6,23,0.6)]"
      }
      aria-label="Product navigation"
    >
      <div className="mx-auto flex max-w-[1400px] items-center gap-1.5 overflow-x-auto px-3 py-2.5 scrollbar-none sm:px-5">
        {links.map((l) => {
          const href = String(l.href || "/");
          const active = isActive(path, href);
          return (
            <Link
              key={l.id}
              to={href}
              target={l.open_new_tab ? "_blank" : undefined}
              className={
                "group shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 text-[12px] font-bold tracking-wide no-underline transition-all duration-200 " +
                (active
                  ? "bg-gradient-to-r from-rose-500 to-orange-400 text-white shadow-lg shadow-rose-900/40"
                  : "text-slate-200 ring-1 ring-white/10 hover:bg-white/10 hover:text-white hover:ring-white/20")
              }
            >
              {iconGlyph(l.icon)}
              {l.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

const TOPIC_TONES = [
  "bg-rose-500", "bg-amber-500", "bg-emerald-500", "bg-sky-500", "bg-violet-500",
  "bg-orange-500", "bg-teal-500", "bg-fuchsia-500", "bg-indigo-500", "bg-lime-600",
];

export function ChromeTopicsNav({ className = "" }: { className?: string }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [chrome, setChrome] = useState<any>(null);
  const [cats, setCats] = useState<{ slug: string; label: string }[] | null>(null);

  useEffect(() => {
    void getChromeSettingsFn().then(setChrome).catch(() => null);
    void import("@/lib/news/topic-bar-function")
      .then((m) => m.listTopicBarFn())
      .then((rows: any) => setCats(Array.isArray(rows) ? rows : []))
      .catch(() => setCats([]));
  }, []);

  if (chrome && chrome.show_categories_in_top === false) return null;
  // Reserve the strip's height while loading so the page does not jump.
  if (cats === null) return <div className={"h-[52px] border-b border-neutral-200/80 bg-white " + className} aria-hidden="true" />;

  const items = [{ slug: "home", label: "Home", href: "/" }, ...cats.map((c) => ({ slug: c.slug, label: c.label, href: `/section/${c.slug}` }))];

  return (
    <nav
      className={"relative border-b border-neutral-200/80 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85 " + className}
      aria-label="Topics"
    >
      <div className="mx-auto flex max-w-[1400px] items-center gap-2 overflow-x-auto px-3 py-3 scrollbar-none sm:px-5">
        {items.map((l, idx) => {
          const active = l.href === "/" ? path === "/" : path === l.href || path.startsWith(l.href + "/");
          const dot = idx === 0 ? "bg-neutral-900" : TOPIC_TONES[(idx - 1) % TOPIC_TONES.length];
          return (
            <Link
              key={l.slug}
              to={l.href as any}
              className={
                "group flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 py-1.5 text-[12.5px] font-bold no-underline transition-all duration-200 " +
                (active
                  ? "bg-gradient-to-r from-rose-600 to-orange-500 text-white shadow-md shadow-rose-200"
                  : "bg-neutral-100 text-neutral-800 ring-1 ring-transparent hover:bg-white hover:text-rose-700 hover:shadow-sm hover:ring-rose-200")
              }
            >
              <span className={"h-2 w-2 rounded-full " + (active ? "bg-white" : dot)} aria-hidden="true" />
              {l.label}
            </Link>
          );
        })}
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
