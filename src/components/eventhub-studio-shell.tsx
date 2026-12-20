/**
 * EventsHub Organizer Studio — premium sidebar shell.
 * Matches the requested sections: Overview, My Events, Tickets,
 * Bookings & Attendees, Revenue & Payouts, Promotion, Analytics, Settings.
 */
import { useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  CalendarDays,
  Ticket,
  Users,
  Wallet,
  Megaphone,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  PlusCircle,
  CreditCard,
  Banknote,
} from "lucide-react";
import { DashboardSignOutButton } from "@/lib/auth/gates";

export type EventTab =
  | "overview"
  | "listings"
  | "create"
  | "tickets"
  | "attendees"
  | "payments"
  | "earnings"
  | "withdrawals"
  | "promotions"
  | "analytics"
  | "profile"
  | "payout"
  | "exhibitors"
  | "vendors"
  | "sponsorship"
  | "certificates"
  | "services"
  | "subscriptions"
  | "merchandise"
  | "photos";

type NavItem = {
  id: EventTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  section: string;
};

const NAV: NavItem[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, section: "Main" },
  { id: "listings", label: "My Events", icon: CalendarDays, section: "Events" },
  { id: "create", label: "Create Event", icon: PlusCircle, section: "Events" },
  { id: "tickets", label: "Ticket Management", icon: Ticket, section: "Events" },
  { id: "attendees", label: "Bookings & Attendees", icon: Users, section: "Events" },
  { id: "exhibitors", label: "Exhibitors", icon: Users, section: "Marketplace" },
  { id: "vendors", label: "Vendors", icon: Users, section: "Marketplace" },
  { id: "sponsorship", label: "Sponsorship", icon: Megaphone, section: "Marketplace" },
  { id: "services", label: "Services", icon: Users, section: "Marketplace" },
  { id: "certificates", label: "Certificates", icon: Ticket, section: "Premium" },
  { id: "subscriptions", label: "Subscriptions", icon: CreditCard, section: "Premium" },
  { id: "merchandise", label: "Merchandise", icon: Wallet, section: "Premium" },
  { id: "photos", label: "Photo Sales", icon: BarChart3, section: "Premium" },
  { id: "earnings", label: "Revenue & Payouts", icon: Wallet, section: "Finance" },
  { id: "payments", label: "Payment History", icon: CreditCard, section: "Finance" },
  { id: "withdrawals", label: "Withdrawals", icon: Banknote, section: "Finance" },
  { id: "promotions", label: "Promotion", icon: Megaphone, section: "Growth" },
  { id: "analytics", label: "Analytics", icon: BarChart3, section: "Growth" },
  { id: "profile", label: "Organizer Profile", icon: Users, section: "Account" },
  { id: "payout", label: "Settings", icon: Settings, section: "Account" },
];

const SECTIONS = ["Main", "Events", "Marketplace", "Premium", "Finance", "Growth", "Account"];

export function EventHubStudioShell({
  active,
  onTab,
  children,
  welcomeName,
  activationBanner,
}: {
  active: EventTab;
  onTab: (t: EventTab) => void;
  children: ReactNode;
  welcomeName?: string;
  activationBanner?: ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const NavList = ({ mobile = false }: { mobile?: boolean }) => (
    <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
      {SECTIONS.map((section) => {
        const items = NAV.filter((n) => n.section === section);
        if (!items.length) return null;
        return (
          <div key={section}>
            {(!collapsed || mobile) && (
              <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                {section}
              </p>
            )}
            <div className="space-y-0.5">
              {items.map((item) => {
                const Icon = item.icon;
                const isActive = active === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={item.label}
                    onClick={() => {
                      onTab(item.id);
                      setMobileOpen(false);
                    }}
                    className={
                      "group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-all " +
                      (isActive
                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/25"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900")
                    }
                  >
                    <Icon
                      className={
                        "h-[18px] w-[18px] shrink-0 " +
                        (isActive ? "text-white" : "text-slate-400 group-hover:text-indigo-600")
                      }
                    />
                    {(!collapsed || mobile) && <span className="truncate">{item.label}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-[#f4f6f9] text-slate-900">
      {/* Desktop sidebar */}
      <aside
        className={
          "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-slate-200/80 bg-white transition-all duration-200 md:flex " +
          (collapsed ? "w-[72px]" : "w-[260px]")
        }
      >
        <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-sm font-bold text-white shadow-lg shadow-indigo-500/30">
            E
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-sm font-bold tracking-tight text-slate-900">EventsHub</p>
              <p className="truncate text-[11px] text-slate-400">Organizer Studio</p>
            </div>
          )}
        </div>

        <NavList />

        <div className="space-y-2 border-t border-slate-100 p-3">
          <DashboardSignOutButton className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-red-600" />
          <button
            type="button"
            className="flex w-full items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-medium text-slate-400 transition hover:text-slate-600"
            onClick={() => setCollapsed((c) => !c)}
          >
            {collapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
            {!collapsed && <span>Collapse</span>}
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile sidebar */}
      <aside
        className={
          "fixed bottom-0 left-0 top-0 z-50 flex w-[280px] flex-col bg-white shadow-2xl transition-transform duration-200 md:hidden " +
          (mobileOpen ? "translate-x-0" : "-translate-x-full")
        }
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-sm font-bold text-white">
              E
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">EventsHub</p>
              <p className="text-[11px] text-slate-400">Organizer Studio</p>
            </div>
          </div>
          <button
            type="button"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
            onClick={() => setMobileOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <NavList mobile />
        <div className="border-t border-slate-100 p-3">
          <DashboardSignOutButton className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700" />
        </div>
      </aside>

      {/* Main content */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 md:hidden"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                EventsHub / {NAV.find((n) => n.id === active)?.label || "Dashboard"}
              </p>
              <h1 className="text-lg font-bold tracking-tight text-slate-900">
                {welcomeName || "Organizer"}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <DashboardSignOutButton className="hidden rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 sm:inline-flex" />
          </div>
        </header>

        {activationBanner}

        {/* Mobile horizontal tabs */}
        <div className="flex gap-1.5 overflow-x-auto border-b border-slate-100 bg-white px-3 py-2 md:hidden">
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onTab(item.id)}
              className={
                "shrink-0 rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition " +
                (active === item.id
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200")
              }
            >
              {item.label}
            </button>
          ))}
        </div>

        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
