/**
 * Professional role-specific sign-in — matches product login mockup:
 * white card, navy primary button "Sign in securely", field icons,
 * Remember me / Forgot password, social row, success banners.
 * No claret/red form chrome. Pathway only changes kicker + post-login dest.
 */
import { useEffect, useMemo, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { AUTH_PROVIDERS, authClient, signIn as oauthSignIn } from "@/lib/auth/client"
import { toServiceAuthEmail, normalizeHumanEmail } from "@/lib/auth/service-identity";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import type { ContributorKind } from "@/components/role-register-panel";
import { preferredRoleFor, ROLE_REGISTER_PATHS } from "@/components/role-register-panel";
import { navigateToResolvedDashboard } from "@/lib/auth/resolve-dashboard";

const LOGIN_COPY: Record<
  ContributorKind,
  { kicker: string; subtitle: string; afterLogin: string }
> = {
  author: {
    kicker: "Author · newsroom desk",
    subtitle: "Sign in to your author account and writing tools.",
    afterLogin: "/author/dashboard",
  },
  community_reporter: {
    kicker: "Community reporter",
    subtitle: "Sign in to submit tips and manage reporter work.",
    afterLogin: "/reporters/dashboard",
  },
  hope_contributor: {
    kicker: "Hope stories",
    subtitle: "Sign in to manage Hope submissions.",
    afterLogin: "/hope/dashboard",
  },
  heartbridge: {
    kicker: "Heartbridge",
    subtitle: "Sign in to your Heartbridge workspace.",
    afterLogin: "/heartbridge/dashboard",
  },
  soko_seller: {
    kicker: "SokoHub marketplace",
    subtitle: "Sign in to manage listings, orders, and seller tools.",
    afterLogin: "/classifieds/dashboard",
  },
  employer: {
    kicker: "CareerBridge · employers only",
    subtitle: "Sign in with your company employer account. Not the author or subscriber login.",
    afterLogin: "/employer/dashboard",
  },
  open_feed: {
    kicker: "Open Feed",
    subtitle: "Sign in to your creator dashboard, posts, and earnings tools.",
    afterLogin: "/open-feed/creator",
  },
  savings: {
    kicker: "Money Lockers",
    subtitle: "Sign in to your savings workspace.",
    afterLogin: "/savings",
  },
  career_seeker: {
    kicker: "Career seeker",
    subtitle: "Sign in to manage applications and CV tools.",
    afterLogin: "/seeker/dashboard",
  },
  business_connect: {
    kicker: "BizConnect",
    subtitle: "Sign in to manage your business listing.",
    afterLogin: "/directory/dashboard",
  },
  subscriber: {
    kicker: "LedgerlinePress",
    subtitle: "Access your personalised LedgerlinePress experience.",
    afterLogin: "/my-dashboard",
  },
  entertainment: {
    kicker: "Ledgerline Entertainment",
    subtitle: "Sign in to upload memes, videos and manage your creator dashboard.",
    afterLogin: "/entertainment/dashboard",
  },
  admin: {
    kicker: "Staff · newsroom desk",
    subtitle: "Sign in to the LedgerlinePress control desk. Staff and administrators only.",
    afterLogin: "/desk",
  },
  event_organizer: {
    kicker: "EventsHub · organizers",
    subtitle: "Sign in to manage events, tickets, attendees and payouts.",
    afterLogin: "/events/dashboard",
  },
};

type Mode = "login" | "forgot";

function keepPreviewToken(response: Response) {
  const token = response.headers.get("set-auth-token");
  if (token) {
    try {
      sessionStorage.setItem("ledgerline-auth.bearer-token", token);
    } catch {
      /* */
    }
  }
}

function useEnabledSocialProviders() {
  return useMemo(() => {
    const flag = (id: string, fallback = true) => {
      try {
        const v = localStorage.getItem(`ll-social-${id}`);
        if (v === "0" || v === "false") return false;
        if (v === "1" || v === "true") return true;
      } catch {
        /* */
      }
      return fallback;
    };
    const list = [
      ...AUTH_PROVIDERS.map((p) => ({ ...p, enabled: flag(p.providerId, true) })),
    ];
    // Prefer Google + Apple-style labels in UI when present; X as third
    const hasFb = list.some((p) => p.providerId === "facebook");
    if (!hasFb && flag("facebook", false)) {
      list.push({ providerId: "facebook", idp: "facebook", label: "Facebook", enabled: true });
    }
    return list.filter((p) => p.enabled !== false);
  }, []);
}

function destFor(kind: ContributorKind, postLogin: string) {
  if (kind === "employer") return "/employer/dashboard";
  if (kind === "admin") return "/desk";
  if (kind === "author") return "/author/dashboard";
  if (kind === "open_feed") return "/open-feed/creator";
  if (kind === "community_reporter") return "/reporters/dashboard";
  if (kind === "career_seeker") return "/seeker/dashboard";
  if (kind === "entertainment") return "/entertainment/dashboard";
  if (kind === "event_organizer") return "/events/dashboard";
  if (kind === "business_connect") return "/directory/dashboard";
  if (postLogin && postLogin.startsWith("/") && !postLogin.startsWith("//")) return postLogin;
  return "/my-dashboard";
}

export function RoleAuthPanel({
  kind,
  variant = "page",
  onRequestRegister,
}: {
  kind: ContributorKind;
  variant?: "page" | "modal";
  onRequestRegister?: () => void;
}) {
  const copy = LOGIN_COPY[kind];
  const { user, isPending } = useCurrentUserState();
  const loc = useRouterState({ select: (s) => s.location });
  const social = useEnabledSocialProviders();

  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [success, setSuccess] = useState("");

  const search = (loc.search || {}) as Record<string, unknown>;
  const justRegistered = search.registered === "1" || search.registered === 1 || search.registered === true;
  const linked = search.linked === "1" || search.linked === true;

  const redirectParam = typeof search.redirect === "string" ? String(search.redirect) : "";
  const postLogin =
    redirectParam.startsWith("/") && !redirectParam.startsWith("//")
      ? redirectParam
      : copy.afterLogin;

  const fallbackDest = destFor(kind, postLogin);
  const showSignedIn = !isPending && !!user && mode !== "forgot";
  useEffect(() => {
    if (!showSignedIn || typeof window === "undefined") return;
    try {
      // Pathway intent only; the real role decides the destination (staff always /desk).
      sessionStorage.setItem("ll-dash-warm", "1");
      sessionStorage.setItem("ll-preferred-role", preferredRoleFor(kind));
    } catch {
      /* */
    }
    void navigateToResolvedDashboard({
      preferredRole: preferredRoleFor(kind),
      fallbackPath: fallbackDest,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showSignedIn, kind, fallbackDest]);

  if (showSignedIn) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#f4f6f8] px-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">{copy.kicker}</p>
          <h1 className="mt-2 text-xl font-semibold text-slate-900">You’re signed in</h1>
          <p className="mt-2 text-sm text-slate-500">
            Taking you to your workspace.
          </p>
          <div className="mx-auto mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div className="h-full w-1/3 animate-pulse rounded-full bg-slate-900" />
          </div>
          <a href={fallbackDest} className="mt-4 inline-block text-sm font-semibold text-blue-700 underline">
            Continue to dashboard
          </a>
        </div>
      </div>
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");
    setSuccess("");
    setBusy(true);
    const fetchOptions = {
      onSuccess: (ctx: { response: Response }) => {
        void keepPreviewToken(ctx.response);
      },
    };

    if (mode === "forgot") {
      try {
        const human = normalizeHumanEmail(email);
        let scoped = human;
        try {
          scoped = toServiceAuthEmail(kind, human);
        } catch {
          /* */
        }
        let r: any = await authClient.forgetPassword({
          email: scoped,
          redirectTo: "/reset-password",
          fetchOptions,
        } as any);
        if (r?.error) {
          r = await authClient.forgetPassword({
            email: human,
            redirectTo: "/reset-password",
            fetchOptions,
          } as any);
        }
        if (r?.error) setError(r.error.message || "Could not send reset.");
        else setInfo("If that email exists, a reset link was sent.");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Reset failed.");
      } finally {
        setBusy(false);
      }
      return;
    }

    try {
      let authEmail: string;
      const humanEmail = normalizeHumanEmail(email);
      try {
        authEmail = toServiceAuthEmail(kind, humanEmail);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Enter a valid email address.");
        setBusy(false);
        return;
      }
      // Generic /login (reader pathway): a staff account with the same email must win
      // over a reader account, otherwise staff are routed through subscriber/author pages.
      let r: any = null;
      if (kind === "subscriber") {
        const staffTry: any = await authClient.signIn
          .email({ email: toServiceAuthEmail("admin", humanEmail), password, fetchOptions } as any)
          .catch(() => null);
        if (staffTry && !staffTry.error) r = staffTry;
      }
      // Primary: service-scoped account for this pathway.
      if (!r) {
        r = await authClient.signIn.email({ email: authEmail, password, fetchOptions } as any);
      }
      if (r?.error) {
        const legacy = await authClient.signIn
          .email({ email: humanEmail, password, fetchOptions } as any)
          .catch(() => null);
        if (legacy && !(legacy as any).error) {
          r = legacy;
          try {
            sessionStorage.setItem("ll-legacy-auth-email", "1");
          } catch {
            /* */
          }
        }
      }
      if (r?.error) {
        setError(r.error.message || "Sign in failed.");
        setBusy(false);
        return;
      }
      setSuccess(`Login successful.`);
      try {
        sessionStorage.setItem("ll-dash-warm", "1");
        sessionStorage.setItem("ll-preferred-role", preferredRoleFor(kind));
      } catch {
        /* */
      }
      // Destination from REAL profile role — founding/admin always /desk, never author hop
      if (kind === "admin") {
          try {
            sessionStorage.setItem("ll-preferred-role", "admin");
            sessionStorage.setItem("ll-post-login-redirect", "/desk");
          } catch { /* */ }
        }
        await navigateToResolvedDashboard({
        preferredRole: preferredRoleFor(kind),
        fallbackPath: destFor(kind, postLogin),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed.");
      setBusy(false);
    }
  }

  return (
    <div className={variant === "modal" ? "bg-transparent" : "min-h-[85vh] bg-[#eef1f4]"}>
      {/* Soft top band like mockup */}
      <div className={variant === "modal" ? "hidden" : "bg-gradient-to-b from-slate-800 to-slate-700 px-4 pb-16 pt-10 text-center text-white"}>
        <p className="text-2xl font-semibold tracking-tight sm:text-3xl">Welcome back.</p>
        <p className="mt-1 text-sm text-white/75">
          Sign in to continue to your LedgerlinePress account.
        </p>
      </div>

      <div className={variant === "modal" ? "relative mx-auto w-full max-w-md px-3 pb-4" : "relative mx-auto -mt-10 w-full max-w-md px-4 pb-12"}>
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-lg shadow-slate-200/60">
          <div className="px-6 pt-8 text-center sm:px-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
              {copy.kicker}
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
              {mode === "forgot" ? "Reset password" : "Sign in to your account"}
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              {mode === "forgot"
                ? "Enter your account email to receive a reset link."
                : copy.subtitle}
            </p>
          </div>

          <form className="space-y-4 px-6 py-6 sm:px-8" onSubmit={onSubmit}>
            {justRegistered ? (
              <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-900">
                {linked
                  ? "Pathway linked to your existing account. Sign in below to continue to your workspace."
                  : kind === "employer"
                    ? "Employer account created. Sign in below to open your CareerBridge hiring dashboard."
                    : "Account created successfully. Sign in below to open your dashboard."}
              </p>
            ) : null}
            {success ? (
              <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-900">
                {success}
              </p>
            ) : null}
            {error ? (
              <p
                className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800"
                role="alert"
              >
                {error}
              </p>
            ) : null}
            {info ? (
              <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-900">
                {info}
              </p>
            ) : null}

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">Email address</span>
              <div className="relative">
                <span
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  aria-hidden
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="M3 7l9 6 9-6" />
                  </svg>
                </span>
                <input
                  className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:ring-2 focus:ring-slate-900/10"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  autoComplete="email"
                  required
                />
              </div>
            </label>

            {mode === "login" ? (
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700">Password</span>
                <div className="relative">
                  <span
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    aria-hidden
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <rect x="5" y="11" width="14" height="10" rx="2" />
                      <path d="M8 11V8a4 4 0 018 0v3" />
                    </svg>
                  </span>
                  <input
                    className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:ring-2 focus:ring-slate-900/10"
                    type={showPw ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    onClick={() => setShowPw((v) => !v)}
                    aria-label={showPw ? "Hide password" : "Show password"}
                  >
                    {showPw ? "Hide" : (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </label>
            ) : null}

            {mode === "login" ? (
              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 text-slate-600">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  Remember me
                </label>
                <button
                  type="button"
                  className="font-medium text-blue-600 hover:underline"
                  onClick={() => {
                    setMode("forgot");
                    setError("");
                    setInfo("");
                  }}
                >
                  Forgot password?
                </button>
              </div>
            ) : null}

            <button
              type="submit"
              disabled={busy}
              className="flex h-12 w-full items-center justify-center rounded-xl bg-[#0f172a] text-[15px] font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-60"
            >
              {busy
                ? mode === "forgot"
                  ? "Sending…"
                  : "Signing in…"
                : mode === "forgot"
                  ? "Send reset link"
                  : "Sign in securely"}
            </button>

            {mode === "forgot" ? (
              <button
                type="button"
                className="w-full text-center text-sm font-medium text-slate-600 hover:underline"
                onClick={() => {
                  setMode("login");
                  setError("");
                  setInfo("");
                }}
              >
                Back to sign in
              </button>
            ) : null}
          </form>

          {mode === "login" && social.length > 0 ? (
            <div className="px-6 pb-1 sm:px-8">
              <div className="relative mb-4 text-center">
                <span className="absolute inset-x-0 top-1/2 h-px bg-slate-200" aria-hidden />
                <span className="relative bg-white px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Or continue with
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {social.slice(0, 4).map((p) => (
                  <button
                    key={p.providerId}
                    type="button"
                    className="flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-50"
                    onClick={() => {
                      void oauthSignIn(p.providerId, {
                        callbackURL: destFor(kind, postLogin),
                      }).catch((err: unknown) =>
                        setError(err instanceof Error ? err.message : "Social sign-in failed."),
                      );
                    }}
                  >
                    {p.label === "X" || p.providerId === "x" ? "X" : p.label}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="px-6 py-6 text-center sm:px-8">
            <p className="text-sm text-slate-600">
              Don&apos;t have an account?{" "}
              {onRequestRegister ? (
                <button
                  type="button"
                  className="font-semibold text-blue-600 hover:underline"
                  onClick={onRequestRegister}
                >
                  Create account
                </button>
              ) : (
                <Link
                  to={ROLE_REGISTER_PATHS[kind] || "/register"}
                  className="font-semibold text-blue-600 hover:underline"
                >
                  Create account
                </Link>
              )}
            </p>
            {kind === "employer" ? (
              <p className="mt-2 text-xs text-slate-400">
                Not hiring?{" "}
                <Link to="/login" className="underline">
                  Member sign in
                </Link>
              </p>
            ) : kind === "admin" ? (
              <p className="mt-2 text-xs text-slate-400">
                Not staff?{" "}
                <Link to="/login" className="underline">
                  Member sign in
                </Link>
              </p>
            ) : (
              <p className="mt-2 text-xs text-slate-400">
                <Link to="/login/employer" className="underline">
                  Employer sign in
                </Link>
                {" · "}
                <Link to="/login/admin" className="underline">
                  Staff sign in
                </Link>
                {" · "}
                <Link to="/login/author" className="underline">
                  Author sign in
                </Link>
              </p>
            )}
            <div className="mt-5 border-t border-slate-100 pt-4">
              <p className="flex items-center justify-center gap-1.5 text-[12px] text-slate-500">
                <span className="text-emerald-600" aria-hidden>
                  ✓
                </span>
                Your account security and privacy matter to us.
              </p>
              <p className="mt-2 text-[11px] text-slate-400">
                <Link to="/page/terms" className="hover:underline">
                  Terms of Service
                </Link>
                {" · "}
                <Link to="/page/privacy" className="hover:underline">
                  Privacy Policy
                </Link>
                {" · "}
                <Link to="/support" className="hover:underline">
                  Help Centre
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
