/**
 * Community Reporter Studio — collapsible sidebar, no public chrome.
 */
import { useState, type ReactNode } from "react";
import { DashboardSignOutButton } from "@/lib/auth/gates";

export type ReporterTab =
  | "overview"
  | "submit"
  | "submissions"
  | "feedback"
  | "earnings"
  | "withdraw"
  | "profile"
  | "guidelines";

const NAV: { id: ReporterTab; label: string; icon: string }[] = [
  { id: "overview", label: "Dashboard", icon: "▦" },
  { id: "submit", label: "Submit story", icon: "✎" },
  { id: "submissions", label: "My submissions", icon: "☰" },
  { id: "feedback", label: "Editorial feedback", icon: "💬" },
  { id: "earnings", label: "Earnings", icon: "◈" },
  { id: "withdraw", label: "Withdrawals", icon: "↓" },
  { id: "profile", label: "Profile", icon: "☺" },
  { id: "guidelines", label: "Handbook", icon: "📖" },
];

export function ReporterStudioShell({
  active,
  onTab,
  children,
  welcomeName,
  verified,
  statusLabel,
}: {
  active: ReporterTab;
  onTab: (t: ReporterTab) => void;
  children: ReactNode;
  welcomeName?: string;
  verified?: boolean;
  statusLabel?: string;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const btn = (item: (typeof NAV)[0]) => (
    <button
      key={item.id}
      type="button"
      title={item.label}
      onClick={() => {
        onTab(item.id);
        setMobileOpen(false);
      }}
      className={
        "flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm transition " +
        (active === item.id
          ? "bg-amber-500/25 font-semibold text-white"
          : "text-slate-300 hover:bg-white/5 hover:text-white")
      }
    >
      <span className="w-5 shrink-0 text-center text-xs">{item.icon}</span>
      {!collapsed ? <span className="truncate">{item.label}</span> : null}
    </button>
  );

  return (
    <div className="fixed inset-0 z-[80] flex bg-[#f4f6f9]">
      <aside
        className={
          "relative hidden shrink-0 flex-col bg-[#14110f] text-slate-200 transition-all duration-200 md:flex " +
          (collapsed ? "w-[4.25rem]" : "w-60 lg:w-64")
        }
      >
        <div className="border-b border-white/10 px-3 py-4">
          {!collapsed ? (
            <>
              <p className="font-serif text-lg font-semibold text-white">LedgerlinePress</p>
              <p className="text-[11px] text-slate-400">Community Reporter Studio</p>
            </>
          ) : (
            <p className="text-center text-sm font-bold text-amber-400">CR</p>
          )}
        </div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 py-3">{NAV.map(btn)}</nav>
        <div className="border-t border-white/10 p-3">
          {!collapsed ? (
            <div className="mb-3">
              <p className="truncate text-sm font-semibold text-white">{welcomeName || "Reporter"}</p>
              <p className="text-[11px] text-slate-400">
                {verified ? "Verified reporter" : statusLabel || "Pending verification"}
              </p>
            </div>
          ) : null}
          <DashboardSignOutButton className="w-full rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/15" />
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="mt-2 w-full rounded-lg px-2 py-1.5 text-[11px] text-slate-400 hover:bg-white/5 hover:text-white"
          >
            {collapsed ? "»" : "« Collapse"}
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm md:hidden"
              onClick={() => setMobileOpen((o) => !o)}
            >
              ☰
            </button>
            <div>
              <p className="text-xs text-slate-500">Welcome,</p>
              <h1 className="text-lg font-bold text-slate-900 sm:text-xl">
                {welcomeName || "Reporter"}
                {verified ? (
                  <span className="ml-2 inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 ring-1 ring-emerald-100">
                    ✓ Verified
                  </span>
                ) : (
                  <span className="ml-2 inline-flex rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-100">
                    {statusLabel || "Pending"}
                  </span>
                )}
              </h1>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onTab("submit")}
              className="rounded-full bg-amber-700 px-3 py-1.5 text-xs font-semibold text-white"
            >
              + Submit story
            </button>
            <DashboardSignOutButton className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold" />
          </div>
        </header>

        <div className="flex gap-1 overflow-x-auto border-b border-slate-100 bg-white px-3 py-2 md:hidden [scrollbar-width:none]">
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onTab(item.id)}
              className={
                "shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold " +
                (active === item.id ? "bg-amber-800 text-white" : "bg-slate-100 text-slate-600")
              }
            >
              {item.label}
            </button>
          ))}
        </div>

        {mobileOpen ? (
          <div className="border-b border-slate-200 bg-[#14110f] px-2 py-2 md:hidden">
            <DashboardSignOutButton className="w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white" />
          </div>
        ) : null}

        <main className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
