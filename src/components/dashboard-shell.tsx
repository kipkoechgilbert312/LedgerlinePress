/**
 * Shared shell for member/staff dashboards — Codecanyon Varient / Metronic look
 * aligned with AdminShell for professional consistency and fast first paint.
 * Light gray canvas, white cards, dark accent pills, optional left rail.
 * Instant paint via dashboard-cache on role pages.
 */
import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { DashboardLockBanner } from "@/components/dashboard-lock-banner";
export { DashboardLockBanner };

export type DashTab = { id: string; label: string; icon?: string };

export function DashboardShell({
  title,
  subtitle,
  backHref,
  backLabel = "Back",
  tabs,
  activeTab,
  onTab,
  actions,
  dashboardKey,
  children,
  brand = "Ledgerline",
  sidebarItems,
}: {
  title: string;
  subtitle?: string;
  backHref?: string;
  backLabel?: string;
  tabs?: DashTab[];
  activeTab?: string;
  onTab?: (id: string) => void;
  actions?: ReactNode;
  dashboardKey?: string;
  children: ReactNode;
  brand?: string;
  /** Optional left rail (Metronic-style) for parity with admin */
  sidebarItems?: { id: string; label: string; href?: string }[];
}) {
  const hasSidebar = sidebarItems && sidebarItems.length > 0;

  return (
    <div className="ll-role-dash min-h-[70vh] bg-[#f5f8fa] text-[#181c32]" style={{ contentVisibility: "auto" } as any}>
      <div
        className={
          hasSidebar
            ? "mx-auto flex max-w-7xl gap-0 px-0 pb-16 pt-0 sm:px-0"
            : "mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6"
        }
      >
        {hasSidebar ? (
          <aside
            className="hidden w-[220px] shrink-0 border-r border-[#eff2f5] bg-[#0b0c10] text-[#a1a5b7] lg:block"
            style={{ minHeight: "70vh" }}
          >
            <div className="flex items-center gap-2 px-4 pb-4 pt-6">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#7f1733] text-sm font-bold text-white">
                L
              </span>
              <span className="truncate text-sm font-bold tracking-tight text-[#f1f1f4]">
                {brand}
              </span>
            </div>
            <nav className="space-y-0.5 px-2 pb-6">
              {(sidebarItems ?? []).map((item) => {
                const on = activeTab === item.id;
                const inner = (
                  <span
                    className={
                      "flex w-full items-center rounded-lg px-3 py-2.5 text-xs font-semibold transition " +
                      (on
                        ? "bg-[#7f1733] text-white"
                        : "text-[#a1a5b7] hover:bg-white/5 hover:text-[#f1f1f4]")
                    }
                  >
                    {item.label}
                  </span>
                );
                if (item.href) {
                  return (
                    <Link key={item.id} to={item.href as any} className="block no-underline">
                      {inner}
                    </Link>
                  );
                }
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="w-full text-left"
                    onClick={() => onTab?.(item.id)}
                  >
                    {inner}
                  </button>
                );
              })}
            </nav>
          </aside>
        ) : null}

        <div className={hasSidebar ? "min-w-0 flex-1 px-4 pt-6 sm:px-6" : ""}>
          {dashboardKey ? <DashboardLockBanner dashboardKey={dashboardKey} /> : null}

          <header className="overflow-hidden rounded-xl border border-[#eff2f5] bg-white shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4 px-5 py-5 sm:px-6">
              <div className="min-w-0">
                {backHref ? (
                  <Link
                    to={backHref}
                    className="text-[11px] font-semibold uppercase tracking-wider text-[#7f1733] hover:underline"
                  >
                    ← {backLabel}
                  </Link>
                ) : null}
                <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#181c32] sm:text-[1.65rem]">
                  {title}
                </h1>
                {subtitle ? (
                  <p className="mt-1 max-w-xl text-sm leading-relaxed text-[#7e8299]">{subtitle}</p>
                ) : null}
              </div>
              {actions ? (
                <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
              ) : null}
            </div>

            {tabs && tabs.length > 0 ? (
              <nav
                className="flex gap-1 overflow-x-auto border-t border-[#eff2f5] bg-[#f9fafb] px-3 py-2 sm:px-5"
                aria-label="Dashboard sections"
              >
                {(tabs ?? []).map((t) => {
                  const on = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onTab?.(t.id)}
                      className={
                        "shrink-0 rounded-lg px-3.5 py-2 text-xs font-semibold transition " +
                        (on
                          ? "bg-[#7f1733] text-white shadow-sm"
                          : "bg-transparent text-[#7e8299] hover:bg-white hover:text-[#181c32]")
                      }
                    >
                      {t.label}
                    </button>
                  );
                })}
              </nav>
            ) : null}
          </header>

          <div className="mt-5 space-y-4">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function DashCard({
  title,
  description,
  children,
  className = "",
}: {
  title?: string;
  description?: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={
        "overflow-hidden rounded-xl border border-[#eff2f5] bg-white shadow-sm " + className
      }
    >
      {title || description ? (
        <div className="border-b border-[#eff2f5] px-5 py-4">
          {title ? <h2 className="text-base font-bold text-[#181c32]">{title}</h2> : null}
          {description ? (
            <p className="mt-0.5 text-sm text-[#7e8299]">{description}</p>
          ) : null}
        </div>
      ) : null}
      {children ? (
        <div className={"px-5 py-4 " + (title || description ? "" : "")}>{children}</div>
      ) : null}
    </section>
  );
}

export function DashStat({
  label,
  value,
  hint,
  tone = "default",
}: {
  label: string;
  value: string | number;
  hint?: string;
  tone?: "default" | "success" | "warn" | "info";
}) {
  const valueColor =
    tone === "success"
      ? "text-emerald-700"
      : tone === "warn"
        ? "text-amber-700"
        : tone === "info"
          ? "text-sky-700"
          : "text-[#7f1733]";
  return (
    <div className="rounded-xl border border-[#eff2f5] bg-white px-4 py-4 text-center shadow-sm">
      <p className="text-[10px] font-semibold uppercase tracking-widest text-[#a1a5b7]">{label}</p>
      <p className={"mt-1 text-2xl font-bold " + valueColor}>{value}</p>
      {hint ? <p className="mt-0.5 text-[11px] text-[#7e8299]">{hint}</p> : null}
    </div>
  );
}

/** Grid of stats — use for instant overview paint */
export function DashStatGrid({ children }: { children: ReactNode }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{children}</div>
  );
}
