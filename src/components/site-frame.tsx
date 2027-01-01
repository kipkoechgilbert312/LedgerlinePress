import { EndlessFeed } from "@/components/endless-feed";
import { useIsReading, useRefreshContent } from "@/components/feed-refresh";
import { feedFor } from "@/lib/news/feed-rules";
import { AuthModalTrigger } from "@/components/auth-modal";
import { ChromeTopNav, ChromeTopicsNav } from "@/components/chrome-nav";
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

            {/* Auth / actions */}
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

function MobileBottomNav() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { user, isPending } = useCurrentUserState();
  const [spaceRoles, setSpaceRoles] = useState<string[]>([]);
  const { busy, refresh } = useRefreshContent();
  const reading = useIsReading();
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
  const item = (to: string, label: string, icon: string, match?: string) => {
    const active = match ? path.startsWith(match) : path === to;
    return (
      <Link
        to={to}
        className={
          "flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-semibold transition-colors " +
          (active ? "text-claret" : "text-mute")
        }
      >
        <span className="text-lg leading-none" aria-hidden>
          {icon}
        </span>
        {label}
      </Link>
    );
  };
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-line bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/90 sm:hidden"
      aria-label="Primary"
    >
      <div className="mx-auto flex max-w-lg items-stretch justify-between px-1 pb-[env(safe-area-inset-bottom)]">
        {/* Three stable destinations, plus one contextual My Space (decision 4). */}
        {reading && feedFor(path).canRefresh ? (
          <button type="button" data-home-refresh onClick={() => void refresh()} disabled={busy} aria-label="Refresh page"
            className="flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-semibold text-claret">
            <span className={"text-lg leading-none" + (busy ? " animate-spin" : "")} aria-hidden>↻</span>
            Refresh
          </button>
        ) : (
          item("/", "Home", "⌂")
        )}
        {item("/explore-services", "Explore", "☰", "/explore-services")}
        {item("/search", "Search", "⌕", "/search")}
        {item(mySpaceTarget(spaceRoles), "My Space", "◉", "/my-space")}
        {item("/me", "Me pages", "▤", "/me")}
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
