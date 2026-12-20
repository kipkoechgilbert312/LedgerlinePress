/**
 * EventsHub Organizer — dedicated split-screen login & registration.
 * Isolated pathway: organizers only reach /events/dashboard.
 * Design: purple/indigo left brand panel + clean white form card (matches product mock).
 */
import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { authClient, previewAuthFetchOptions } from "@/lib/auth/client";
import { toServiceAuthEmail, normalizeHumanEmail, isServiceAuthEmail, serviceKeyFromAuthEmail } from "@/lib/auth/service-identity";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import {
  Mail,
  Lock,
  User,
  Phone,
  Building2,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

type Mode = "login" | "register" | "forgot";

const BRAND = {
  primary: "bg-indigo-600 hover:bg-indigo-700",
  primaryText: "text-indigo-600",
  gradient: "from-indigo-600 via-violet-600 to-purple-700",
};

function passwordStrength(pw: string): { score: number; label: string; color: string } {
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (pw.length >= 12) score += 1;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;
  if (score <= 1) return { score, label: "Weak", color: "bg-red-500" };
  if (score === 2) return { score, label: "Fair", color: "bg-amber-500" };
  if (score === 3) return { score, label: "Good", color: "bg-lime-500" };
  return { score, label: "Strong", color: "bg-emerald-500" };
}

export function EventHubAuthPanel({ initialMode = "login" }: { initialMode?: Mode }) {
    const { user, isPending } = useCurrentUserState();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [orgType, setOrgType] = useState<"individual" | "organization">("individual");
  const [orgName, setOrgName] = useState("");
  const [agree, setAgree] = useState(false);
  const [remember, setRemember] = useState(true);
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const strength = useMemo(() => passwordStrength(password), [password]);

  // Only auto-enter studio for EventsHub sessions. Never navigate during render.
  // Guard against redirect loops: only leave login/register pages, and only once.
  useEffect(() => {
    if (isPending || !user) return;
    if (typeof window === "undefined") return;
    const path = window.location.pathname || "";
    // Stay on dashboard / other pages; only auto-advance from auth screens.
    if (!path.startsWith("/login/events") && !path.startsWith("/register/events") && path !== "/login" && path !== "/register") {
      return;
    }
    const em = String((user as any)?.primaryEmail || (user as any)?.email || "");
    let preferred = "";
    try {
      preferred = (sessionStorage.getItem("ll-preferred-role") || "").toLowerCase();
    } catch { /* */ }
    const isEvents =
      preferred === "event_organizer" ||
      preferred === "organizer" ||
      preferred === "events" ||
      (isServiceAuthEmail(em) && serviceKeyFromAuthEmail(em) === "events");
    if (isEvents) {
      // Prevent repeated replaces in the same session
      try {
        if (sessionStorage.getItem("ll-events-redirecting") === "1") return;
        sessionStorage.setItem("ll-events-redirecting", "1");
      } catch { /* */ }
      window.location.replace("/events/dashboard");
    }
  }, [isPending, user?.id]);

  async function ensureOrganizerProfile(displayName: string) {
    try {
      try {
        sessionStorage.setItem("ll-preferred-role", "event_organizer");
        sessionStorage.setItem("ll-role-resolved", "event_organizer");
        sessionStorage.setItem("ll-post-login-redirect", "/events/dashboard");
      } catch { /* */ }
      const { ensureProfileFn } = await import("@/lib/news/api-functions");
      await ensureProfileFn({
        data: {
          referralCode: "",
          inviteCode: "",
          preferredRole: "event_organizer",
          phone: phone || undefined,
        },
      } as any);
    } catch {
      // Non-fatal — dashboard still loads; profile can be completed later
    }
  }

  async function onLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      const human = normalizeHumanEmail(email);
      const service = toServiceAuthEmail("event_organizer", human);
      const res = await authClient.signIn.email({
        email: service || human,
        password,
        rememberMe: remember,
        fetchOptions: {
          onSuccess: (ctx) => {
            const token = ctx.response.headers.get("set-auth-token");
            if (token) {
              try {
                sessionStorage.setItem("ledgerline-auth.bearer-token", token);
              } catch {
                /* */
              }
            }
          },
        },
      } as any);

      if ((res as any)?.error) {
        throw new Error((res as any).error.message || "Sign in failed");
      }

      await ensureOrganizerProfile(fullName || human.split("@")[0] || "Organizer");
      setSuccess("Welcome back — opening EventsHub…");
      window.location.replace("/events/dashboard");
    } catch (err: any) {
      setError(err?.message || "Could not sign in. Check email and password.");
    } finally {
      setBusy(false);
    }
  }

  async function onRegister(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!agree) {
      setError("Please accept the Terms and Conditions to continue.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (orgType === "organization" && !orgName.trim()) {
      setError("Please enter your organization name.");
      return;
    }
    setBusy(true);
    try {
      const human = normalizeHumanEmail(email);
      const service = toServiceAuthEmail("event_organizer", human);
      const name = fullName.trim() || human.split("@")[0] || "Organizer";

      const res = await authClient.signUp.email({
        email: service || human,
        password,
        name,
        fetchOptions: {
          onSuccess: (ctx) => {
            const token = ctx.response.headers.get("set-auth-token");
            if (token) {
              try {
                sessionStorage.setItem("ledgerline-auth.bearer-token", token);
              } catch {
                /* */
              }
            }
          },
        },
      } as any);

      if ((res as any)?.error) {
        throw new Error((res as any).error.message || "Registration failed");
      }

      await ensureOrganizerProfile(name);
      setSuccess("Registration successful — opening your EventsHub dashboard…");
      window.setTimeout(() => {
        window.location.replace("/events/dashboard");
      }, 400);
    } catch (err: any) {
      setError(err?.message || "Could not create account. Try a different email.");
    } finally {
      setBusy(false);
    }
  }

  async function onForgot(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      const human = normalizeHumanEmail(email);
      const service = toServiceAuthEmail("event_organizer", human);
      await authClient.forgetPassword({
        email: service,
        redirectTo: "/login/events",
      } as any);
      setSuccess("If an account exists, a reset link has been sent.");
    } catch (err: any) {
      setError(err?.message || "Could not start password reset.");
    } finally {
      setBusy(false);
    }
  }

  const inputBase =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pl-11 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20";

  return (
    <div className="flex min-h-screen bg-white">
      {/* Left brand panel */}
      <div
        className={
          "relative hidden w-[46%] flex-col justify-between overflow-hidden bg-gradient-to-br " +
          BRAND.gradient +
          " p-10 text-white lg:flex xl:w-[48%]"
        }
      >
        {/* Decorative orbs */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute bottom-10 right-0 h-96 w-96 rounded-full bg-purple-400/20 blur-3xl" />
          <div className="absolute left-1/3 top-1/2 h-40 w-40 rounded-full bg-white/5 blur-2xl" />
          {/* subtle dots */}
          <div
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.35) 1px, transparent 1px)",
              backgroundSize: "28px 28px",
            }}
          />
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 text-sm font-bold backdrop-blur">
              E
            </span>
            <span className="text-sm font-bold tracking-wide">EventsHub</span>
          </div>
        </div>

        <div className="relative z-10 max-w-md">
          <div className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" />
            Organizer studio
          </div>
          <h1 className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
            Bring your events to life
          </h1>
          <p className="mt-4 text-base leading-relaxed text-white/85">
            Create, promote and sell tickets with a professional studio built for Kenyan organizers.
            Manage attendees, payouts and analytics in one place.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-white/90">
            {[
              "Ticket categories, pricing & QR check-in",
              "Real-time sales and attendee lists",
              "M-Pesa & bank payouts",
              "Promotions, discount codes & analytics",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 text-xs text-white/60">
          © {new Date().getFullYear()} LedgerlinePress · EventsHub
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex flex-1 flex-col">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 lg:px-12">
          <Link to="/" className="text-sm font-semibold text-slate-600 hover:text-slate-900">
            ← LedgerlinePress
          </Link>
          <div className="flex items-center gap-2 text-sm">
            {mode === "login" ? (
              <>
                <span className="text-slate-500">Don&apos;t have an account?</span>
                <button
                  type="button"
                  onClick={() => {
                    setMode("register");
                    setError("");
                    setSuccess("");
                  }}
                  className="rounded-lg bg-slate-100 px-3 py-1.5 font-semibold text-slate-800 transition hover:bg-slate-200"
                >
                  Register →
                </button>
              </>
            ) : mode === "register" ? (
              <>
                <span className="text-slate-500">Already registered?</span>
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setError("");
                    setSuccess("");
                  }}
                  className="rounded-lg bg-slate-100 px-3 py-1.5 font-semibold text-slate-800 transition hover:bg-slate-200"
                >
                  Sign in →
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setMode("login")}
                className="font-semibold text-indigo-600 hover:underline"
              >
                ← Back to sign in
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center px-6 py-10 lg:px-12">
          <div className="w-full max-w-[400px]">
            <div className="mb-8 lg:hidden">
              <div className="mb-3 flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-xs font-bold text-white">
                  E
                </span>
                <span className="text-sm font-bold text-slate-900">EventsHub</span>
              </div>
              <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-indigo-700">EventsHub organizer</p>
              <h2 className="text-2xl font-bold text-slate-900">
                {mode === "login" ? "EventsHub sign in" : mode === "register" ? "Create EventsHub account" : "Reset EventsHub password"}
              </h2>
            </div>

            <div className="hidden lg:block">
              <p className="mb-2 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                <span className="flex h-5 w-5 items-center justify-center rounded-md bg-indigo-600 text-[10px] text-white">E</span>
                EventsHub · Organizer portal
              </p>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                {mode === "login"
                  ? "EventsHub organizer sign in"
                  : mode === "register"
                    ? "Create EventsHub organizer account"
                    : "Reset EventsHub password"}
              </h2>
              <p className="mt-1.5 text-sm text-slate-500">
                {mode === "login"
                  ? "This form is only for EventsHub organizers — not authors, readers or staff."
                  : mode === "register"
                    ? "Register an EventsHub organizer account. The same email can be used on other LedgerlinePress services separately."
                    : "We will email a secure reset link for your EventsHub organizer account only."}
              </p>
            </div>

            {error ? (
              <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                {error}
              </div>
            ) : null}
            {success ? (
              <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                {success}
              </div>
            ) : null}

            {mode === "login" ? (
              <form onSubmit={onLogin} className="mt-6 space-y-4">
                <div>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    EventsHub email
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      className={inputBase}
                      placeholder="you@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showPw ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      className={inputBase + " pr-11"}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      onClick={() => setShowPw((v) => !v)}
                      tabIndex={-1}
                    >
                      {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <label className="flex cursor-pointer items-center gap-2 text-slate-600">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                    />
                    Remember me
                  </label>
                  <button
                    type="button"
                    className="font-medium text-indigo-600 hover:underline"
                    onClick={() => {
                      setMode("forgot");
                      setError("");
                      setSuccess("");
                    }}
                  >
                    Forgot password?
                  </button>
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className={
                    "flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition disabled:opacity-60 " +
                    BRAND.primary
                  }
                >
                  {busy ? "Signing in…" : "Login"}
                  {!busy && <ArrowRight className="h-4 w-4" />}
                </button>
              </form>
            ) : null}

            {mode === "register" ? (
              <form onSubmit={onRegister} className="mt-6 space-y-4">
                <div>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Full name
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      className={inputBase}
                      placeholder="Jane Wanjiku"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Email address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      className={inputBase}
                      placeholder="you@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Phone (Kenya)
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="tel"
                      className={inputBase}
                      placeholder="+254 7XX XXX XXX"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Organizer type
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: "individual", label: "Individual" },
                        { id: "organization", label: "Organization" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setOrgType(opt.id)}
                        className={
                          "rounded-xl border px-3 py-2.5 text-sm font-semibold transition " +
                          (orgType === opt.id
                            ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                            : "border-slate-200 bg-white text-slate-600 hover:border-slate-300")
                        }
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
                {orgType === "organization" ? (
                  <div>
                    <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Organization name
                    </label>
                    <div className="relative">
                      <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        required
                        className={inputBase}
                        placeholder="Acme Events Ltd"
                        value={orgName}
                        onChange={(e) => setOrgName(e.target.value)}
                      />
                    </div>
                  </div>
                ) : null}
                <div>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showPw ? "text" : "password"}
                      required
                      autoComplete="new-password"
                      className={inputBase + " pr-11"}
                      placeholder="Min. 8 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      onClick={() => setShowPw((v) => !v)}
                      tabIndex={-1}
                    >
                      {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {password ? (
                    <div className="mt-2 flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={"h-full transition-all " + strength.color}
                          style={{ width: `${(strength.score / 5) * 100}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-medium text-slate-500">{strength.label}</span>
                    </div>
                  ) : null}
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Confirm password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showPw ? "text" : "password"}
                      required
                      autoComplete="new-password"
                      className={inputBase}
                      placeholder="Repeat password"
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                    />
                  </div>
                </div>
                <label className="flex cursor-pointer items-start gap-2.5 text-sm text-slate-600">
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    checked={agree}
                    onChange={(e) => setAgree(e.target.checked)}
                  />
                  <span>
                    I agree to the{" "}
                    <Link to="/terms" className="font-medium text-indigo-600 hover:underline">
                      Terms and Conditions
                    </Link>{" "}
                    and{" "}
                    <Link to="/privacy" className="font-medium text-indigo-600 hover:underline">
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </label>
                <button
                  type="submit"
                  disabled={busy}
                  className={
                    "flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition disabled:opacity-60 " +
                    BRAND.primary
                  }
                >
                  {busy ? "Creating account…" : "Create account"}
                  {!busy && <ArrowRight className="h-4 w-4" />}
                </button>
              </form>
            ) : null}

            {mode === "forgot" ? (
              <form onSubmit={onForgot} className="mt-6 space-y-4">
                <div>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      className={inputBase}
                      placeholder="you@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className={
                    "flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition disabled:opacity-60 " +
                    BRAND.primary
                  }
                >
                  {busy ? "Sending…" : "Send reset link"}
                </button>
              </form>
            ) : null}

            <p className="mt-8 text-center text-xs text-slate-400">
              Organizer accounts are separate from author, reader and staff logins.
              <br />
              You will only access the EventsHub studio.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
