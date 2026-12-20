import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { Navigate, useLocation } from "@tanstack/react-router";
import { AUTH_PROVIDERS, authEnabled, signIn, signOut } from "./client";
import { hasGateSessionMarker } from "./gate-session-marker";
import { resolveSignInGateState } from "./sign-in-gate";
import { useCurrentUser, useCurrentUserState } from "./use-current-user";
import { serviceKeyFromAuthEmail } from "./service-identity";

/** Affiliate sessions may only open affiliate pages; other services need a different sign-in. */
const AFFILIATE_SCOPE_PREFIXES = ["/affiliate", "/ref/", "/login/affiliate", "/register/affiliate"];

export function affiliateScopeBlocks(user: unknown, pathname: string): boolean {
  const email = String((user as any)?.primaryEmail || (user as any)?.email || "");
  if (!email || serviceKeyFromAuthEmail(email) !== "affiliate") return false;
  return !AFFILIATE_SCOPE_PREFIXES.some((p) => pathname.startsWith(p));
}

export function AffiliateScopeNotice() {
  return (
    <main className="flex min-h-[50vh] items-center justify-center bg-[#f5f8fa] px-4">
      <div className="w-full max-w-sm rounded-2xl border border-[#eff2f5] bg-white p-6 text-center shadow-sm">
        <p className="text-xs font-bold uppercase tracking-wider text-indigo-700">Affiliate account</p>
        <h1 className="mt-2 text-xl font-semibold text-slate-900">This page belongs to another service</h1>
        <p className="mt-2 text-sm text-slate-500">
          You are signed in to the Affiliate programme. Affiliate accounts open affiliate pages only. Sign out to use another LedgerlinePress service.
        </p>
        <div className="mt-4 flex flex-col gap-2">
          <a href="/affiliate/dashboard" className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white">Affiliate dashboard</a>
          <DashboardSignOutButton className="w-full" />
        </div>
      </div>
    </main>
  );
}


const subscribeToNothing = () => () => {};
const noGateSessionOnServer = () => false;

/** Where `RedirectToSignIn` sends signed-out visitors. */
export const SIGN_IN_PATH = "/login";

/**
 * Visible while the session is resolving — never a blank screen, and never a
 * dead end: if loading drags on, the card offers Reload / Sign in / Home.
 */
export function SessionLoading({ label = "Opening your dashboard…" }: { label?: string }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setSlow(true), 7000);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <main className="flex min-h-[50vh] items-center justify-center bg-[#f5f8fa] px-4">
      <div className="w-full max-w-sm rounded-2xl border border-[#eff2f5] bg-white p-6 text-center shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-widest text-claret">LedgerlinePress</p>
        <h1 className="mt-2 font-serif text-xl text-ink">{label}</h1>
        <div className="mx-auto mt-4 h-2 w-full overflow-hidden rounded-full bg-[#eff2f5]">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-claret" />
        </div>
        {slow ? (
          <div className="mt-4 text-sm text-slate-600">
            <p>This is taking longer than usual.</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                className="rounded-lg bg-claret px-3 py-1.5 text-xs font-semibold text-white"
                onClick={() => window.location.reload()}
              >
                Reload
              </button>
              <a href={SIGN_IN_PATH} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700">
                Sign in
              </a>
              <a href="/" className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700">
                Home
              </a>
            </div>
          </div>
        ) : null}
      </div>
    </main>
  );
}

/**
 * Render children only when signed in.
 * While the session is still loading, show a spinner (not a blank page).
 */
export function SignedIn({
  children,
  loading,
}: {
  children: ReactNode;
  loading?: ReactNode;
}) {
  const { user, isPending } = useCurrentUserState();
  const pathname = useLocation().pathname;
  if (user && affiliateScopeBlocks(user, pathname)) return <AffiliateScopeNotice />;
  // Pending: paint children immediately (dashboards use cache). Explicit loading prop still allowed.
  if (isPending) return <>{loading !== undefined ? loading : children}</>;
  return user ? <>{children}</> : null;
}

/**
 * Render children only once we KNOW the visitor is signed out.
 * Hidden while the session is still loading (avoids flash).
 */
export function SignedOut({ children }: { children: ReactNode }) {
  const { user, isPending } = useCurrentUserState();
  if (isPending || user) return null;
  return <>{children}</>;
}

export function RedirectToSignIn({
  to = SIGN_IN_PATH,
  search,
}: {
  to?: string;
  search?: Record<string, unknown>;
}) {
  return <Navigate to={to} search={search as any} />;
}

/**
 * Guard a dashboard/route: loading → redirect if signed out → children if signed in.
 * Prefer this over nesting SignedIn + SignedOut (which used to render a blank page).
 */
export function RequireAuth({
  children,
  loadingLabel = "Opening your dashboard…",
  redirectTo = SIGN_IN_PATH,
}: {
  children: ReactNode;
  loadingLabel?: string;
  redirectTo?: string;
}) {
  const { user, isPending } = useCurrentUserState();
  const pathname = useLocation().pathname;
  if (user && affiliateScopeBlocks(user, pathname)) return <AffiliateScopeNotice />;
  // Optimistic: if session is still resolving, render the dashboard shell immediately
  // (dashboards hydrate from cache). Only redirect once we know the visitor is signed out.
  if (!isPending && !user) {
    if (typeof window !== "undefined") {
      const path = window.location.pathname + window.location.search;
      try {
        sessionStorage.setItem("ll-post-login-redirect", path);
      } catch {
        /* */
      }
    }
    return <RedirectToSignIn to={redirectTo} />;
  }
  return <>{children}</>;
}

export function SignInGate({
  children,
  fallback,
}: {
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const { user, isPending } = useCurrentUserState();
  const state = resolveSignInGateState({ isPending, hasUser: user !== null });
  if (state === "pending") return <>{children}</>;
  if (state === "signed_in") return <>{children}</>;
  return <>{fallback ?? <SignInButtons />}</>;
}

export function SignInButtons() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      {AUTH_PROVIDERS.map((p) => (
        <button
          key={p.providerId}
          type="button"
          onClick={() => signIn(p.providerId, { callbackURL: "/" })}
          className="w-full cursor-pointer rounded-md border border-neutral-300 px-4 py-2 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
        >
          Continue with {p.label}
        </button>
      ))}
    </div>
  );
}

export function UserButton({ showSignOut = false }: { showSignOut?: boolean } = {}) {
  const user = useCurrentUser();
  const [signingOut, setSigningOut] = useState(false);
  const gateSession = useSyncExternalStore(
    subscribeToNothing,
    hasGateSessionMarker,
    noGateSessionOnServer,
  );
  if (!user) return null;
  const label = user.displayName ?? user.primaryEmail ?? "Account";
  return (
    <div className="flex items-center gap-2">
      <a
        href="/my-dashboard"
        className="flex items-center gap-2 rounded-full pr-1 transition hover:opacity-90"
        title="Open your dashboard"
        aria-label={`${label} — open dashboard`}
      >
        {user.profileImageUrl ? (
          <img src={user.profileImageUrl} alt="" className="h-8 w-8 rounded-full object-cover" />
        ) : (
          <span className="grid h-8 w-8 place-items-center rounded-full bg-black/10 text-sm font-medium dark:bg-white/20">
            {label.charAt(0).toUpperCase()}
          </span>
        )}
        <span className="text-sm font-medium hover:text-claret hover:underline underline-offset-4">
          {label}
        </span>
      </a>
      {showSignOut && authEnabled && !gateSession ? (
        <button
          type="button"
          disabled={signingOut}
          onClick={() => {
            setSigningOut(true);
            void signOut({ redirectTo: "/" } as any)
              .then(() => {
                try {
                  window.location.href = "/";
                } catch {
                  /* */
                }
              })
              .catch(() => setSigningOut(false));
          }}
          className="cursor-pointer text-sm underline-offset-4 opacity-70 hover:underline disabled:cursor-wait disabled:no-underline"
        >
          {signingOut ? "Signing out…" : "Sign out"}
        </button>
      ) : null}
    </div>
  );
}

/** Explicit sign-out for dashboards only — always returns to homepage. */
export function DashboardSignOutButton({ className = "" }: { className?: string }) {
  const [signingOut, setSigningOut] = useState(false);
  return (
    <button
      type="button"
      disabled={signingOut}
      className={
        className ||
        "cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
      }
      onClick={() => {
        setSigningOut(true);
        void signOut()
          .then(() => {
            try {
              sessionStorage.clear();
            } catch {
              /* */
            }
            window.location.href = "/";
          })
          .catch(() => {
            setSigningOut(false);
            window.location.href = "/";
          });
      }}
    >
      {signingOut ? "Signing out…" : "Sign out"}
    </button>
  );
}
