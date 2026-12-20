/**
 * Premium Employer studio — collapsible sidebar, no public site chrome.
 */
import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { DashboardSignOutButton } from "@/lib/auth/gates";

export type EmployerTab =
  | "overview"
  | "company"
  | "jobs"
  | "applicants"
  | "kanban"
  | "screening"
  | "content"
  | "premium"
  | "reports"
  | "security";

const NAV: { id: EmployerTab; label: string; icon: string }[] = [
  { id: "overview", label: "Dashboard", icon: "▦" },
  { id: "company", label: "Company", icon: "🏢" },
  { id: "jobs", label: "Jobs", icon: "💼" },
  { id: "applicants", label: "Applicants", icon: "👥" },
  { id: "kanban", label: "Pipeline", icon: "▤" },
  { id: "screening", label: "Screening", icon: "☑" },
  { id: "content", label: "Career content", icon: "✎" },
  { id: "premium", label: "Premium", icon: "★" },
  { id: "reports", label: "Reports", icon: "◈" },
  { id: "security", label: "Security", icon: "🔒" },
];

export function EmployerStudioShell({
  active,
  onTab,
  children,
  companyName,
  logoUrl,
  premium,
  userLabel,
}: {
  active: EmployerTab;
  onTab: (t: EmployerTab) => void;
  children: ReactNode;
  companyName?: string;
  logoUrl?: string;
  premium?: boolean;
  userLabel?: string;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navBtn = (item: (typeof NAV)[0]) => (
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
          ? "bg-teal-500/25 font-semibold text-white"
          : "text-slate-300 hover:bg-white/5 hover:text-white")
      }
    >
      <span className="w-5 shrink-0 text-center text-xs opacity-90">{item.icon}</span>
      {!collapsed ? <span className="truncate">{item.label}</span> : null}
    </button>
  );

  return (
    <div className="fixed inset-0 z-[80] flex bg-[#f0f4f8]">
      {/* Desktop sidebar */}
      <aside
        className={
          "relative hidden shrink-0 flex-col bg-[#0b1c1a] text-slate-200 transition-all duration-200 md:flex " +
          (collapsed ? "w-[4.25rem]" : "w-60 lg:w-64")
        }
      >
        <div className="flex items-center gap-2 border-b border-white/10 px-3 py-4">
          {logoUrl ? (
            <img src={logoUrl} alt="" className="h-9 w-9 rounded-lg object-cover" />
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-600 text-sm font-bold text-white">
              {(companyName || "E").slice(0, 1).toUpperCase()}
            </div>
          )}
          {!collapsed ? (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">CareerBridge</p>
              <p className="truncate text-[10px] text-slate-400">Employer studio</p>
            </div>
          ) : null}
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 py-3">{NAV.map(navBtn)}</nav>

        <div className="border-t border-white/10 p-3">
          {!collapsed ? (
            <div className="mb-3 min-w-0">
              <p className="truncate text-sm font-semibold text-white">{companyName || "Company"}</p>
              <p className="text-[11px] text-slate-400">
                {premium ? "Employer Pro" : "Hiring workspace"}
                {userLabel ? ` · ${userLabel}` : ""}
              </p>
            </div>
          ) : null}
          <DashboardSignOutButton
            className={
              "w-full rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/15 " +
              (collapsed ? "px-2" : "")
            }
          />
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="mt-2 w-full rounded-lg px-2 py-1.5 text-[11px] text-slate-400 hover:bg-white/5 hover:text-white"
          >
            {collapsed ? "»" : "« Collapse"}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm md:hidden"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Menu"
            >
              ☰
            </button>
            <div>
              <p className="text-xs text-slate-500">Welcome,</p>
              <h1 className="text-lg font-bold text-slate-900 sm:text-xl">
                {companyName || "Employer"}
                {premium ? (
                  <span className="ml-2 inline-flex rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-800 ring-1 ring-teal-100">
                    Pro
                  </span>
                ) : null}
              </h1>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onTab("jobs")}
              className="rounded-full bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white"
            >
              + Post job
            </button>
            <button
              type="button"
              onClick={() => onTab("security")}
              className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
            >
              Security
            </button>
            <DashboardSignOutButton className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold" />
          </div>
        </header>

        {/* Mobile drawer */}
        {mobileOpen ? (
          <div className="border-b border-slate-200 bg-[#0b1c1a] px-2 py-2 md:hidden">
            <div className="flex gap-1 overflow-x-auto pb-1 [scrollbar-width:none]">
              {NAV.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onTab(item.id);
                    setMobileOpen(false);
                  }}
                  className={
                    "shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold " +
                    (active === item.id ? "bg-teal-600 text-white" : "bg-white/10 text-slate-200")
                  }
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="mt-2 px-1">
              <DashboardSignOutButton className="w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white" />
            </div>
          </div>
        ) : null}

        {/* Mobile chips when drawer closed */}
        <div className="flex gap-1 overflow-x-auto border-b border-slate-100 bg-white px-3 py-2 md:hidden [scrollbar-width:none]">
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onTab(item.id)}
              className={
                "shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold " +
                (active === item.id ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-600")
              }
            >
              {item.label}
            </button>
          ))}
        </div>

        <main className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
