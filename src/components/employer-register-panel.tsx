/**
 * Separate employer registration — CareerBridge / Hire with LedgerlinePress.
 * Not shared with author or subscriber forms.
 */
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { authClient, previewAuthFetchOptions } from "@/lib/auth/client";
import { btnClass, inputClass } from "@/components/ui";

const COUNTRIES = [
  "Kenya",
  "Uganda",
  "Tanzania",
  "Rwanda",
  "Ethiopia",
  "Nigeria",
  "Ghana",
  "South Africa",
  "United States",
  "United Kingdom",
  "Other",
];

const INDUSTRIES = [
  "Technology",
  "Media & Publishing",
  "Finance",
  "Healthcare",
  "Education",
  "Retail",
  "Manufacturing",
  "Agriculture",
  "Government / NGO",
  "Other",
];

export function EmployerRegisterPanel() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [website, setWebsite] = useState("");
  const [country, setCountry] = useState("Kenya");
  const [industry, setIndustry] = useState("");
  const [regNumber, setRegNumber] = useState("");
  const [authorized, setAuthorized] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!authorized) {
      setError("Confirm that you are authorized to represent this organization.");
      return;
    }
    if (!companyName.trim()) {
      setError("Company or organization name is required.");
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
      const displayName = name.trim() || companyName.trim() || em.split("@")[0] || "Employer";

      const result = await authClient.signUp.email({
        email: em,
        password,
        name: displayName,
        fetchOptions,
      });

      let linkedExisting = false;
      if (result.error) {
        const msg = String(result.error.message || "").toLowerCase();
        const emailTaken =
          /already|exist|registered|taken|unique|in use|USER_ALREADY|duplicate/i.test(msg);
        if (emailTaken) {
          // Must use authClient.signIn.email — the exported `signIn` is OAuth-only.
          const login = await authClient.signIn
            .email({ email: em, password, fetchOptions })
            .catch(() => null);
          if (login && !(login as any).error) {
            linkedExisting = true;
          } else {
            setError(
              "This email already has a LedgerlinePress account. Enter the same password to enable the employer pathway, or reset your password.",
            );
            setBusy(false);
            return;
          }
        } else {
          setError(result.error.message || "Could not create account.");
          setBusy(false);
          return;
        }
      }

      try {
        const { ensureProfileFn } = await import("@/lib/news/api-functions");
        await ensureProfileFn({
          data: {
            preferredRole: "employer",
            countryCode: country === "Kenya" ? "KE" : country.slice(0, 2).toUpperCase(),
          },
        });
      } catch {
        /* ok */
      }

      // Persist company details when employer profile APIs are available
      try {
        const { saveEmployerProfileFn } = await import("@/lib/news/employer-dashboard-function");
        await saveEmployerProfileFn({
          data: {
            companyName: companyName.trim(),
            website: website.trim(),
            country,
            about: industry ? `Industry: ${industry}` : "",
            socialJson: JSON.stringify({
              industry,
              registrationNumber: regNumber.trim(),
            }),
          },
        } as any);
      } catch {
        try {
          if (typeof sessionStorage !== "undefined") {
            sessionStorage.setItem(
              "ll-employer-company",
              JSON.stringify({
                companyName: companyName.trim(),
                website: website.trim(),
                country,
                industry,
                regNumber: regNumber.trim(),
              }),
            );
          }
        } catch {
          /* */
        }
      }

      setDone(true);
      // Always send employers to the dedicated login form so they open the hiring
      // workspace from /login/employer (never leave an auto-session that can land
      // on the wrong desk or the restricted wall).
      const next = `/login/employer?registered=1${linkedExisting ? "&linked=1" : ""}`;
      try {
        await authClient.signOut({ fetchOptions: { onSuccess: () => {} } } as any);
      } catch { /* */ }
      try {
        if (typeof sessionStorage !== "undefined") {
          sessionStorage.removeItem("ledgerline-auth.bearer-token");
          sessionStorage.removeItem("ll-dash-warm");
          sessionStorage.setItem("ll-preferred-role", "employer");
          sessionStorage.setItem("ll-employer-just-registered", "1");
        }
        if (typeof localStorage !== "undefined") {
          // Clear common auth client keys so the login form is a clean slate
          const keys = Object.keys(localStorage);
          for (const k of keys) {
            if (/auth|session|token|better-auth|ledgerline/i.test(k)) {
              try { localStorage.removeItem(k); } catch { /* */ }
            }
          }
        }
      } catch { /* */ }
      // Hard navigation so the browser cannot keep a logged-in SPA state
      window.setTimeout(() => {
        window.location.replace(next);
      }, 900);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-2xl text-emerald-600">
          ✓
        </div>
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">CareerBridge</p>
        <h1 className="mt-2 font-serif text-2xl text-slate-900">Employer application submitted</h1>
        <p className="mt-2 text-sm text-slate-600">
          Your employer account is ready. You must sign in on the employer login form
          to open your hiring dashboard. Redirecting you now…
        </p>
        <a
          href={`/login/employer?registered=1`}
          className={btnClass + " mt-6 inline-flex h-12 w-full items-center justify-center rounded-xl bg-teal-700 text-base font-semibold"}
        >
          Continue to Employer sign in
        </a>
        <p className="mt-3 text-xs text-slate-500">
          If you are not redirected automatically, use the button above.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-lg">
      <div className="rounded-3xl border border-slate-200 bg-white px-6 py-8 shadow-sm sm:px-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-teal-700 text-white">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path
                d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Hire with LedgerlinePress
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Create your employer account and connect with talent.
          </p>
          <p className="mt-1 text-xs font-medium text-emerald-700">Separate employer experience</p>
        </div>

        <form className="space-y-6" onSubmit={onSubmit}>
          {error ? (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
              {error}
            </p>
          ) : null}

          <section>
            <h2 className="mb-3 text-sm font-semibold text-slate-900">Your account</h2>
            <div className="space-y-3">
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-600">
                  Contact person&apos;s full name
                </span>
                <input
                  className={inputClass + " h-11 w-full"}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  autoComplete="name"
                  required
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-600">Business email</span>
                <input
                  className={inputClass + " h-11 w-full"}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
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
                    placeholder="Create a secure password"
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
              </label>
            </div>
          </section>

          <section>
            <h2 className="mb-3 text-sm font-semibold text-slate-900">Company information</h2>
            <div className="space-y-3">
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-600">
                  Company or organization name
                </span>
                <input
                  className={inputClass + " h-11 w-full"}
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Enter organization name"
                  required
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-600">Company website</span>
                <input
                  className={inputClass + " h-11 w-full"}
                  type="url"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://www.example.com"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-600">Country</span>
                <select
                  className={inputClass + " h-11 w-full"}
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                >
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-600">Industry</span>
                <select
                  className={inputClass + " h-11 w-full"}
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                >
                  <option value="">Select industry</option>
                  {INDUSTRIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-600">
                  Company registration number (where applicable)
                </span>
                <input
                  className={inputClass + " h-11 w-full"}
                  value={regNumber}
                  onChange={(e) => setRegNumber(e.target.value)}
                  placeholder="Enter registration number"
                />
              </label>
            </div>
          </section>

          <label className="flex items-start gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              className="mt-1"
              checked={authorized}
              onChange={(e) => setAuthorized(e.target.checked)}
            />
            <span>I confirm that I am authorized to represent this organization.</span>
          </label>

          <button
            type="submit"
            disabled={busy}
            className={btnClass + " h-12 w-full rounded-xl bg-slate-900 text-base font-semibold"}
          >
            {busy ? "Submitting…" : "Submit employer application"}
          </button>

          <p className="text-center text-xs text-slate-500">
            Employer accounts are subject to verification and approval.
          </p>
          <p className="text-center text-sm text-slate-600">
            Already registered?{" "}
            <Link to="/login/employer" className="font-semibold text-teal-800 underline">
              Employer sign in
            </Link>
          </p>
          <p className="text-center text-xs text-slate-400">
            Not hiring?{" "}
            <Link to="/register" className="underline">
              Create a reader or contributor account
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
