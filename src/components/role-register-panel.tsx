/**
 * Account creation for all product pathways (contributors, sellers, employers, feed, savings).
 * Each pathway sets preferredRole so dashboards and earnings match the product.
 * Separate forms per role — never share a single author form across products.
 *
 * Author pathway uses a premium two-column editorial registration design
 * (Join our newsroom hero + clean field card) matching the product mockups.
 */
import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { authClient, previewAuthFetchOptions } from "@/lib/auth/client"
import { toServiceAuthEmail, normalizeHumanEmail, serviceKeyFor } from "@/lib/auth/service-identity";
import { areaClass, btnClass, Field, inputClass } from "@/components/ui";

export type ContributorKind =
  | "author"
  | "community_reporter"
  | "hope_contributor"
  | "heartbridge"
  | "soko_seller"
  | "employer"
  | "open_feed"
  | "savings"
  | "career_seeker"
  | "business_connect"
  | "subscriber"
  | "admin"
  | "entertainment"
  | "event_organizer";

const COPY: Record<
  ContributorKind,
  {
    title: string;
    kicker: string;
    blurb: string;
    dashboard: string;
    dashboardHref: string;
    loginHref: string;
    earnNote: string;
  }
> = {
  author: {
    title: "Author account",
    kicker: "Newsroom desk",
    blurb:
      "Create an author account to file stories, manage drafts, and use the writing desk. Approval may still be required before public bylines.",
    dashboard: "Author dashboard",
    dashboardHref: "/author/dashboard",
    loginHref: "/login/author",
    earnNote: "Earnings depend on published work and house rates enabled by LedgerlinePress admin.",
  },
  community_reporter: {
    title: "Community reporter",
    kicker: "Local coverage",
    blurb:
      "Register as a community reporter to submit local tips, county stories, and field reports through your reporter dashboard.",
    dashboard: "Reporter dashboard",
    dashboardHref: "/reporters/dashboard",
    loginHref: "/login/reporter",
    earnNote: "Rewards follow community reporter rules when the desk enables payouts.",
  },
  hope_contributor: {
    title: "Hope stories contributor",
    kicker: "Hope channel",
    blurb:
      "Register to share verified hope and recovery stories. Your Hope dashboard tracks submissions and guidelines.",
    dashboard: "Hope dashboard",
    dashboardHref: "/hope/dashboard",
    loginHref: "/login/hope",
    earnNote: "Hope monetization is optional and controlled in Hope settings.",
  },
  heartbridge: {
    title: "Heartbridge account",
    kicker: "Care & support",
    blurb:
      "Create a Heartbridge account for care stories, partner tools, and the Heartbridge dashboard.",
    dashboard: "Heartbridge dashboard",
    dashboardHref: "/heartbridge/dashboard",
    loginHref: "/login/heartbridge",
    earnNote: "Partner and campaign earnings follow Heartbridge programme rules.",
  },
  soko_seller: {
    title: "SokoHub seller account",
    kicker: "SokoHub marketplace",
    blurb:
      "Register as a SokoHub seller to list goods, manage orders, boost visibility, and track sales from your seller dashboard.",
    dashboard: "SokoHub dashboard",
    dashboardHref: "/classifieds/dashboard",
    loginHref: "/login/soko",
    earnNote: "Listing fees, boosts, and renewals use the payment methods enabled by admin.",
  },
  employer: {
    title: "Employer account",
    kicker: "CareerBridge hiring",
    blurb:
      "Register as an employer to post jobs, manage applicants, use branding packs, and access the employer dashboard.",
    dashboard: "Employer dashboard",
    dashboardHref: "/employer/dashboard",
    loginHref: "/login/employer",
    earnNote: "Premium job slots and branding packs are billed via enabled gateways (including STK Push).",
  },
  open_feed: {
    title: "Open Feed account",
    kicker: "Open Feed social",
    blurb:
      "Create an Open Feed account to post updates, manage your creator profile, and use community feed tools.",
    dashboard: "Open Feed creator dashboard",
    dashboardHref: "/open-feed/creator",
    loginHref: "/login/open-feed",
    earnNote: "Creator earnings follow eligible engagement and admin-configured programmes — never for visiting alone.",
  },
  savings: {
    title: "Money Lockers / Savings account",
    kicker: "Savings",
    blurb:
      "Register for Money Lockers to set savings goals, lock funds, and manage your savings workspace securely.",
    dashboard: "Savings dashboard",
    dashboardHref: "/savings",
    loginHref: "/login/savings",
    earnNote: "Deposits and related fees use the payment methods configured by admin.",
  },
  career_seeker: {
    title: "Career seeker account",
    kicker: "CareerBridge",
    blurb:
      "Register as a job seeker to build your CV, apply for roles, track applications, and use seeker tools.",
    dashboard: "Seeker dashboard",
    dashboardHref: "/seeker/dashboard",
    loginHref: "/login/seeker",
    earnNote: "Optional premium CV tools and boosts use admin-enabled payment methods.",
  },
  business_connect: {
    title: "BizConnect account",
    kicker: "Business directory",
    blurb:
      "Register to list your business, manage directory presence, and access BizConnect tools.",
    dashboard: "BizConnect workspace",
    dashboardHref: "/directory/dashboard",
    loginHref: "/login/business",
    earnNote: "Featured listings and directory boosts follow admin pricing.",
  },
  subscriber: {
    title: "Reader account",
    kicker: "Readers",
    blurb:
      "Create a free reader account to comment, save stories, follow topics, invite friends to read, and earn rewards when admin enables reader programmes.",
    dashboard: "Reader dashboard",
    dashboardHref: "/earn",
    loginHref: "/login",
    earnNote: "Invite and activity rewards follow rates set by LedgerlinePress admin under Reader earn.",
  },
  entertainment: {
    title: "Entertainment creator",
    kicker: "Memes & comedy",
    blurb:
      "Create a Ledgerline Entertainment account to upload memes, comedy videos and compete in challenges. Separate from author and other services.",
    dashboard: "Entertainment dashboard",
    dashboardHref: "/entertainment/dashboard",
    loginHref: "/login/entertainment",
    earnNote: "Creator earnings follow Entertainment monetisation rules set by admin.",
  },
  admin: {
    title: "Staff access",
    kicker: "Desk",
    blurb: "Staff and admin accounts are invited by an existing administrator.",
    dashboard: "Desk",
    dashboardHref: "/desk",
    loginHref: "/login/admin",
    earnNote: "",
  },
  event_organizer: {
    title: "EventsHub organizer",
    kicker: "Events & tickets",
    blurb:
      "Create and manage events, sell tickets, check in attendees, and receive payouts through the EventsHub organizer studio.",
    dashboard: "EventsHub studio",
    dashboardHref: "/events/dashboard",
    loginHref: "/login/events",
    earnNote: "Ticket revenue and withdrawals follow EventsHub payout settings.",
  }
};

/** Map UI pathway → profile role stored in ensureProfile */
export function preferredRoleFor(kind: ContributorKind): string {
  const map: Record<ContributorKind, string> = {
    author: "author",
    community_reporter: "community_reporter",
    hope_contributor: "hope_contributor",
    heartbridge: "heartbridge",
    soko_seller: "soko_seller",
    employer: "employer",
    open_feed: "open_feed",
    savings: "savings",
    career_seeker: "seeker",
    business_connect: "business",
    subscriber: "subscriber",
    admin: "admin",
    entertainment: "entertainment",
    event_organizer: "event_organizer",
  };
  return map[kind] || "author";
}

const AUTHOR_SPECIALIZATIONS = [
  "News & Current Affairs",
  "Business & Economy",
  "Sports",
  "Technology",
  "Politics",
  "Lifestyle & Culture",
  "Health & Science",
  "Opinion & Columns",
  "Investigative",
  "Community / Local",
  "Features & Longform",
  "Other",
];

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

function RoleRegisterPanelInner({
  kind,
  variant = "page",
  onRequestLogin,
}: {
  kind: ContributorKind;
  variant?: "page" | "modal";
  onRequestLogin?: () => void;
}) {
  const copy = COPY[kind];
  const isAuthor = kind === "author";

  const [legalName, setLegalName] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [pitch, setPitch] = useState("");
  const [countryCode, setCountryCode] = useState("KE");
  const [phone, setPhone] = useState("");
  // Invite / referral — autofilled from ?invite= and ?ref= (and sessionStorage)
  const [inviteCode, setInviteCode] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [agreeGuidelines, setAgreeGuidelines] = useState(false);
  const [enable2fa, setEnable2fa] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  // Capture invite + referral from URL into form + sessionStorage (same pattern as readers)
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
        const stored = sessionStorage.getItem("ll-invite") || "";
        if (stored) setInviteCode(stored);
      }
      if (ref) {
        sessionStorage.setItem("ll-ref", ref);
        setReferralCode(ref);
      } else {
        const stored = sessionStorage.getItem("ll-ref") || "";
        if (stored) setReferralCode(stored);
      }
    } catch {
      /* */
    }
  }, []);

  const strength = useMemo(() => passwordStrength(password), [password]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      setBusy(false);
      return;
    }
    if (password.length < 8) {
      setError("Use a password of at least 8 characters (12+ recommended).");
      setBusy(false);
      return;
    }
    if (isAuthor && !agreeGuidelines) {
      setError("Please agree to the author guidelines and publishing terms.");
      setBusy(false);
      return;
    }

    try {
      const fetchOptions = previewAuthFetchOptions();
      const em = normalizeHumanEmail(email);
      // Service-scoped Better Auth identity — same human email OK on other services.
      let authEmail: string;
      try {
        authEmail = toServiceAuthEmail(kind, em);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Enter a valid email address.");
        setBusy(false);
        return;
      }
      const displayName = isAuthor
        ? (authorName.trim() || legalName.trim() || em.split("@")[0] || "Author")
        : (name.trim() || em.split("@")[0] || "Member");

      const result = await authClient.signUp.email({
        email: authEmail,
        password,
        name: displayName,
        fetchOptions,
      });

      let linkedExisting = false;
      if (result.error) {
        const msg = String(result.error.message || "").toLowerCase();
        const emailTaken =
          /already|exist|registered|taken|unique|in use|USER_ALREADY|duplicate/i.test(msg) ||
          (/email/i.test(msg) && /exist|taken|use/i.test(msg));

        if (emailTaken) {
          // Duplicate ONLY within this service — never link other-service accounts.
          setError(
            `An account with this email already exists for this service. Sign in to your ${copy.title.toLowerCase()} instead, or use a different email for a second ${copy.title.toLowerCase()}.`,
          );
          setBusy(false);
          return;
        } else {
          setError(result.error.message || "Could not create account.");
          setBusy(false);
          return;
        }
      }

      try {
        if (typeof sessionStorage !== "undefined") {
          sessionStorage.setItem("ll-human-email", em);
          sessionStorage.setItem("ll-service-key", kind);
        }
      } catch {
        /* */
      }

      try {
        if (typeof sessionStorage !== "undefined") {
          if (pitch.trim()) sessionStorage.setItem(`ll-pitch-${kind}`, pitch.trim().slice(0, 2000));
          if (isAuthor && specialization) {
            sessionStorage.setItem("ll-author-specialization", specialization);
          }
          if (isAuthor && legalName.trim()) {
            sessionStorage.setItem("ll-legal-name", legalName.trim().slice(0, 120));
          }
          if (enable2fa) {
            sessionStorage.setItem("ll-prefer-2fa", "1");
          }
        }
        const { ensureProfileFn } = await import("@/lib/news/api-functions");
        // Prefer values from the form (autofilled from invite link); fall back to sessionStorage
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
            preferredRole: preferredRoleFor(kind),
            countryCode,
            phone,
          },
        });
      } catch {
        /* profile may already exist */
      }

      setDone(true);
      let requireVerify = false;
      try {
        const { getHome } = await import("@/lib/news/home-function");
        const home = await getHome();
        requireVerify = Boolean((home as any)?.chrome?.requireEmailVerify);
      } catch {
        /* */
      }
      // Employers always go to the dedicated employer login form after register
      // (never leave an auto-session that could land on the wrong desk).
      const next =
        kind === "employer"
          ? `${copy.loginHref}?registered=1${linkedExisting ? "&linked=1" : ""}`
          : requireVerify && !linkedExisting
            ? `/verify-email?email=${encodeURIComponent(em)}`
            : `${copy.loginHref}?registered=1${linkedExisting ? "&linked=1" : ""}`;
      try {
        await authClient.signOut();
        try {
          sessionStorage.removeItem("ledgerline-auth.bearer-token");
          if (kind === "employer") {
            sessionStorage.setItem("ll-preferred-role", "employer");
            sessionStorage.setItem("ll-employer-just-registered", "1");
          }
        } catch {
          /* */
        }
      } catch {
        /* */
      }
      window.setTimeout(() => {
        window.location.assign(next);
      }, kind === "employer" ? 600 : 800);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    const isEmployer = kind === "employer";
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-line bg-card p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-2xl text-emerald-600">
          ✓
        </div>
        <p className="text-xs font-semibold uppercase tracking-wider text-claret">{copy.kicker}</p>
        <h1 className="mt-2 font-serif text-2xl text-ink">Account created successfully</h1>
        <p className="mt-2 text-sm text-mute">
          {isEmployer
            ? "Your employer account is ready. Sign in on the employer login form to open your hiring dashboard."
            : `Your ${copy.title.toLowerCase()} is ready. Next: verify your email if required, then sign in to open your ${copy.dashboard}.`}
        </p>
        <p className="mt-4 text-xs font-medium text-ink/70">Redirecting you to sign-in…</p>
        {isEmployer ? (
          <a
            href={copy.loginHref + "?registered=1"}
            className="mt-4 inline-flex h-11 items-center justify-center rounded-xl bg-teal-700 px-5 text-sm font-semibold text-white"
          >
            Continue to Employer sign in
          </a>
        ) : null}
      </div>
    );
  }

  /* ───────────── Premium author registration (matches product mockups) ───────────── */
  if (isAuthor) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
        {/* Hero card */}
        <div className="mb-8 overflow-hidden rounded-2xl bg-[#0f172a] text-white shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500 text-lg font-bold text-[#0f172a]">
                L
              </div>
              <div>
                <p className="text-sm font-semibold tracking-wide">LEDGERLINEPRESS</p>
                <p className="text-[11px] uppercase tracking-[0.14em] text-white/60">
                  Press · Community · Progress
                </p>
              </div>
            </div>
            <span className="rounded-full border border-amber-400/40 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-300">
              Author portal
            </span>
          </div>
          <div className="px-6 py-8 sm:px-10 sm:py-10">
            <h1 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
              Join our newsroom.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
              Create your professional author account and become part of a growing publishing
              community.
            </p>
            <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/55">
              <span className="inline-flex items-center gap-1.5">
                <span className="text-emerald-400">✓</span> Secure registration
              </span>
              <span className="text-white/30">·</span>
              <span>Editorial standards</span>
              <span className="text-white/30">·</span>
              <span>Professional publishing</span>
            </p>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_1.15fr] lg:items-start">
          {/* Left: benefits */}
          <div className="space-y-5">
            <h2 className="font-serif text-2xl font-semibold text-ink">Create your author account</h2>
            <p className="text-sm leading-relaxed text-mute">
              Complete your details to register as an author. Approval may still be required before
              public bylines appear.
            </p>
            <ul className="space-y-3 text-sm text-ink/90">
              <li className="flex gap-2.5">
                <span className="mt-0.5 text-claret">✓</span>
                <span>Dedicated dashboard after sign-in for drafts, stories and earnings</span>
              </li>
              <li className="flex gap-2.5">
                <span className="mt-0.5 text-claret">✓</span>
                <span>{copy.earnNote}</span>
              </li>
              <li className="flex gap-2.5">
                <span className="mt-0.5 text-claret">✓</span>
                <span>Separate register &amp; login forms per product pathway</span>
              </li>
            </ul>
            <p className="text-sm text-mute">
              Already registered for this pathway?{" "}
              {onRequestLogin ? (
                <button type="button" className="font-semibold text-claret hover:underline" onClick={onRequestLogin}>
                  Sign in
                </button>
              ) : (
                <Link to={copy.loginHref as any} className="font-semibold text-claret hover:underline">
                  Sign in
                </Link>
              )}
              {" · "}
              <Link to="/register" className="font-semibold text-claret hover:underline">
                All pathways
              </Link>
            </p>
          </div>

          {/* Right: form card */}
          <form
            onSubmit={onSubmit}
            className="space-y-5 rounded-2xl border border-line bg-card p-6 shadow-sm sm:p-8"
          >
            {error ? (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
                {error}
              </p>
            ) : null}

            <Field label="Full legal name">
              <input
                className={inputClass + " h-11 rounded-lg"}
                value={legalName}
                onChange={(e) => setLegalName(e.target.value)}
                autoComplete="name"
                placeholder="Enter your full name"
                required
              />
            </Field>

            <Field label="Professional author name">
              <input
                className={inputClass + " h-11 rounded-lg"}
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                autoComplete="nickname"
                placeholder="Name displayed on published articles"
                required
              />
            </Field>

            <Field label="Email address">
              <input
                className={inputClass + " h-11 rounded-lg"}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                placeholder="you@example.com"
                required
              />
            </Field>

            <Field label="Professional specialization">
              <select
                className={inputClass + " h-11 rounded-lg"}
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                required
              >
                <option value="">Select your writing category</option>
                {AUTHOR_SPECIALIZATIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </Field>

            {/* Account security */}
            <div className="rounded-xl border border-line/80 bg-muted/20 p-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-mute">
                Account security
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Password">
                  <div className="relative">
                    <input
                      className={inputClass + " h-11 rounded-lg pr-16"}
                      type={showPw ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="new-password"
                      placeholder="Create password"
                      minLength={8}
                      required
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-mute hover:text-ink"
                      onClick={() => setShowPw((v) => !v)}
                    >
                      {showPw ? "Hide" : "Show"}
                    </button>
                  </div>
                </Field>
                <Field label="Confirm password">
                  <input
                    className={inputClass + " h-11 rounded-lg"}
                    type={showPw ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    placeholder="Repeat password"
                    minLength={8}
                    required
                  />
                </Field>
              </div>

              {/* Password strength */}
              {password ? (
                <div className="mt-3">
                  <div className="mb-1 flex items-center justify-between text-[11px]">
                    <span className="text-mute">Password strength</span>
                    <span className="font-medium text-ink">{strength.label}</span>
                  </div>
                  <div className="flex h-1.5 gap-1">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div
                        key={i}
                        className={`flex-1 rounded-full transition-colors ${
                          i <= strength.score ? strength.color : "bg-line"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-1.5 text-[11px] text-mute">
                    Use 12+ characters with mixed case, numbers and a symbol for best protection.
                  </p>
                </div>
              ) : null}

              <div className="mt-4 space-y-2 border-t border-line/60 pt-3 text-xs text-mute">
                <p className="flex items-start gap-2">
                  <span className="mt-0.5 text-emerald-600">✓</span>
                  <span>
                    <strong className="text-ink">Email verification</strong> — after registration
                    you may be asked to confirm your email before full desk access.
                  </span>
                </p>
                <label className="flex cursor-pointer items-start gap-2">
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 rounded border-line"
                    checked={enable2fa}
                    onChange={(e) => setEnable2fa(e.target.checked)}
                  />
                  <span>
                    <strong className="text-ink">Optional two-factor authentication</strong> —
                    prefer stronger sign-in (you can enable authenticator or email OTP later in
                    Settings).
                  </span>
                </label>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Author invite code (optional)">
                <input
                  className={inputClass + " h-11 rounded-lg font-mono"}
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value.trim())}
                  placeholder="From an author invite link"
                  autoComplete="off"
                />
                <p className="mt-1 text-[11px] text-mute">
                  Auto-filled when you open an invite link. Valid codes register you as an author.
                </p>
              </Field>
              <Field label="Referral code (optional)">
                <input
                  className={inputClass + " h-11 rounded-lg font-mono"}
                  value={referralCode}
                  onChange={(e) => setReferralCode(e.target.value.trim())}
                  placeholder="Friend referral code"
                  autoComplete="off"
                />
              </Field>
            </div>

            <Field label="Country">
              <select
                className={inputClass + " h-11 rounded-lg"}
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                required
              >
                <option value="KE">Kenya (+254)</option>
                <option value="UG">Uganda (+256)</option>
                <option value="TZ">Tanzania (+255)</option>
                <option value="RW">Rwanda (+250)</option>
                <option value="NG">Nigeria (+234)</option>
                <option value="GH">Ghana (+233)</option>
                <option value="ZA">South Africa (+27)</option>
                <option value="US">United States (+1)</option>
                <option value="GB">United Kingdom (+44)</option>
                <option value="CA">Canada (+1)</option>
                <option value="IN">India (+91)</option>
                <option value="AE">UAE (+971)</option>
                <option value="OTHER">Other</option>
              </select>
            </Field>

            <Field label="Phone number">
              <input
                className={inputClass + " h-11 rounded-lg"}
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                autoComplete="tel"
                placeholder="e.g. 712345678"
                required
              />
            </Field>

            <Field label="Short introduction (optional)">
              <textarea
                className={areaClass + " rounded-lg"}
                rows={3}
                value={pitch}
                onChange={(e) => setPitch(e.target.value)}
                placeholder="What you want to cover or the beats you specialise in…"
              />
            </Field>

            <label className="flex cursor-pointer items-start gap-2.5 text-sm text-ink/90">
              <input
                type="checkbox"
                className="mt-1 h-4 w-4 rounded border-line"
                checked={agreeGuidelines}
                onChange={(e) => setAgreeGuidelines(e.target.checked)}
                required
              />
              <span>
                I agree to the{" "}
                <Link to="/hope/guidelines" className="font-medium text-claret hover:underline">
                  author guidelines
                </Link>{" "}
                and publishing terms.
              </span>
            </label>

            <button
              type="submit"
              className={
                btnClass +
                " h-12 w-full rounded-xl bg-[#0f172a] text-base font-semibold text-white hover:bg-[#1e293b]"
              }
              disabled={busy}
            >
              {busy ? "Creating account…" : "Create Author Account →"}
            </button>

            <p className="text-center text-sm text-mute">
              Already registered?{" "}
              <Link to={copy.loginHref as any} className="font-semibold text-claret hover:underline">
                Sign in
              </Link>
            </p>
            <p className="text-center text-[11px] text-mute">
              Protected registration · LedgerlinePress
            </p>
          </form>
        </div>
      </div>
    );
  }

  /* ───────────── Default pathway form (non-author) ───────────── */
  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
      <div className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-claret">{copy.kicker}</p>
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          {copy.title}
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-mute">{copy.blurb}</p>
        <ul className="space-y-2 text-sm text-ink/90">
          <li className="flex gap-2">
            <span className="text-claret">✓</span>
            Dedicated dashboard after sign-in
          </li>
          <li className="flex gap-2">
            <span className="text-claret">✓</span>
            {copy.earnNote}
          </li>
          <li className="flex gap-2">
            <span className="text-claret">✓</span>
            Separate register &amp; login forms per product pathway
          </li>
        </ul>
        <p className="text-sm text-mute">
          Already registered for this pathway?{" "}
          <Link to={copy.loginHref as any} className="font-semibold text-claret hover:underline">
            Sign in
          </Link>
          {" · "}
          <Link to="/register" className="font-semibold text-claret hover:underline">
            All pathways
          </Link>
        </p>
      </div>

      <form
        onSubmit={onSubmit}
        className="space-y-4 rounded-3xl border border-line bg-card p-6 shadow-sm sm:p-8"
      >
        <p className="text-sm font-semibold text-ink">Create your account</p>
        {error ? (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
            {error}
          </p>
        ) : null}
        <Field label="Full name">
          <input
            className={inputClass + " h-11"}
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            required
          />
        </Field>
        <Field label="Email">
          <input
            className={inputClass + " h-11"}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </Field>

        {/* Account security block for all pathways */}
        <div className="rounded-xl border border-line/80 bg-muted/15 p-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-mute">
            Account security
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Password">
              <input
                className={inputClass + " h-11"}
                type={showPw ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                minLength={8}
                required
              />
            </Field>
            <Field label="Confirm password">
              <input
                className={inputClass + " h-11"}
                type={showPw ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                minLength={8}
                required
              />
            </Field>
          </div>
          {password ? (
            <div className="mt-2">
              <div className="mb-1 flex justify-between text-[11px]">
                <span className="text-mute">Strength</span>
                <span className="font-medium">{strength.label}</span>
              </div>
              <div className="flex h-1.5 gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className={`flex-1 rounded-full ${i <= strength.score ? strength.color : "bg-line"}`}
                  />
                ))}
              </div>
            </div>
          ) : null}
          <p className="mt-2 text-[11px] text-mute">
            Email verification may be required after registration. Optional 2FA can be enabled in
            Settings after sign-in.
          </p>
          <label className="mt-2 flex cursor-pointer items-center gap-2 text-xs text-mute">
            <input
              type="checkbox"
              className="h-3.5 w-3.5 rounded border-line"
              checked={enable2fa}
              onChange={(e) => setEnable2fa(e.target.checked)}
            />
            Prefer stronger sign-in (two-factor) when available
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Invite code (optional)">
            <input
              className={inputClass + " h-11 font-mono"}
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value.trim())}
              placeholder="From an invite link"
              autoComplete="off"
            />
          </Field>
          <Field label="Referral code (optional)">
            <input
              className={inputClass + " h-11 font-mono"}
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value.trim())}
              placeholder="Friend referral"
              autoComplete="off"
            />
          </Field>
        </div>

        <Field label="Country">
          <select
            className={inputClass + " h-11"}
            value={countryCode}
            onChange={(e) => setCountryCode(e.target.value)}
            required
          >
            <option value="KE">Kenya (+254)</option>
            <option value="UG">Uganda (+256)</option>
            <option value="TZ">Tanzania (+255)</option>
            <option value="RW">Rwanda (+250)</option>
            <option value="NG">Nigeria (+234)</option>
            <option value="GH">Ghana (+233)</option>
            <option value="ZA">South Africa (+27)</option>
            <option value="US">United States (+1)</option>
            <option value="GB">United Kingdom (+44)</option>
            <option value="CA">Canada (+1)</option>
            <option value="IN">India (+91)</option>
            <option value="AE">UAE (+971)</option>
            <option value="OTHER">Other</option>
          </select>
        </Field>
        <Field label="Phone number">
          <input
            className={inputClass + " h-11"}
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            autoComplete="tel"
            placeholder="e.g. 712345678"
            required
          />
        </Field>
        <Field label="Short introduction (optional)">
          <textarea
            className={areaClass}
            rows={3}
            value={pitch}
            onChange={(e) => setPitch(e.target.value)}
            placeholder="What you want to cover, sell, hire for, or contribute…"
          />
        </Field>
        <button type="submit" className={btnClass + " h-11 w-full rounded-xl"} disabled={busy}>
          {busy ? "Creating account…" : "Create account"}
        </button>
        <p className="text-[11px] leading-relaxed text-mute">
          By continuing you agree to the site Terms and Privacy Policy. This form is only for the{" "}
          {copy.kicker} pathway—other products have their own register and login forms.
        </p>
      </form>
    </div>
  );
}

export const ROLE_LOGIN_PATHS: Record<ContributorKind, string> = {
  author: "/login/author",
  community_reporter: "/login/reporter",
  hope_contributor: "/login/hope",
  heartbridge: "/login/heartbridge",
  soko_seller: "/login/soko",
  employer: "/login/employer",
  open_feed: "/login/open-feed",
  savings: "/login/savings",
  career_seeker: "/login/seeker",
  business_connect: "/login/business",
  subscriber: "/login",
  admin: "/login/admin",
  entertainment: "/login/entertainment",
  event_organizer: "/login/events",
};

export const ROLE_REGISTER_PATHS: Record<ContributorKind, string> = {
  author: "/register/author",
  community_reporter: "/register/reporter",
  hope_contributor: "/register/hope",
  heartbridge: "/register/heartbridge",
  soko_seller: "/register/soko",
  employer: "/register/employer",
  open_feed: "/register/open-feed",
  savings: "/register/savings",
  career_seeker: "/register/seeker",
  business_connect: "/register/business",
  subscriber: "/register/reader",
  admin: "/login/admin",
  entertainment: "/register/entertainment",
  event_organizer: "/register/events",
};

/**
 * Public entry point. Shows a closed notice when the admin has disabled registration
 * for this account type; otherwise renders the normal registration form.
 */
export function RoleRegisterPanel(props: {
  kind: ContributorKind;
  variant?: "page" | "modal";
  onRequestLogin?: () => void;
}) {
  const [checked, setChecked] = useState(false);
  const [closed, setClosed] = useState(false);
  useEffect(() => {
    let cancelled = false;
    void import("@/lib/news/registration-gates-function")
      .then((m) => m.registrationGatesFn())
      .then((r: any) => {
        if (cancelled) return;
        const key = serviceKeyFor(props.kind);
        setClosed(r?.gates?.[key] === false);
      })
      .catch(() => null)
      .finally(() => {
        if (!cancelled) setChecked(true);
      });
    return () => {
      cancelled = true;
    };
  }, [props.kind]);

  if (checked && closed) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-line bg-card p-8 text-center shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-claret">Registration closed</p>
        <h1 className="mt-2 font-serif text-2xl text-ink">New sign-ups are paused</h1>
        <p className="mt-2 text-sm text-mute">
          Registration for this account type is closed right now. Please check back later.
        </p>
        <a href="/" className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white no-underline">
          Back to homepage
        </a>
      </div>
    );
  }
  return <RoleRegisterPanelInner {...props} />;
}
