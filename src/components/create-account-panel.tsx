/**
 * Primary public registration — matches LedgerlinePress create-account mockup.
 * Role selector for Reader, Author, Community Reporter, Hope, Heartbridge.
 * Employers use /register/employer (completely separate form).
 */
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { authClient, previewAuthFetchOptions } from "@/lib/auth/client";
import { toServiceAuthEmail, normalizeHumanEmail } from "@/lib/auth/service-identity";
import { btnClass, inputClass } from "@/components/ui";

type AccountType =
  | "subscriber"
  | "author"
  | "community_reporter"
  | "hope_contributor"
  | "heartbridge"
  | "employer"
  | "soko_seller"
  | "career_seeker"
  | "savings"
  | "business_connect"

const ACCOUNT_TYPES: {
  id: AccountType;
  title: string;
  blurb: string;
  icon: string;
  default?: boolean;
}[] = [
  { id: "subscriber", title: "Reader / Subscriber", blurb: "Read, comment, save stories and earn when programmes allow.", icon: "📖", default: true },
  { id: "author", title: "Author / Writer", blurb: "File stories and use the writing desk.", icon: "✍️" },
  { id: "community_reporter", title: "Community Reporter", blurb: "Local tips and field reports.", icon: "📡" },
  { id: "hope_contributor", title: "Hope Contributor", blurb: "Hope and recovery stories.", icon: "💜" },
  { id: "heartbridge", title: "HeartBridge", blurb: "Advice Corner and member introductions.", icon: "❤️" },
  { id: "employer", title: "Employer", blurb: "CareerBridge hiring and applicant tools.", icon: "🏢" },
  { id: "career_seeker", title: "Job seeker", blurb: "Apply for jobs and manage your CV.", icon: "💼" },
  { id: "soko_seller", title: "SokoHub seller", blurb: "List goods and manage marketplace orders.", icon: "🛒" },
  { id: "savings", title: "Wealth Builder", blurb: "Fixed-term wealth products and deposits.", icon: "💰" },
  { id: "business_connect", title: "Business Connect", blurb: "Business listings and connections.", icon: "🤝" },
];

export function CreateAccountPanel() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [accountType, setAccountType] = useState<AccountType>("subscriber");
  const [pitch, setPitch] = useState("");
  const [agreeTos, setAgreeTos] = useState(false);
  const [agreePrivacy, setAgreePrivacy] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [inviteCode, setInviteCode] = useState("");
  const [referralCode, setReferralCode] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const sp = new URLSearchParams(window.location.search);
      const inv = (sp.get("invite") || "").trim();
      const ref = (sp.get("ref") || "").trim();
      if (inv) {
        sessionStorage.setItem("ll-invite", inv);
        setInviteCode(inv);
      } else {
        const s = sessionStorage.getItem("ll-invite") || "";
        if (s) setInviteCode(s);
      }
      if (ref) {
        sessionStorage.setItem("ll-ref", ref);
        setReferralCode(ref);
      } else {
        const s = sessionStorage.getItem("ll-ref") || "";
        if (s) setReferralCode(s);
      }
    } catch {
      /* */
    }
  }, []);

  const needsPitch =
    accountType === "author" ||
    accountType === "community_reporter" ||
    accountType === "hope_contributor" ||
    accountType === "heartbridge";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!agreeTos || !agreePrivacy) {
      setError("Please accept the Terms of Service and Privacy Policy.");
      return;
    }
    if (password.length < 8) {
      setError("Use a password of at least 8 characters (12+ recommended).");
      return;
    }
    setBusy(true);
    try {
      const fetchOptions = previewAuthFetchOptions();
      const em = email.trim();
      const displayName = name.trim() || em.split("@")[0] || "Member";
      const preferredRole =
        accountType === "subscriber"
          ? "subscriber"
          : accountType === "author"
            ? "author"
            : accountType;

      let authEmail: string;
      try {
        authEmail = toServiceAuthEmail(accountType, normalizeHumanEmail(em));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Enter a valid email address.");
        setBusy(false);
        return;
      }

      const result = await authClient.signUp.email({
        email: authEmail,
        password,
        name: displayName,
        fetchOptions,
      });

      if (result.error) {
        const msg = String(result.error.message || "").toLowerCase();
        const emailTaken =
          /already|exist|registered|taken|unique|in use|USER_ALREADY|duplicate/i.test(msg);
        if (emailTaken) {
          setError(
            "An account with this email already exists for the selected service. Sign in to that service, or choose a different service pathway.",
          );
        } else {
          setError(result.error.message || "Could not create account.");
        }
        setBusy(false);
        return;
      }

      try {
        if (typeof sessionStorage !== "undefined" && pitch.trim()) {
          sessionStorage.setItem(`ll-pitch-${accountType}`, pitch.trim().slice(0, 2000));
        }
        const { ensureProfileFn } = await import("@/lib/news/api-functions");
        const ref =
          referralCode.trim() ||
          (typeof sessionStorage !== "undefined" ? sessionStorage.getItem("ll-ref") || "" : "");
        const invite =
          inviteCode.trim() ||
          (typeof sessionStorage !== "undefined" ? sessionStorage.getItem("ll-invite") || "" : "");
        try {
          if (ref) sessionStorage.setItem("ll-ref", ref);
          if (invite) sessionStorage.setItem("ll-invite", invite);
        } catch {
          /* */
        }
        await ensureProfileFn({
          data: {
            referralCode: ref,
            inviteCode: invite,
            preferredRole: preferredRole || undefined,
          },
        });
      } catch {
        /* profile may already exist */
      }

      setDone(true);
      const loginMap: Record<AccountType, string> = {
        subscriber: "/login",
        author: "/login/author",
        community_reporter: "/login/reporter",
        hope_contributor: "/login/hope",
        heartbridge: "/login/heartbridge",
        employer: "/login/employer",
        soko_seller: "/login/soko",
        career_seeker: "/login/seeker",
        savings: "/login/savings",
        business_connect: "/login/business",
      };
      const next = `${loginMap[accountType]}?registered=1`;
      try {
        await authClient.signOut();
        try { sessionStorage.removeItem("ledgerline-auth.bearer-token"); } catch { /* */ }
      } catch { /* */ }
      window.setTimeout(() => {
        window.location.href = next;
      }, 1100);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">LedgerlinePress</p>
        <h1 className="mt-2 font-serif text-2xl text-slate-900">Account created</h1>
        <p className="mt-2 text-sm text-slate-600">
          Next: sign in to open your dashboard. Taking you to sign-in…
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-lg">
      <div className="rounded-3xl border border-slate-200 bg-white px-6 py-8 shadow-sm sm:px-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-lg font-bold text-white">
            L
          </div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Create your account
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Your trusted destination for news, opportunities and community.
          </p>
        </div>

        <form className="space-y-5" onSubmit={onSubmit}>
          {error ? (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
              {error}
            </p>
          ) : null}

          <section>
            <h2 className="mb-3 text-sm font-semibold text-slate-900">Personal information</h2>
            <div className="space-y-3">
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-600">Full name</span>
                <input
                  className={inputClass + " h-11 w-full"}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  required
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-600">Email address</span>
                <input
                  className={inputClass + " h-11 w-full"}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  autoComplete="email"
                  required
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-600">Password</span>
                <div className="relative">
                  <input
                    className={inputClass + " h-11 w-full pr-12"}
                    type={showPw ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a strong password"
                    autoComplete="new-password"
                    required
                    minLength={8}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-500"
                    onClick={() => setShowPw((v) => !v)}
                  >
                    {showPw ? "Hide" : "Show"}
                  </button>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  Use a unique password of at least 12 characters.
                </p>
              </label>
            </div>
          </section>

          <section>
            <h2 className="mb-1 text-sm font-semibold text-slate-900">
              How would you like to use LedgerlinePress?
            </h2>
            <p className="mb-3 text-xs text-slate-500">
              Choose one pathway. Employers hire via a separate registration.
            </p>
            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Account type
              </label>
              <select
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 shadow-sm"
                value={accountType}
                onChange={(e) => setAccountType(e.target.value as AccountType)}
              >
                {ACCOUNT_TYPES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
              <p className="text-xs text-slate-500">
                {ACCOUNT_TYPES.find((x) => x.id === accountType)?.blurb}
              </p>
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Hiring a team?{" "}
              <Link to="/register/employer" className="font-semibold text-slate-900 underline">
                Register as an employer
              </Link>{" "}
              (separate form).
            </p>
          </section>

          {needsPitch ? (
            <section>
              <h2 className="mb-2 text-sm font-semibold text-slate-900">Additional information</h2>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-600">
                  Short application note (optional)
                </span>
                <textarea
                  className={inputClass + " min-h-[88px] w-full resize-y py-2"}
                  value={pitch}
                  onChange={(e) => setPitch(e.target.value)}
                  placeholder="Tell us about your experience or interests…"
                  maxLength={2000}
                />
              </label>
            </section>
          ) : null}

          <section className="space-y-2">
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="block text-xs font-medium text-slate-700">
            Invite code (optional)
            <input
              className={inputClass + " mt-1 font-mono"}
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value.trim())}
              placeholder="From an invite link"
              autoComplete="off"
            />
          </label>
          <label className="block text-xs font-medium text-slate-700">
            Referral code (optional)
            <input
              className={inputClass + " mt-1 font-mono"}
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value.trim())}
              placeholder="Friend referral"
              autoComplete="off"
            />
          </label>
        </div>

<label className="flex items-start gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                className="mt-1"
                checked={agreeTos}
                onChange={(e) => setAgreeTos(e.target.checked)}
              />
              <span>
                I agree to the{" "}
                <Link to="/page/terms" className="font-semibold underline">
                  Terms of Service
                </Link>
                .
              </span>
            </label>
            <label className="flex items-start gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                className="mt-1"
                checked={agreePrivacy}
                onChange={(e) => setAgreePrivacy(e.target.checked)}
              />
              <span>
                I have read and agree to the{" "}
                <Link to="/page/privacy" className="font-semibold underline">
                  Privacy Policy
                </Link>
                .
              </span>
            </label>
          </section>

          <button
            type="submit"
            disabled={busy}
            className={btnClass + " h-12 w-full rounded-xl bg-slate-900 text-base font-semibold"}
          >
            {busy ? "Creating account…" : "Create my account"}
          </button>

          <p className="text-center text-sm text-slate-600">
            Already registered?{" "}
            <Link to="/login" className="font-semibold text-slate-900 underline">
              Sign in
            </Link>
          </p>
          <p className="text-center text-[11px] leading-relaxed text-slate-400">
            By registering, you agree to receive essential account-related communications from
            LedgerlinePress. Marketing communications require separate consent.
          </p>
        </form>
      </div>
    </div>
  );
}
