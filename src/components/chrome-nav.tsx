import { PRIMARY_NAV } from "@/lib/brand-labels";

import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { getChromeSettingsFn, listPublicNavFn } from "@/lib/news/nav-layout-function";

export function ChromeTopNav() {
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
        (sticky ? "sticky top-0 z-40 " : "") +
        "border-b border-line bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80"
      }
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-2 text-sm">
        {links.map((l) => (
          <Link
            key={l.id}
            to={l.href}
            className="hover:underline whitespace-nowrap"
            target={l.open_new_tab ? "_blank" : undefined}
          >
            {l.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}

/**
 * Optional secondary footer strip driven only by admin-configured nav links.
 * Does NOT fall back to dumping every legal/account route (those live in SiteFrame footer).
 * Keeps the public footer clean and professional.
 */
export function ChromeFooterNav() {
  const [chrome, setChrome] = useState<any>(null);
  const [links, setLinks] = useState<any[]>([]);
  useEffect(() => {
    void getChromeSettingsFn().then(setChrome).catch(() => null);
    void listPublicNavFn({ data: { location: "footer" } })
      .then((r: any) => {
        const raw = Array.isArray(r) ? r : r?.links || [];
        // Only show admin-curated links. No default fallback list.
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
