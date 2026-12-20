import { getChromeSettingsFn } from "@/lib/news/nav-layout-function";
import { PresenceBeacon, ReturnVisitGoodie } from "@/components/keep-reading-engine";
import { useEffect, useState, type ReactNode } from "react";
import { IdleLogoutWatcher } from "@/components/idle-logout";
import { Link, useRouterState } from "@tanstack/react-router";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import type { Chrome } from "@/lib/news/types";
import { DEFAULT_CHROME, mergeChrome } from "@/lib/news/safe-chrome";
import { DEFAULT_CATEGORIES } from "@/lib/news/categories";
import { CookieBar } from "@/components/cookie-bar";
import { BreakingTicker } from "@/components/breaking-ticker";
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
]);

/** Account types for the header menu: label, sign-in route, register route. Plain links, so it works even before JavaScript loads. */
const ACCOUNT_TYPES: { label: string; login: string; register: string | null }[] = [
  { label: "Reader", login: "/login", register: "/register/reader" },
  { label: "Author", login: "/login/author", register: "/register/author" },
  { label: "Reporter", login: "/login/reporter", register: "/register/reporter" },
  { label: "Employer", login: "/login/employer", register: "/register/employer" },
  { label: "Job seeker", login: "/login/seeker", register: "/register/seeker" },
  { label: "Hope", login: "/login/hope", register: "/register/hope" },
  { label: "Wealth", login: "/login/savings", register: "/register/savings" },
  { label: "Business", login: "/login/business", register: "/register/business" },
  { label: "Entertainment", login: "/login/entertainment", register: "/register/entertainment" },
  { label: "EventsHub", login: "/login/events", register: "/register/events" },
  { label: "Affiliate", login: "/login/affiliate", register: "/register/affiliate" },
  { label: "Staff", login: "/login/admin", register: null },
];

function AccountTypeMenu() {
  return (
    <div className="flex items-center gap-2">
      <details className="relative">
        <summary className="cursor-pointer list-none rounded-full bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white sm:px-4 sm:text-sm">
          Sign in
        </summary>
        <div className="absolute right-0 z-[120] mt-2 max-h-[70vh] w-56 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
          <p className="px-2 pb-1 pt-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">Choose account type</p>
          {ACCOUNT_TYPES.map((t) => (
            <a key={t.label} href={t.login} className="block rounded-lg px-3 py-2 text-sm text-slate-800 hover:bg-slate-100">
              {t.label}
            </a>
          ))}
        </div>
      </details>
      <details className="relative hidden sm:block">
        <summary className="cursor-pointer list-none rounded-full border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-900 sm:px-4 sm:text-sm">
          Create account
        </summary>
        <div className="absolute right-0 z-[120] mt-2 max-h-[70vh] w-56 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
          <p className="px-2 pb-1 pt-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">Choose account type</p>
          {ACCOUNT_TYPES.filter((t) => t.register).map((t) => (
            <a key={t.label} href={t.register!} className="block rounded-lg px-3 py-2 text-sm text-slate-800 hover:bg-slate-100">
              {t.label}
            </a>
          ))}
        </div>
      </details>
    </div>
  );
}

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
    path.startsWith("/staff");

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
        <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/90">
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
                  className="h-9 w-9 rounded-lg object-contain sm:h-10 sm:w-10"
                  width={40}
                  height={40}
                />
              ) : (
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-sm font-bold text-white sm:h-10 sm:w-10">
                  L
                </span>
              )}
              <div className="min-w-0 hidden xs:block sm:block">
                {chrome.showSiteName !== false ? (
                  <span className="block font-serif text-base font-bold leading-tight text-claret sm:text-lg truncate">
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
              {/* Dashboard ONLY once a real session is confirmed; otherwise always Sign in / Register
                  (the old <SignedIn> rendered "Dashboard" while the session was still loading,
                  so signed-out visitors saw it and it led nowhere). */}
              {user ? (
                <a
                  href={(() => {
                    try {
                      const pref = (sessionStorage.getItem("ll-preferred-role") || "").toLowerCase();
                      if (pref === "event_organizer" || pref === "organizer" || pref === "events") {
                        return "/events/dashboard";
                      }
                      if (pref === "employer") return "/employer/dashboard";
                      if (pref === "author" || pref === "writer") return "/author/dashboard";
                      if (pref === "admin" || pref === "super_admin" || pref === "editor") return "/desk";
                    } catch { /* */ }
                    return "/my-dashboard";
                  })()}
                  className="rounded-full bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white sm:px-4 sm:text-sm"
                >
                  Dashboard
                </a>
              ) : (
                <AccountTypeMenu />
              )}
            </div>
          </div>

          {/* Primary category / product pills */}
          <nav
            className="mx-auto flex max-w-7xl gap-1.5 overflow-x-auto px-3 pb-2.5 sm:gap-2 sm:px-4 scrollbar-none"
            aria-label="Topics"
          >
            <Link
              to="/"
              className={
                "shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition " +
                (path === "/" ? "bg-claret text-white" : "bg-card text-ink border border-line hover:border-claret")
              }
            >
              For you
            </Link>
            <Link
              to="/discover"
              className={
                "shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition " +
                (path.startsWith("/discover")
                  ? "bg-slate-900 text-white"
                  : "bg-card text-ink border border-line hover:border-slate-900")
              }
            >
              Discover
            </Link>
            {/* Entertainment — memes, jokes, comedy clips (always visible, links to /entertainment) */}
            <Link
              to="/entertainment"
              className={
                "shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition " +
                (path.startsWith("/entertainment")
                  ? "bg-fuchsia-600 text-white"
                  : "bg-fuchsia-50 text-fuchsia-800 border border-fuchsia-200 hover:border-fuchsia-500")
              }
            >
              Entertainment
            </Link>
            <Link
              to="/hope"
              className={
                "shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition " +
                (path.startsWith("/hope") ? "bg-rose-700 text-white" : "bg-card text-ink border border-line hover:border-rose-700")
              }
            >
              Hope
            </Link>
            <Link
              to="/events"
              className={
                "shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition " +
                (path.startsWith("/events") || path.startsWith("/event") ? "bg-indigo-700 text-white" : "bg-card text-ink border border-line hover:border-indigo-700")
              }
            >
              Events
            </Link>
            <Link
              to="/directory"
              className={
                "shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition " +
                (path.startsWith("/directory") ? "bg-sky-700 text-white" : "bg-card text-ink border border-line hover:border-sky-700")
              }
            >
              BizConnect
            </Link>

            {categories
              .filter((section) => !/entertain/i.test(section.slug) && !/entertain/i.test(section.label))
              .map((section) => {
              const href = `/section/${section.slug}`;
              const active = path === href || path.startsWith(href + "/");
              return (
                <Link
                  key={section.slug}
                  to="/section/$category"
                  params={{ category: section.slug }}
                  className={
                    "shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition " +
                    (active ? "bg-claret text-white" : "bg-card text-ink border border-line hover:border-claret")
                  }
                >
                  {section.label}
                </Link>
              );
            })}
            <Link
              to="/reporters"
              className={
                "shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition " +
                (path.startsWith("/reporters") ? "bg-claret text-white" : "bg-card text-ink border border-line hover:border-claret")
              }
            >
              Community Reporters
            </Link>
            <Link
              to="/jobs"
              className={
                "shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition " +
                (path.startsWith("/jobs") ? "bg-claret text-white" : "bg-card text-ink border border-line hover:border-claret")
              }
            >
              Jobs
            </Link>
            <Link
              to="/recipes"
              className={
                "shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition " +
                (path.startsWith("/recipes") ? "bg-claret text-white" : "bg-card text-ink border border-line hover:border-claret")
              }
            >
              Recipes
            </Link>
          </nav>
        </header>

        <BreakingTicker />
        <UserNotificationsBanner />

        {/* Main content — full width container */}
        <main className="mx-auto w-full max-w-7xl px-3 sm:px-4">
          {children}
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
        {item("/", "Home", "⌂")}
        {item("/search", "Search", "⌕", "/search")}
        {item("/reporters", "Report", "◎", "/reporters")}
        {item("/entertainment", "Fun", "😂", "/entertainment")}
        {item("/jobs", "Jobs", "💼", "/jobs")}
        {item("/me", "Me", "☺", "/me")}
        {item("/account", "More", "☰", "/account")}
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
