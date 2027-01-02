import { EndlessFeed } from "@/components/endless-feed";
import { useIsReading, useRefreshContent } from "@/components/feed-refresh";
import { feedFor } from "@/lib/news/feed-rules";
import { AuthModalTrigger } from "@/components/auth-modal";
import { ChromeTopNav, ChromeTopicsNav, useChromeFlags, useNavLayout, brandStyle } from "@/components/chrome-nav";
import { getBottomNavFn } from "@/lib/news/bottom-nav-manager";
import { DEFAULT_BOTTOM_ITEMS, type BottomItem } from "@/lib/news/bottom-nav";
import { getChromeSettingsFn } from "@/lib/news/nav-layout-function";
import { PresenceBeacon, ReturnVisitGoodie } from "@/components/keep-reading-engine";
import { ReactNode, useEffect, useState } from "react";
import { IdleLogoutWatcher } from "@/components/idle-logout";
import { Link, useRouterState } from "@tanstack/react-router";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { getMySpaceRolesFn } from "@/lib/news/listing-ranked-function";
import { mySpaceTarget } from "@/lib/news/my-space";
import { SignedIn, SignedOut } from "@/lib/auth/gates";
import type { Chrome } from "@/lib/news/types";
import { DEFAULT_CHROME, mergeChrome } from "@/lib/news/safe-chrome";
import { DEFAULT_CATEGORIES } from "@/lib/news/categories";
import { dashboardPathForRole } from "@/lib/auth/resolve-dashboard";
import { CookieBar } from "@/components/cookie-bar";
import { ThemeToggle } from "@/components/theme-toggle";
import { SeoHead } from "@/components/seo-head";
import { CwvBeacon } from "@/components/cwv-beacon";
import { getPublisherBrandingFn } from "@/lib/news/api-functions";
import { UserNotificationsBanner } from "@/components/user-notifications";
import { categoryLabel } from "@/lib/news/format";

const DESK_ROLES = new Set([
  "author",
  "editor",
  "admin",
  "super_admin",
  "columnist",
  "specialist",
  "recipe_chef",
  "community_reporter",
  "accountant",
  "support",
  "technical",
  "marketer",
  "career_adviser",
  "football_analyst",
  "hope_contributor",
  "heartbridge",
]);

export function SiteFrame({
  chrome: chromeProp,
  today,
  children,
}: {
  chrome?: Chrome | null;
  today?: string;
  children: ReactNode;
}) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { user } = useCurrentUserState();
  const [profileRole, setProfileRole] = useState<string>("");
  const [chrome, setChrome] = useState<Chrome>(() => mergeChrome(chromeProp));

  // App shells (author studio, desk, any dashboard) — never show public site chrome
  const isAppShellPath =
    path.startsWith("/author") ||
    path.startsWith("/desk") ||
    path.includes("/dashboard") ||
    path.startsWith("/employer") ||
    path.startsWith("/seeker") ||
    path.startsWith("/staff") ||
    path === "/advertiser" ||
    path.startsWith("/advertiser/") ||
    path === "/login/advertiser" ||
    path === "/register/advertiser";

  useEffect(() => {
    if (!user?.id) {
      setProfileRole("");
      return;
    }
    try {
      const cached = sessionStorage.getItem("ll-role:" + user.id);
      if (cached) setProfileRole(cached);
    } catch { /* */ }
    void import("@/lib/news/api-functions")
      .then(({ ensureProfileFn }) =>
        ensureProfileFn({ data: { referralCode: "", inviteCode: "" } }),
      )
      .then((s) => {
        const role = String(s?.role || "");
        setProfileRole(role);
        try {
          sessionStorage.setItem("ll-role:" + user.id, role);
        } catch { /* */ }
      })
      .catch(() => setProfileRole(""));
  }, [user?.id]);

  // Dashboard link follows the resolved role (computed after mount: no storage reads during render).
  const [dashHref, setDashHref] = useState("/my-dashboard");
  useEffect(() => {
    let next = "/my-dashboard";
    try {
      const pref = (sessionStorage.getItem("ll-preferred-role") || "").toLowerCase();
      const cachedRole = user?.id ? sessionStorage.getItem("ll-role:" + user.id) || "" : "";
      const role = (profileRole || cachedRole || "").toLowerCase();
      const source = role || pref;
      if (source) {
        const path = dashboardPathForRole(source);
        next = path === "/earn" ? "/my-dashboard" : path;
      }
    } catch {
      /* */
    }
    setDashHref(next);
  }, [profileRole, user?.id]);

  // Keep in sync when parent provides chrome (e.g. homepage loader)
  useEffect(() => {
    if (chromeProp) setChrome((prev) => mergeChrome({ ...prev, ...chromeProp }));
  }, [chromeProp]);

  // When no chrome was passed, try to load public chrome settings so logo/name still appear
  useEffect(() => {
    if (chromeProp) return;
    void getChromeSettingsFn()
      .then((settings: any) => {
        if (!settings) return;
        setChrome((prev) => ({
          ...prev,
          siteName: settings.site_name || settings.siteName || prev.siteName,
          tagline: settings.tagline || prev.tagline,
          logoUrl: settings.logo_url || settings.logoUrl || prev.logoUrl,
          contactEmail: settings.contact_email || settings.contactEmail || prev.contactEmail,
          contactPhone: settings.contact_phone || settings.contactPhone || prev.contactPhone,
          showLogo: settings.show_logo !== false,
          showSiteName: settings.show_site_name !== false,
          showTagline: settings.show_tagline !== false,
        }));
      })
      .catch(() => {});
  }, [chromeProp]);

  const categories = chrome.categories?.length ? chrome.categories : DEFAULT_CATEGORIES;
  const navFlags = useChromeFlags();

  if (isAppShellPath) {
    return <>{children}</>;
  }


  return (
    <>
      <SeoHead />
      <CwvBeacon />
      <PresenceBeacon />
      <ReturnVisitGoodie />
      <IdleLogoutWatcher />

      <div className="min-h-screen bg-paper text-ink pb-16 sm:pb-0">
        <ChromeTopNav />
        {/* Top utility bar */}
        <div className="border-b border-line bg-card/80 text-[11px] text-mute">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-3 py-1.5 sm:px-4">
            <div className="flex items-center gap-2 truncate">

            </div>
            <div className="flex items-center gap-3 shrink-0">
              <ThemeToggle />

            </div>
          </div>
        </div>

        {/* Main header: logo + search + auth */}
        <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 shadow-sm shadow-slate-900/5 backdrop-blur supports-[backdrop-filter]:bg-white/90">
          <div className="mx-auto flex max-w-7xl items-center gap-3 px-3 py-2.5 sm:gap-4 sm:px-4">
            {/* Logo block */}
            <Link
              to="/"
              className="flex shrink-0 items-center gap-2.5 min-w-0"
              aria-label={chrome.siteName}
            >
              {chrome.showLogo !== false && chrome.logoUrl ? (
                <img
                  src={chrome.logoUrl}
                  alt=""
                  className="h-10 w-10 rounded-xl object-contain shadow-sm ring-1 ring-black/5 sm:h-11 sm:w-11"
                  width={44}
                  height={44}
                />
              ) : chrome.showLogo !== false ? (
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-rose-700 to-rose-950 text-sm font-bold text-white shadow-sm sm:h-11 sm:w-11">
                  L
                </span>
              ) : null}
              <div className="min-w-0 hidden xs:block sm:block">
                {chrome.showSiteName !== false ? (
                  <span className="block font-serif text-base font-bold leading-tight tracking-tight text-slate-900 sm:text-lg truncate">
                    {chrome.siteName || "Ledgerline"}
                  </span>
                ) : null}
                {chrome.showTagline !== false && chrome.tagline ? (
                  <span className="block text-[10px] leading-tight text-mute truncate max-w-[140px] sm:max-w-[180px]">
                    {chrome.tagline}
                  </span>
                ) : (
                  <span className="block text-[10px] leading-tight text-mute">Press. Community. Progress.</span>
                )}
              </div>
            </Link>

            {/* Search */}
            {navFlags.showSearch ? (
            <form action="/search" method="get" className="min-w-0 flex-1" role="search">
              <label className="sr-only" htmlFor="site-search">
                Search articles and stories
              </label>
              <div className="relative">
                <span
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mute text-sm"
                  aria-hidden
                >
                  ⌕
                </span>
                <input
                  id="site-search"
                  name="q"
                  type="search"
                  enterKeyHint="search"
                  autoComplete="off"
                  placeholder="Search articles & stories…"
                  className="h-10 w-full rounded-full border border-line bg-card py-2 pl-9 pr-3 text-sm outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-900/20"
                />
              </div>
            </form>
            ) : <div className="flex-1" />}

            {/* Auth / actions */}
            {navFlags.showAccount ? (
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <SignedOut>
                <AuthModalTrigger
                  mode="login"
                  kind="author"
                  className="rounded-full bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white sm:px-4 sm:text-sm"
                >
                  Sign in
                </AuthModalTrigger>
                <AuthModalTrigger
                  mode="register"
                  kind="author"
                  className="hidden rounded-full border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-900 sm:inline-flex sm:px-4 sm:text-sm"
                >
                  Register
                </AuthModalTrigger>
              </SignedOut>
              <SignedIn>
                {/* Public site: Dashboard only — Sign out lives inside each dashboard */}
                <a
                  href={dashHref}
                  className="rounded-full bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white sm:px-4 sm:text-sm"
                >
                  Dashboard
                </a>
              </SignedIn>
            </div>
            ) : null}
          </div>

          {/* Topics / categories — admin-managed via location "topics" (no hardcoded items) */}
          <ChromeTopicsNav />
        </header>

        <UserNotificationsBanner />

        {/* Main content — full width container */}
        <main className="mx-auto w-full max-w-7xl px-3 sm:px-4">
          {children}
          {feedFor(path).endless ? <EndlessFeed category={feedFor(path).category} /> : null}
        </main>

        {/* Site directory lives under /me — no homepage footer strip */}
        <CookieBar />
        {/* Public site: no secondary footer link strip (avoids duplicate legal/account rows). */}
        <MobileBottomNav />
      </div>
    </>
  );
}

function FooterLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="block text-slate-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:text-white"
    >
      {children}
    </Link>
  );
}

function SocialIconMark({ icon }: { icon: string }) {
  const key = (icon || "link").toLowerCase();
  const label: Record<string, string> = {
    x: "𝕏",
    twitter: "𝕏",
    facebook: "f",
    telegram: "✈",
    youtube: "▶",
    instagram: "◎",
    linkedin: "in",
    tiktok: "♪",
    whatsapp: "W",
    github: "⌥",
    threads: "@",
    discord: "D",
    link: "↗",
  };
  return (
    <span className="inline-flex h-4 w-4 items-center justify-center text-[10px] font-bold leading-none" aria-hidden>
      {label[key] || "↗"}
    </span>
  );
}

export function StoryMark({ category, title, tall }: { category: string; title: string; tall?: boolean }) {
  return (
    <div className={"flex flex-col justify-between bg-ink p-4 text-paper " + (tall ? "min-h-64" : "min-h-36")}>
      <p className="text-xs font-semibold tracking-widest text-brass uppercase">{categoryLabel(category)}</p>
      <p className="font-serif text-5xl leading-none">{title.slice(0, 1)}</p>
    </div>
  );
}

const GLYPHS: Record<string, any> = {
  home: <path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  space: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
  me: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></>,
  refresh: <><path d="M21 12a9 9 0 1 1-2.6-6.4" /><path d="M21 3v6h-6" /></>,
  bookmark: <path d="M6 3h12v18l-6-4-6 4z" />,
  bell: <><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z" /><path d="M10 21h4" /></>,
  briefcase: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5h6v2" /></>,
  book: <path d="M4 4h10a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z" />,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
  heart: <path d="M12 21s-7-4.5-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.5-9 9-9 9z" />,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  tag: <><path d="M3 12V3h9l9 9-9 9z" /><circle cx="7.5" cy="7.5" r="1.2" /></>,
  star: <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />,
};

function NavGlyph({ name }: { name: string }) {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      {GLYPHS[name] || GLYPHS.bookmark}
    </svg>
  );
}

let bottomCache: BottomItem[] | null = null;
/** The admin-managed items. Falls back to the defaults only if the list cannot be loaded. */
function useBottomItems(): BottomItem[] {
  const [items, setItems] = useState<BottomItem[]>(bottomCache || DEFAULT_BOTTOM_ITEMS);
  useEffect(() => {
    void getBottomNavFn()
      .then((r: any) => {
        if (Array.isArray(r)) {
          bottomCache = r;
          setItems(r);
        }
      })
      .catch(() => null);
  }, []);
  return items;
}

function MobileBottomNav() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { user, isPending } = useCurrentUserState();
  const [spaceRoles, setSpaceRoles] = useState<string[]>([]);
  const { busy, refresh } = useRefreshContent();
  const reading = useIsReading();
  const layout = useNavLayout();
  const items = useBottomItems();
  useEffect(() => {
    // Private: the signed-in owner's own roles, used only to choose the My Space destination.
    if (isPending || !user) {
      setSpaceRoles([]);
      return;
    }
    let cancelled = false;
    getMySpaceRolesFn()
      .then((r: any) => {
        if (!cancelled && Array.isArray(r)) setSpaceRoles(r.filter((x: unknown) => typeof x === "string"));
      })
      .catch(() => null);
    return () => {
      cancelled = true;
    };
  }, [user?.id, isPending]);
  if (
    path.startsWith("/author") ||
    path.startsWith("/desk") ||
    path.includes("/dashboard") ||
    path.startsWith("/employer") ||
    path.startsWith("/seeker")
  ) {
    return null;
  }
  if (!items.length) return null;

  const isOn = (href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(href + "/"));
  const tabClass = (on: boolean) =>
    "flex min-w-0 flex-col items-center gap-0.5 rounded-xl py-1 text-[11px] font-semibold tracking-tight transition-colors " +
    (on ? "text-[color:var(--nav-accent)]" : "text-[color:var(--nav-text)] opacity-60 hover:opacity-100");
  const pill = (on: boolean) => (on ? { background: "color-mix(in srgb, var(--nav-accent) 14%, transparent)" } : undefined);
  const canRefresh = reading && feedFor(path).canRefresh;

  const render = (it: BottomItem) => {
    if (it.kind === "menu") {
      return (
        <button key={it.id} type="button" onClick={() => window.dispatchEvent(new Event("ll:open-nav"))} aria-label={it.label} className={tabClass(false)}>
          <span className="flex h-8 w-14 items-center justify-center rounded-full"><NavGlyph name={it.icon} /></span>
          {it.label}
        </button>
      );
    }
    if (it.kind === "home" && canRefresh) {
      return (
        <button
          key={it.id}
          type="button"
          data-home-refresh
          onClick={() => void refresh()}
          disabled={busy}
          aria-label="Refresh page"
          className={tabClass(false) + " !text-[color:var(--nav-accent)] !opacity-100"}
        >
          <span className="flex h-8 w-14 items-center justify-center rounded-full" style={pill(true)}>
            <span className={busy ? "animate-spin" : ""}><NavGlyph name="refresh" /></span>
          </span>
          Refresh
        </button>
      );
    }
    const href = it.kind === "my_space" ? mySpaceTarget(spaceRoles) : it.href;
    const matchHref = it.kind === "my_space" ? "/my-space" : href;
    const on = isOn(matchHref);
    return (
      <Link key={it.id} to={href} className={tabClass(on)} aria-current={on ? "page" : undefined}>
        <span className="flex h-8 w-14 items-center justify-center rounded-full" style={pill(on)}>
          <NavGlyph name={it.icon} />
        </span>
        {it.label}
      </Link>
    );
  };

  return (
    <nav
      style={{ ...brandStyle(layout.brand), gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-[color:var(--nav-divider)] bg-white/95 font-sans shadow-[0_-8px_24px_-16px_rgba(16,26,44,0.25)] backdrop-blur supports-[backdrop-filter]:bg-white/90 sm:hidden"
      aria-label="Primary"
    >
      <div className="mx-auto grid max-w-lg gap-1 px-2 pb-[calc(env(safe-area-inset-bottom)+6px)] pt-1.5" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
        {items.map(render)}
      </div>
    </nav>
  );
}

export function Byline({
  author,
  handle,
  minutes,
  date,
  avatarUrl,
  authorAvatar,
  profileImage,
  showFollow,
  authorId,
}: {
  author: string;
  handle: string;
  minutes: number;
  date: string;
  avatarUrl?: string;
  /** Alias for avatarUrl — some loaders use authorAvatar */
  authorAvatar?: string;
  profileImage?: string;
  showFollow?: boolean;
  authorId?: string;
}) {
  const label = author || handle || "Author";
  const h = (handle || "").replace(/^@/, "");
  const profileHref = h ? `/writer/${encodeURIComponent(h)}` : "";
  const pic = avatarUrl || authorAvatar || profileImage || "";
  return (
    <div className="flex items-center gap-2 text-xs text-mute">
      {profileHref ? (
        <a href={profileHref} className="flex items-center gap-2 hover:opacity-90" title={`About ${label}`}>
          {pic ? (
            <img src={pic} alt="" className="h-8 w-8 rounded-full object-cover ring-1 ring-line" />
          ) : (
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-line text-[11px] font-bold text-ink">
              {(label || "?").slice(0, 1).toUpperCase()}
            </span>
          )}
          <span className="font-semibold text-ink underline-offset-2 hover:underline">{label}</span>
        </a>
      ) : (
        <>
          {pic ? (
            <img src={pic} alt="" className="h-8 w-8 rounded-full object-cover" />
          ) : (
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-line text-[11px] font-bold text-ink">
              {(label || "?").slice(0, 1).toUpperCase()}
            </span>
          )}
          <span className="font-semibold text-ink">{label}</span>
        </>
      )}
      {h ? (
        profileHref ? (
          <a href={profileHref} className="text-mute hover:text-claret">
            @{h}
          </a>
        ) : (
          <span>@{h}</span>
        )
      ) : null}
      {profileHref ? (
        <a href={profileHref} className="text-[11px] font-semibold text-claret hover:underline">
          View author
        </a>
      ) : null}
      <span>·</span>
      <span>{minutes} min</span>
      <span>·</span>
      <time dateTime={date}>{date}</time>
    </div>
  );
}
