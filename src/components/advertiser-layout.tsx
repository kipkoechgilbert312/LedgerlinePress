import { useEffect, useState, type ReactNode } from "react";
import { signOut } from "@/lib/auth/client";

/** Sidebar preference is kept in localStorage so it survives a page refresh. */
const PREF_KEY = "ll-advertiser-sidebar";

export const ADV_NAV: [string, string][] = [
  ["overview", "Overview"],
  ["campaigns", "Campaigns"],
  ["wallet", "Wallet"],
  ["billing", "Billing"],
  ["profile", "Business"],
  ["support", "Support"],
  ["analytics", "Analytics"],
  ["creatives", "Creatives"],
];

const PATHS: Record<string, ReactNode> = {
  overview: (<><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /></>),
  campaigns: (<><path d="M12 3 2 8l10 5 10-5-10-5Z" /><path d="m2 13 10 5 10-5" /></>),
  wallet: (<><path d="M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5h14" /><path d="M16 14h2" /></>),
  billing: (<><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /><path d="M6 15h4" /></>),
  profile: (<><path d="M3 21h18" /><path d="M5 21V7l7-4 7 4v14" /><path d="M9 10h.01M15 10h.01M9 14h.01M15 14h.01M10 21v-4h4v4" /></>),
  support: (<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />),
  analytics: (<><path d="M3 3v18h18" /><path d="M7 15v-4M12 15V8M17 15v-6" /></>),
  creatives: (<><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></>),
  plus: (<path d="M12 5v14M5 12h14" />),
  menu: (<path d="M3 6h18M3 12h18M3 18h18" />),
  close: (<path d="M18 6 6 18M6 6l12 12" />),
  chevronLeft: (<path d="m15 18-6-6 6-6" />),
  chevronRight: (<path d="m9 18 6-6-6-6" />),
  home: (<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V10Z" />),
  money: (<><path d="M12 2v20" /><path d="M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></>),
  eye: (<><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>),
  cursor: (<path d="M4 4l7 16 2.5-6.5L20 11 4 4Z" />),
};

/** Stroke icon used across the dashboard. */
export function AdvIcon({ name, size = 20 }: { name: string; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="adv-ico"
    >
      {PATHS[name]}
    </svg>
  );
}

type Bp = "desktop" | "tablet" | "mobile";

function useBreakpoint(): Bp {
  const [bp, setBp] = useState<Bp>("desktop");
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1024px)");
    const mid = window.matchMedia("(min-width: 768px)");
    const read = () => setBp(wide.matches ? "desktop" : mid.matches ? "tablet" : "mobile");
    read();
    wide.addEventListener("change", read);
    mid.addEventListener("change", read);
    return () => {
      wide.removeEventListener("change", read);
      mid.removeEventListener("change", read);
    };
  }, []);
  return bp;
}

/**
 * Advertiser dashboard frame.
 * Desktop: expanded sidebar by default, can collapse to an icon rail.
 * Tablet: collapsible sidebar (icon rail by default).
 * Mobile: sidebar hidden until the menu button is tapped, then a drawer.
 */
export function AdvertiserLayout({
  active,
  onNavigate,
  onNewCampaign,
  businessName,
  signedIn,
  title,
  subtitle,
  actions,
  children,
}: {
  active: string;
  onNavigate: (key: string) => void;
  onNewCampaign: () => void;
  businessName: string;
  signedIn: boolean;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const bp = useBreakpoint();
  const [collapsed, setCollapsed] = useState(false);
  const [ready, setReady] = useState(false);
  const [drawer, setDrawer] = useState(false);

  // Read the saved preference once the page is on the client. Without a saved
  // choice, the sidebar starts collapsed on tablets and expanded on desktops.
  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem(PREF_KEY);
    } catch {
      stored = null;
    }
    const tablet = window.matchMedia("(max-width: 1023.98px)").matches;
    setCollapsed(stored === "collapsed" ? true : stored === "expanded" ? false : tablet);
    // Enable the width transition on the next frame so the first paint does not animate.
    const id = window.requestAnimationFrame(() => setReady(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  // Close the drawer when the screen size changes.
  useEffect(() => {
    setDrawer(false);
  }, [bp]);

  // While the drawer is open: Escape closes it and the page behind does not scroll.
  useEffect(() => {
    if (!drawer) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawer(false);
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [drawer]);

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    try {
      window.localStorage.setItem(PREF_KEY, next ? "collapsed" : "expanded");
    } catch {
      /* storage unavailable: the choice lasts for this visit only */
    }
  };

  const iconOnly = bp !== "mobile" && collapsed;
  const go = (key: string) => {
    setDrawer(false);
    onNavigate(key);
  };
  const newCampaign = () => {
    setDrawer(false);
    onNewCampaign();
  };

  const sidebarClass = ["adv-side", iconOnly ? "is-collapsed" : "", drawer ? "is-open" : ""].filter(Boolean).join(" ");

  return (
    <div className="adv-root">
      <header className="adv-top">
        <button
          type="button"
          className="adv-icon-btn adv-menu-btn"
          aria-label="Open menu"
          aria-expanded={drawer}
          aria-controls="adv-sidebar"
          onClick={() => setDrawer(true)}
        >
          <AdvIcon name="menu" size={18} />
        </button>
        <a href="/advertiser" className="adv-top-brand">
          LedgerlinePress <span>Advertisers</span>
        </a>
        <div className="adv-top-right">
          <a href="/" className="adv-top-link hide-sm">View homepage</a>
          {signedIn ? (
            <button type="button" className="adv-top-link" onClick={() => void signOut("/login/advertiser")}>
              Sign out
            </button>
          ) : null}
        </div>
      </header>

      {drawer ? <div className="adv-scrim" aria-hidden="true" onClick={() => setDrawer(false)} /> : null}

      <div className="adv-frame">
        <aside
          id="adv-sidebar"
          className={sidebarClass}
          aria-label="Advertiser navigation"
          data-ready={ready ? "" : undefined}
        >
          <div className="adv-side-head">
            <div className="adv-brand">
              <span className="adv-brand-mark" aria-hidden="true">LP</span>
              <span className="adv-brand-text">Advertiser</span>
            </div>
            <button
              type="button"
              className="adv-icon-btn adv-collapse-btn"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-expanded={!collapsed}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={toggleCollapsed}
            >
              <AdvIcon name={collapsed ? "chevronRight" : "chevronLeft"} size={18} />
            </button>
            <button type="button" className="adv-icon-btn adv-close-btn" aria-label="Close menu" onClick={() => setDrawer(false)}>
              <AdvIcon name="close" size={18} />
            </button>
          </div>

          <div className="adv-side-cta">
            <button
              type="button"
              className="adv-btn adv-btn-new adv-tipped"
              data-label="New campaign"
              aria-label="New campaign"
              onClick={newCampaign}
            >
              <AdvIcon name="plus" size={18} />
              <span className="adv-lbl">New campaign</span>
            </button>
          </div>

          <nav aria-label="Advertiser dashboard" className="adv-nav">
            <ul className="adv-nav-list">
              {ADV_NAV.map(([key, label]) => (
                <li key={key}>
                  <button
                    type="button"
                    className="adv-nav-btn adv-tipped"
                    data-label={label}
                    aria-label={label}
                    aria-current={active === key ? "page" : undefined}
                    onClick={() => go(key)}
                  >
                    <AdvIcon name={key} />
                    <span className="adv-lbl">{label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div className="adv-side-foot">
            <p className="adv-foot-name" title={businessName}>{businessName || "Your business"}</p>
            <a href="/" className="adv-foot-link adv-tipped" data-label="View homepage" aria-label="View homepage">
              <AdvIcon name="home" />
              <span className="adv-lbl">View homepage</span>
            </a>
          </div>
        </aside>

        <main className="adv-main" id="adv-main">
          <header className="adv-page-head">
            <div className="adv-page-title">
              <h1 className="adv-title">{title}</h1>
              {subtitle ? <p className="adv-sub">{subtitle}</p> : null}
            </div>
            {actions ? <div className="adv-page-actions">{actions}</div> : null}
          </header>
          {children}
        </main>
      </div>
    </div>
  );
}
