/**
 * Codecanyon Varient / Metronic-style admin shell.
 * Dark fixed sidebar, light content, sticky header, pill menu items.
 */
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, Search } from "lucide-react";
import { AdminIcon } from "@/components/admin-icons";
import { DashboardSignOutButton } from "@/lib/auth/gates";

export type AdminNavItem = {
  id: string;
  label: string;
  icon?: string;
  href?: string;
  badge?: string | number;
};

export type AdminNavGroup = {
  heading?: string;
  items: AdminNavItem[];
};

const SIDEBAR_KEY = "ll_aside_minimized";

export function AdminShell({
  brand = "Ledgerline",
  brandHref = "/desk",
  userLabel,
  userRole,
  groups,
  activeId,
  onNavigate,
  topRight,
  searchPlaceholder = "Search desk…",
  children,
}: {
  brand?: string;
  brandHref?: string;
  userLabel?: string;
  userRole?: string;
  groups: AdminNavGroup[];
  activeId?: string;
  onNavigate?: (id: string) => void;
  topRight?: ReactNode;
  searchPlaceholder?: string;
  children: ReactNode;
}) {
  const [minimized, setMinimized] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    try {
      setMinimized(localStorage.getItem(SIDEBAR_KEY) === "1");
    } catch {
      /* ignore */
    }
  }, []);

  function toggleMin() {
    setMinimized((m) => {
      const next = !m;
      try {
        localStorage.setItem(SIDEBAR_KEY, next ? "1" : "0");
      } catch {
        /* ignore */
      }
      return next;
    });
  }

  const widthClass = minimized ? "w-[78px]" : "w-[260px]";

  const currentGroup = groups.find((g) => g.items.some((it) => it.id === activeId));
  const currentItem = currentGroup?.items.find((it) => it.id === activeId);

  return (
    <div className="ll-admin min-h-screen bg-[#f5f8fa] text-[#181c32]">
      {/* Mobile overlay */}
      {mobileOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
        />
      ) : null}

      {/* Aside */}
      <aside
        className={
          "ll-admin-aside fixed bottom-0 left-0 top-0 z-50 flex flex-col text-[#a1a5b7] transition-all duration-200 " +
          widthClass +
          " " +
          (mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0")
        }
        style={{ backgroundColor: "#0b0c10" }}
      >
        <div className="flex items-center gap-3 px-5 pb-6 pt-7">
          <Link to={brandHref} className="flex min-w-0 items-center gap-3 no-underline">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#7f1733] text-sm font-bold text-white">
              L
            </span>
            {!minimized ? (
              <span className="truncate text-lg font-bold tracking-tight text-[#f1f1f4]">
                {brand}
              </span>
            ) : null}
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 pb-6">
          {groups.map((g, gi) => (
            <div key={gi} className="mb-4">
              {g.heading && !minimized ? (
                <div className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-[#565674]">
                  {g.heading}
                </div>
              ) : null}
              <ul className="space-y-0.5">
                {g.items.map((item) => {
                  const active = activeId === item.id;
                  const inner = (
                    <>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/5 text-slate-300 transition group-hover:bg-white/10 group-hover:text-white">
                        <AdminIcon name={item.label} fallback={item.icon} className="h-[17px] w-[17px]" />
                      </span>
                      {!minimized ? (
                        <span className="min-w-0 flex-1 truncate text-[13px] font-semibold">
                          {item.label}
                        </span>
                      ) : null}
                      {!minimized && item.badge != null && item.badge !== "" ? (
                        <span className="rounded-full bg-[#7f1733] px-1.5 py-0.5 text-[10px] font-bold text-white">
                          {item.badge}
                        </span>
                      ) : null}
                    </>
                  );
                  const cls =
                    "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 transition " +
                    (active
                      ? "bg-[#7f1733]/15 text-white"
                      : "text-[#a1a5b7] hover:bg-white/5 hover:text-[#f1f1f4]");
                  if (item.href && !onNavigate) {
                    return (
                      <li key={item.id}>
                        <Link to={item.href} className={cls} title={item.label}>
                          {inner}
                        </Link>
                      </li>
                    );
                  }
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        className={cls}
                        title={item.label}
                        onClick={() => {
                          onNavigate?.(item.id);
                          setMobileOpen(false);
                        }}
                      >
                        {inner}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="hidden border-t border-white/5 p-3 lg:block">
          <button
            type="button"
            onClick={toggleMin}
            className="flex w-full items-center justify-center gap-2 rounded-lg px-2 py-2 text-xs font-semibold text-[#565674] hover:bg-white/5 hover:text-[#f1f1f4]"
          >
            {minimized ? "»" : "« Collapse"}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div
        className={
          "flex min-h-screen flex-col transition-[padding] duration-200 " +
          (minimized ? "lg:pl-[78px]" : "lg:pl-[260px]")
        }
      >
        <header className="sticky top-0 z-30 border-b border-[#eff2f5] bg-white/95 backdrop-blur">
          <div className="flex h-14 items-center gap-3 px-4 sm:px-6">
            <button
              type="button"
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#f5f8fa] text-[#7e8299] transition hover:bg-[#eef2f6] lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="hidden h-9 w-9 items-center justify-center rounded-lg bg-[#f5f8fa] text-[#7e8299] transition hover:bg-[#eef2f6] lg:flex"
              onClick={toggleMin}
              aria-label="Toggle sidebar"
            >
              <Menu className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
            </button>
            <div className="relative hidden max-w-md flex-1 sm:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a1a5b7]" aria-hidden="true" />
              <input
                className="h-9 w-full rounded-lg border-0 bg-[#f5f8fa] px-3 text-sm text-[#181c32] outline-none ring-1 ring-transparent placeholder:text-[#a1a5b7] focus:bg-white focus:ring-[#7f1733]/30"
                placeholder={searchPlaceholder}
                type="search"
              />
            </div>
            <div className="ml-auto flex items-center gap-2">
              {topRight}
          <DashboardSignOutButton className="rounded-lg bg-[#f5f8fa] px-3 py-2 text-xs font-semibold text-[#7f1733]" />
              <div className="flex items-center gap-2 rounded-lg bg-[#f5f8fa] px-2.5 py-1.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#7f1733] text-xs font-bold text-white">
                  {(userLabel || "U").slice(0, 1).toUpperCase()}
                </span>
                <div className="hidden min-w-0 sm:block">
                  <div className="truncate text-xs font-semibold text-[#181c32]">
                    {userLabel || "User"}
                  </div>
                  {userRole ? (
                    <div className="truncate text-[10px] uppercase tracking-wide text-[#a1a5b7]">
                      {userRole.replace(/_/g, " ")}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1400px]">
            {currentItem ? (
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-[#eff2f5] pb-4">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#a1a5b7]">
                    {currentGroup?.heading || "Dashboard"}
                  </p>
                  <h1 className="mt-1 flex items-center gap-2.5 text-2xl font-bold tracking-tight text-[#181c32]">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#7f1733]/10 text-[#7f1733]">
                      <AdminIcon name={currentItem.label} fallback={currentItem.icon} className="h-[18px] w-[18px]" />
                    </span>
                    {currentItem.label}
                  </h1>
                </div>
              </div>
            ) : null}
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

/** Varient-style KPI / stat cards row */
export function AdminStatCards({
  items,
}: {
  items: {
    label: string;
    value: string | number;
    hint?: string;
    icon?: string;
    tone?: "primary" | "success" | "warning" | "info" | "danger";
  }[];
}) {
  const toneBg: Record<string, string> = {
    primary: "bg-[#7f1733]/10 text-[#7f1733]",
    success: "bg-emerald-50 text-emerald-600",
    warning: "bg-amber-50 text-amber-700",
    info: "bg-sky-50 text-sky-600",
    danger: "bg-red-50 text-red-600",
  };
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((it) => (
        <div
          key={it.label}
          className="rounded-xl border border-[#eff2f5] bg-white p-5 shadow-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-[#a1a5b7]">
                {it.label}
              </div>
              <div className="mt-2 text-2xl font-bold tracking-tight text-[#181c32]">
                {it.value}
              </div>
              {it.hint ? (
                <div className="mt-1 text-xs text-[#7e8299]">{it.hint}</div>
              ) : null}
            </div>
            <span
              className={
                "flex h-11 w-11 items-center justify-center rounded-xl text-lg " +
                (toneBg[it.tone || "primary"] || toneBg.primary)
              }
            >
              <AdminIcon name={it.label || ""} fallback={it.icon || "◈"} className="h-5 w-5" />
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

/** White content card matching Metronic card-flush */
export function AdminCard({
  title,
  toolbar,
  children,
  className = "",
}: {
  title?: string;
  toolbar?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={
        "overflow-hidden rounded-xl border border-[#eff2f5] bg-white shadow-sm " +
        className
      }
    >
      {title || toolbar ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eff2f5] px-5 py-4">
          {title ? (
            <h3 className="text-base font-bold text-[#181c32]">{title}</h3>
          ) : (
            <span />
          )}
          {toolbar}
        </div>
      ) : null}
      <div className="p-5">{children}</div>
    </div>
  );
}

/** Build default nav groups from a flat list of tab names (Desk). */
export function groupsFromTabs(
  tabs: string[],
  icons?: Record<string, string>,
): AdminNavGroup[] {
  const content = new Set([
    "Overview",
    "Stories",
    "Queue",
    "Comments",
    "Breaking",
    "Polls",
    "Magazine",
    "Graphics",
    "Editorial",
    "Jobs",
    "Recipes kitchen", "Sample CVs",]);
  const cms = new Set(["CMS", "Pages", "Typography"]);
  const products = new Set([
    "Entertainment",
    "Discovery",
    "Intelligence",
    "Employers",
    "Wealth / Savings",
    "Reader earn",
    "Community",
    "Services",
    "Competitions",
  ]);
  const money = new Set([
    "Earnings",
    "Payouts",
    "Payroll",
    "Rates",
    "Float",
    "Claims",
    "Advertising",
    "Affiliates",
    "Subscriptions",
    "Finance",    "Campaign approvals",
  ]);
  const people = new Set([
    "People",
    "Staff",
    "Contributors",
    "Support",
    "Messages",
    "Notifications",
    "Referrals",
    "My topics",
  ]);
  const growth = new Set(["Social networks", "Social", "Analytics", "Performance",
    "Ranking", "Activity",
  ]);
  const system = new Set([
    "Setup",
    "Settings",
    "Security",
    "System",
    "Super admin",
  ]);
  const account = new Set(["Profile"]);

  function pick(set: Set<string>) {
    return tabs
      .filter((t) => set.has(t))
      .map((t) => ({
        id: t,
        label: t === "CMS" ? "CMS & Me pages" : t,
        icon: icons?.[t] || defaultIcon(t),
      }));
  }

  const groups: AdminNavGroup[] = [];
  const buckets = [
    ["Content", content],
    ["CMS", cms],
    ["Products", products],
    ["Revenue", money],
    ["People", people],
    ["Growth", growth],
    ["System", system],
    ["Account", account],
  ] as const;

  const used = new Set<string>();
  for (const [heading, set] of buckets) {
    const items = pick(set as Set<string>);
    items.forEach((i) => used.add(i.id));
    if (items.length) groups.push({ heading, items });
  }
  const rest = tabs
    .filter((t) => !used.has(t))
    .map((t) => ({ id: t, label: t, icon: icons?.[t] || defaultIcon(t) }));
  if (rest.length) groups.push({ heading: "More", items: rest });
  return groups;
}

function defaultIcon(tab: string): string {
  const map: Record<string, string> = {
    Overview: "⌂",
    Stories: "✎",
    Queue: "☰",
    Comments: "💬",
    Breaking: "⚡",
    Polls: "📊",
    Magazine: "📰",
    Graphics: "🎨",
    Editorial: "📑",
    Pages: "📄",
    CMS: "🗂",
    Typography: "Aa",
    Jobs: "💼",
    Entertainment: "🎬",
    Discovery: "✧",
    Intelligence: "🧠",
    Employers: "🏛",
    "Wealth / Savings": "🏦",
    "Reader earn": "🪙",
    Community: "🕸",
    Services: "⚙",
    Competitions: "🏆",
    Earnings: "💰",
    Payouts: "↗",
    Payroll: "🧾",
    Rates: "%",
    Float: "⚖",
    Claims: "✓",
    Advertising: "📣",
    Affiliates: "🔗",
    Subscriptions: "★",
    People: "👤",
    Staff: "👥",
    Contributors: "✍",
    Support: "🎧",
    Messages: "✉",
    Notifications: "🔔",
    Referrals: "⤴",
    "My topics": "🏷",
    "Social networks": "◐",
    Social: "◈",
    Analytics: "📈",
    Performance: "⏱",
    Setup: "🛠",
    Settings: "⚙",
    Security: "🔒",
    System: "🖥",
    "Super admin": "◆",
    Profile: "☺",
  };
  return map[tab] || "•";
}

