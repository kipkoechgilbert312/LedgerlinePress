import { Fragment, useEffect, useState, type CSSProperties } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { getChromeSettingsFn, listPublicNavFn } from "@/lib/news/nav-layout-function";
import { getNavLayoutFn, DEFAULT_BRAND } from "@/lib/news/nav-layout-manager";

/**
 * Site navigation, laid out by the admin.
 *  - Top bar: the links pinned by the admin and an icon-only menu button.
 *  - Menu drawer: every link grouped into the admin's sections, in admin order.
 *    Links not yet placed appear in their own group, so nothing is hidden.
 *  - Topics bar: every admin-managed category, on every page including the homepage.
 * Colours come from the admin brand settings.
 */

const norm = (s: unknown) => String(s || "").trim().toLowerCase().replace(/\s+/g, " ");
const normHref = (h: unknown) => String(h || "/").trim().replace(/\/+$/, "") || "/";

type Item = { id: string; label: string; href: string; icon?: string; open_new_tab?: boolean };
type Layout = {
  sections: { id: string; title: string; sort_order: number; enabled: boolean }[];
  assignments: Record<string, { section_id: string; pinned: boolean; sort_order: number }>;
  brand: typeof DEFAULT_BRAND;
};

/** Drops repeats: the same label or the same destination. The first one in admin order is kept. */
export function uniqueLinks<T extends { label: string; href: string }>(links: T[]): T[] {
  const labels = new Set<string>();
  const hrefs = new Set<string>();
  const out: T[] = [];
  for (const l of links) {
    const a = norm(l.label);
    const b = normHref(l.href);
    if (!a || labels.has(a) || hrefs.has(b)) continue;
    labels.add(a);
    hrefs.add(b);
    out.push(l);
  }
  return out;
}

function isActive(path: string, href: string) {
  return href === "/" ? path === "/" : path === href || path.startsWith(href + "/");
}

/** Shapes the links into sections and the pinned top-bar set, following the admin layout. */
export function buildMenu(items: Item[], layout: Layout | null) {
  const clean = uniqueLinks(items.filter((i) => normHref(i.href) !== "/more" && norm(i.label) !== "more"));
  const place = (i: Item) => layout?.assignments[i.id];
  const sorted = [...clean].sort((a, b) => (place(a)?.sort_order ?? 100) - (place(b)?.sort_order ?? 100));

  const sections = (layout?.sections || []).filter((s) => s.enabled).sort((a, b) => a.sort_order - b.sort_order);
  const groups: { id: string; title: string; items: Item[] }[] = sections.map((s) => ({ id: s.id, title: s.title, items: [] }));
  const loose: Item[] = [];
  for (const it of sorted) {
    const g = groups.find((x) => x.id === place(it)?.section_id);
    if (g) g.items.push(it);
    else loose.push(it);
  }
  const populated = groups.filter((g) => g.items.length);
  if (loose.length) populated.push({ id: "other", title: "Also on Ledgerline", items: loose });

  const pinnedAdmin = sorted.filter((it) => place(it)?.pinned);
  const pinned = pinnedAdmin.length ? pinnedAdmin : sorted.slice(0, 5);
  return { groups: populated, pinned };
}

/** Brand colours as CSS variables, so every part of the navigation uses the admin's palette. */
export function brandStyle(b: typeof DEFAULT_BRAND): CSSProperties {
  return {
    "--nav-header": b.header,
    "--nav-accent": b.accent,
    "--nav-highlight": b.highlight,
    "--nav-divider": b.divider,
    "--nav-text": b.text,
  } as CSSProperties;
}

let layoutCache: Layout | null = null;
export function useNavLayout(): Layout {
  const [layout, setLayout] = useState<Layout>(layoutCache || { sections: [], assignments: {}, brand: DEFAULT_BRAND });
  useEffect(() => {
    void getNavLayoutFn()
      .then((l: any) => {
        if (l && Array.isArray(l.sections)) {
          layoutCache = l;
          setLayout(l);
        }
      })
      .catch(() => null);
  }, []);
  return layout;
}

function useLinks() {
  const [links, setLinks] = useState<Item[] | null>(null);
  useEffect(() => {
    const load = (retries: number) => {
      void listPublicNavFn({ data: { location: "top" } })
        .then((r: any) => setLinks(Array.isArray(r) ? r : r?.links || []))
        .catch(() => {
          if (retries > 0) setTimeout(() => load(retries - 1), 2000);
          else setLinks([]);
        });
    };
    load(2);
  }, []);
  return links;
}

/** Categories from the admin list. Kept across page changes; never invented. */
let topicCache: { slug: string; label: string }[] = [];

function useTopics() {
  const [cats, setCats] = useState(topicCache);
  useEffect(() => {
    const keep = (rows: any) => {
      if (!Array.isArray(rows) || !rows.length) return;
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

/** Search and account visibility, as set in the admin. Shown by default until the settings load. */
export function useChromeFlags() {
  const [flags, setFlags] = useState({ showSearch: true, showAccount: true });
  useEffect(() => {
    void getChromeSettingsFn()
      .then((c: any) => setFlags({ showSearch: c?.show_search !== false, showAccount: c?.show_account !== false }))
      .catch(() => null);
  }, []);
  return flags;
}

const LINK = "relative flex shrink-0 items-center whitespace-nowrap px-3.5 font-medium tracking-tight no-underline transition-colors";
const LINK_TEXT = "text-[color:var(--nav-text)] opacity-75 hover:opacity-100";
const LINK_ACTIVE = "!opacity-100 font-semibold after:absolute after:inset-x-3.5 after:bottom-0 after:h-[2px] after:rounded-full after:bg-[color:var(--nav-accent)] text-[color:var(--nav-accent)]";
const DIVIDER = <span aria-hidden="true" className="my-3.5 h-4 w-px shrink-0 bg-[color:var(--nav-divider)]" />;

function TopLink({ l, active, size }: { l: Item; active: boolean; size: "top" | "topics" }) {
  const href = String(l.href || "/");
  return (
    <Link
      to={href as any}
      target={l.open_new_tab ? "_blank" : undefined}
      aria-current={active ? "page" : undefined}
      className={`${LINK} ${size === "top" ? "py-3 text-[14px]" : "py-2.5 text-[13px]"} ${active ? LINK_ACTIVE : LINK_TEXT}`}
    >
      {l.icon ? <span className="mr-1.5 opacity-80">{l.icon}</span> : null}
      {l.label}
    </Link>
  );
}

/** Full-screen sections drawer. Opened from the top bar. */
function ExploreDrawer({
  open,
  onClose,
  groups,
  path,
  searchVisible,
}: {
  open: boolean;
  onClose: () => void;
  groups: { id: string; title: string; items: Item[] }[];
  path: string;
  searchVisible: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", key);
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] flex font-sans" role="dialog" aria-modal="true" aria-label="Site navigation">
      <button type="button" aria-label="Close" className="absolute inset-0 bg-slate-900/50" onClick={onClose} />
      <aside className="relative flex h-full w-[min(390px,92vw)] flex-col bg-white shadow-2xl">
        <header className="flex items-center justify-between px-5 py-4 text-white" style={{ background: "var(--nav-header)" }}>
          <span className="text-[15px] font-bold uppercase tracking-[0.18em]">Ledgerline</span>
          <button type="button" onClick={onClose} className="rounded-full px-2 py-1 text-lg leading-none hover:bg-white/10" aria-label="Close menu">
            ✕
          </button>
        </header>

        {searchVisible ? (
          <form action="/search" method="get" role="search" className="border-b border-[color:var(--nav-divider)] px-5 py-3">
            <input
              name="q"
              type="search"
              placeholder="Search stories, jobs and services"
              className="h-10 w-full rounded-full border border-[color:var(--nav-divider)] px-4 text-[14px] outline-none focus:border-[color:var(--nav-accent)]"
            />
          </form>
        ) : null}

        <div className="flex-1 overflow-y-auto px-5 pb-6">
          {groups.map((g, gi) => (
            <section key={g.id} className="border-b border-[color:var(--nav-divider)] py-5 last:border-0">
              <h2 className="flex items-baseline gap-3">
                <span className="text-[15px] font-bold tabular-nums" style={{ color: "var(--nav-highlight)" }}>
                  {String(gi + 1).padStart(2, "0")}
                </span>
                <span className="text-[12px] font-bold uppercase tracking-[0.12em] text-[color:var(--nav-text)]">{g.title}</span>
              </h2>
              <ul className="mt-2">
                {g.items.map((l) => {
                  const active = isActive(path, String(l.href || "/"));
                  return (
                    <li key={l.id}>
                      <Link
                        to={String(l.href || "/") as any}
                        target={l.open_new_tab ? "_blank" : undefined}
                        onClick={onClose}
                        aria-current={active ? "page" : undefined}
                        className={`flex items-center justify-between border-l-2 py-2.5 pl-3 text-[16px] no-underline transition-colors ${
                          active ? "border-[color:var(--nav-accent)] font-semibold text-[color:var(--nav-accent)]" : "border-transparent text-[color:var(--nav-text)] hover:text-[color:var(--nav-accent)]"
                        }`}
                      >
                        <span>
                          {l.icon ? <span className="mr-2">{l.icon}</span> : null}
                          {l.label}
                        </span>
                        <span aria-hidden="true" className="text-[color:var(--nav-divider)]">›</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </aside>
    </div>
  );
}

export function ChromeTopNav() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [chrome, setChrome] = useState<any>(null);
  const [open, setOpen] = useState(false);
  const layout = useNavLayout();
  const links = useLinks();
  const topics = useTopics();
  const flags = useChromeFlags();

  useEffect(() => {
    void getChromeSettingsFn().then(setChrome).catch(() => null);
  }, []);
  // The bottom bar's Menu button opens this drawer.
  useEffect(() => {
    const openDrawer = () => setOpen(true);
    window.addEventListener("ll:open-nav", openDrawer);
    return () => window.removeEventListener("ll:open-nav", openDrawer);
  }, []);

  const barHidden = !!chrome && chrome.top_nav_enabled === false;

  const topicLabels = new Set(topics.map((t) => norm(t.label)));
  const { groups, pinned } = buildMenu(
    (links || []).filter((l: any) => !topicLabels.has(norm(l.label))) as Item[],
    layout,
  );
  const limit = Math.min(14, Math.max(3, Number(chrome?.top_nav_visible_count) || 6));
  const shown = pinned.slice(0, limit);
  const sticky = chrome?.top_nav_sticky !== false;
  const close = () => setOpen(false);

  if (barHidden) {
    return <ExploreDrawer open={open} onClose={close} groups={groups} path={path} searchVisible={flags.showSearch} />;
  }

  return (
    <div style={brandStyle(layout.brand)} className={(sticky ? "sticky top-0 z-[45] " : "") + "font-sans"}>
      <nav aria-label="Product navigation" className="border-b border-[color:var(--nav-divider)] bg-white">
        <div className="mx-auto flex h-12 max-w-[1400px] items-stretch px-2 sm:px-5">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
            className="flex shrink-0 items-center gap-2 pr-3 text-[13px] font-semibold text-white"
          >
            <span className="flex h-8 items-center gap-2 rounded-full px-3.5" style={{ background: "var(--nav-header)" }}>
              <span aria-hidden="true" className="flex flex-col gap-[3px]">
                <span className="block h-[2px] w-4 rounded bg-white" />
                <span className="block h-[2px] w-4 rounded bg-white" />
                <span className="block h-[2px] w-4 rounded bg-white" />
              </span>
            </span>
          </button>

          <div className="flex min-w-0 flex-1 items-stretch overflow-x-auto scrollbar-none">
            {shown.map((l, i) => (
              <Fragment key={l.id}>
                {i > 0 ? DIVIDER : null}
                <TopLink l={l} active={isActive(path, String(l.href || "/"))} size="top" />
              </Fragment>
            ))}
          </div>
        </div>
      </nav>

      <ExploreDrawer open={open} onClose={close} groups={groups} path={path} searchVisible={flags.showSearch} />
    </div>
  );
}

/** Categories bar: every admin-managed category, on every page including the homepage. */
export function ChromeTopicsNav({ className = "" }: { className?: string }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [chrome, setChrome] = useState<any>(null);
  const cats = useTopics();
  const layout = useNavLayout();
  useEffect(() => {
    void getChromeSettingsFn().then(setChrome).catch(() => null);
  }, []);
  if (chrome && chrome.show_categories_in_top === false) return null;

  const items: Item[] = uniqueLinks([
    { id: "home", label: "Home", href: "/" },
    ...cats.map((c) => ({ id: c.slug, label: c.label, href: `/section/${c.slug}` })),
  ]) as Item[];

  return (
    <nav className={"border-b border-[color:var(--nav-divider)] bg-white font-sans " + className} aria-label="Topics" style={brandStyle(layout.brand)}>
      <div className="mx-auto flex max-w-[1400px] items-stretch overflow-x-auto px-2 scrollbar-none sm:px-5">
        {items.map((l, i) => (
          <Fragment key={l.id}>
            {i > 0 ? DIVIDER : null}
            <TopLink l={l} active={isActive(path, String(l.href))} size="topics" />
          </Fragment>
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
        {uniqueLinks(links).map((l) => (
          <Link key={l.id} to={l.href} className="no-underline transition-colors hover:text-rose-700">
            {l.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
