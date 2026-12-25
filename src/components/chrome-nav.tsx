import { PRIMARY_NAV } from "@/lib/brand-labels";
import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { getChromeSettingsFn, listPublicNavFn } from "@/lib/news/nav-layout-function";

/**
 * Premium top utility / product nav — fully driven by admin nav links (location: top).
 * Falls back to PRIMARY_NAV only when the admin list is empty so first-run sites still work.
 */
export function ChromeTopNav() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [chrome, setChrome] = useState<any>(null);
  const [links, setLinks] = useState<any[]>([]);

  useEffect(() => {
    void getChromeSettingsFn().then(setChrome).catch(() => null);
    void listPublicNavFn({ data: { location: "top" } })
      .then((r: any) => {
        const raw = Array.isArray(r) ? r : r?.links || [];
        setLinks(
          raw.length
            ? raw
            : PRIMARY_NAV.map((l, i) => ({ id: "p" + i, href: l.href, label: l.label })),
        );
      })
      .catch(() =>
        setLinks(PRIMARY_NAV.map((l, i) => ({ id: "p" + i, href: l.href, label: l.label }))),
      );
  }, []);

  if (chrome && chrome.top_nav_enabled === false) return null;
  const sticky = chrome?.top_nav_sticky !== false;

  return (
    <nav
      className={
        (sticky ? "sticky top-0 z-[45] " : "") +
        "border-b border-slate-200/80 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 text-white shadow-sm"
      }
      aria-label="Product navigation"
    >
      <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-3 py-2 sm:gap-1.5 sm:px-4 scrollbar-none">
        {links.map((l) => {
          const href = String(l.href || "/");
          const active =
            href === "/"
              ? path === "/"
              : path === href || path.startsWith(href + "/");
          return (
            <Link
              key={l.id}
              to={href}
              target={l.open_new_tab ? "_blank" : undefined}
              className={
                "shrink-0 rounded-full px-3.5 py-1.5 text-[11px] font-semibold tracking-wide transition-all duration-200 sm:text-xs " +
                (active
                  ? "bg-white text-slate-900 shadow-md shadow-black/20"
                  : "text-slate-200/90 hover:bg-white/10 hover:text-white")
              }
            >
              {l.icon ? <span className="mr-1.5 opacity-80">{l.icon}</span> : null}
              {l.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

/**
 * Secondary topics / category strip — driven by admin links with location "topics"
 * (or "category"). Used under the main header so Home / Politics / etc. are not hardcoded.
 */
export function ChromeTopicsNav({
  className = "",
}: {
  className?: string;
}) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [chrome, setChrome] = useState<any>(null);
  const [links, setLinks] = useState<any[]>([]);

  useEffect(() => {
    void getChromeSettingsFn().then(setChrome).catch(() => null);
    void listPublicNavFn({ data: { location: "topics" } })
      .then((r: any) => {
        const raw = Array.isArray(r) ? r : r?.links || [];
        if (raw.length) {
          setLinks(raw);
          return;
        }
        return listPublicNavFn({ data: { location: "category" } }).then((r2: any) => {
          const raw2 = Array.isArray(r2) ? r2 : r2?.links || [];
          setLinks(Array.isArray(raw2) ? raw2 : []);
        });
      })
      .catch(() => setLinks([]));
  }, []);

  if (chrome && chrome.show_categories_in_top === false) return null;
  if (!links.length) return null;

  return (
    <nav
      className={
        "border-b border-slate-100 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/90 " +
        className
      }
      aria-label="Topics"
    >
      <div className="mx-auto flex max-w-7xl gap-1.5 overflow-x-auto px-3 py-2 sm:gap-2 sm:px-4 scrollbar-none">
        {links.map((l) => {
          const href = String(l.href || "/");
          const active =
            href === "/"
              ? path === "/"
              : path === href || path.startsWith(href + "/");
          return (
            <Link
              key={l.id}
              to={href}
              target={l.open_new_tab ? "_blank" : undefined}
              className={
                "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 " +
                (active
                  ? "bg-claret text-white shadow-sm shadow-rose-900/20"
                  : "border border-slate-200/90 bg-slate-50/80 text-slate-700 hover:border-claret/40 hover:bg-rose-50 hover:text-claret")
              }
            >
              {l.icon ? <span className="mr-1 opacity-70">{l.icon}</span> : null}
              {l.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

/**
 * Optional secondary footer strip driven only by admin-configured nav links.
 */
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
      className={
        (sticky ? "sticky bottom-0 z-40 " : "") +
        "hidden border-t border-line bg-card/95 backdrop-blur sm:block"
      }
      aria-label="Additional footer links"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5 text-xs text-mute">
        {links.map((l) => (
          <Link key={l.id} to={l.href} className="hover:text-claret transition-colors">
            {l.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
