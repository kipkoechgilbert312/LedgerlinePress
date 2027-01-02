import { tx, useAuthText } from "@/lib/auth/auth-text";
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { authClient, previewAuthFetchOptions } from "@/lib/auth/client";
import { normalizeHumanEmail, toServiceAuthEmail } from "@/lib/auth/service-identity";
import { assertRegistrationAllowedFn, ensureProfileFn } from "@/lib/news/api-functions";
import { saveBusinessFn } from "@/lib/news/ad-advertiser";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { AuthShell } from "@/components/auth-shell";
import { Eye, EyeOff } from "lucide-react";

const field = "ll-field";

/** Advertiser-only registration and sign-in. */
export function AdvertiserAuth({ mode }: { mode: "register" | "login" }) {
  useAuthText();
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [remember, setRemember] = useState(false);
  const register = mode === "register";
  const { user, isPending } = useCurrentUserState();
  useEffect(() => {
    if (!isPending && user) window.location.replace("/advertiser");
  }, [isPending, user]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setInfo("");
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) || "").trim();
    const email = normalizeHumanEmail(get("email"));
    const password = String(f.get("password") || "");
    setBusy(true);
    try {
      const authEmail = toServiceAuthEmail("advertiser", email);
      const fetchOptions = previewAuthFetchOptions();
      if (register) {
        if (get("business").length < 2 || get("person").length < 2) throw new Error(tx("Enter your business and contact names."));
        if (get("phone").length < 9) throw new Error(tx("Enter a valid phone number."));
        if (password !== String(f.get("confirm") || "")) throw new Error(tx("Passwords do not match."));
        const gate = await assertRegistrationAllowedFn();
        if (!gate.allowed) throw new Error(gate.message || tx("Registration is closed."));
        const r = await authClient.signUp.email({ email: authEmail, password, name: get("person"), fetchOptions });
        if (r.error) throw new Error(r.error.message || tx("Could not create the account."));
        // If either step fails, the dashboard still asks for the business details.
        try {
          await ensureProfileFn({ data: { preferredRole: "subscriber", phone: get("phone"), referralCode: get("referral") } as any });
          await saveBusinessFn({ data: { name: get("business"), email, phone: get("phone"), type: get("type"), person: get("person"), accept: true } });
        } catch {
          /* finished on the dashboard */
        }
      } else {
        const r = await authClient.signIn.email({ email: authEmail, password, rememberMe: remember, fetchOptions });
        if (r.error) throw new Error(r.error.message || tx("Email or password is incorrect."));
      }
      window.location.assign("/advertiser");
    } catch (err) {
      setError(err instanceof Error ? err.message : tx("Something went wrong."));
      setBusy(false);
    }
  }

  async function reset(form: HTMLFormElement | null) {
    setError("");
    try {
      const email = toServiceAuthEmail("advertiser", String(new FormData(form!).get("email") || ""));
      const r: any = await authClient.requestPasswordReset({ email, redirectTo: "/reset-password", fetchOptions: previewAuthFetchOptions() });
      if (r?.error) throw new Error(r.error.message);
      setInfo(tx("If that account exists, a reset link was sent."));
    } catch (err) {
      setError(err instanceof Error ? err.message : tx("Could not send the reset link."));
    }
  }

  const input = (name: string, label: string, type = "text", auto = "off") => {
    const isPassword = type === "password";
    const isConfirm = name === "confirm";
    const shown = isConfirm ? showConfirm : showPw;
    const toggle = isConfirm ? setShowConfirm : setShowPw;
    return (
      <label className="ll-label">{tx(label)}
        <span className="relative block">
          <input
            name={name}
            type={isPassword && shown ? "text" : type}
            autoComplete={auto}
            required
            minLength={isPassword ? 8 : undefined}
            className={isPassword ? `${field} pr-12` : field}
          />
          {isPassword ? (
            <button
              type="button"
              tabIndex={-1}
              aria-label={shown ? tx("Hide password") : tx("Show password")}
              title={shown ? tx("Hide password") : tx("Show password")}
              onClick={() => toggle((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              {shown ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          ) : null}
        </span>
      </label>
    );
  };

  const story = {
    icon: "📣",
    kicker: tx("Advertiser desk"),
    heading: tx("Put your business in front of readers"),
    blurb: tx("Plan, submit and follow your campaigns on LedgerlinePress from one account."),
    benefits: [tx("Choose where your advert appears"), tx("Every campaign is reviewed before it runs"), tx("Follow views and clicks on your dashboard")].join("\n"),
    earnNote: "",
  };

  return (
    <AuthShell pathway={story as any}>
    <div className="ll-card ad-auth mx-auto w-full max-w-lg">
      <header className="ll-masthead">
        <h1>{register ? tx("Create an advertiser account") : tx("Advertiser sign in")}</h1>
        <p>{register ? tx("Tell us about your business to get started.") : tx("Welcome back. Sign in to manage your campaigns.")}</p>
      </header>
      <form onSubmit={submit} className="space-y-4 px-5 pt-6 sm:px-8">
        {register ? (
          <>
            {input("business", "Business or advertiser name", "text", "organization")}
            <label className="ll-label">{tx("Account type")}<select name="type" className={field} defaultValue="business">
                {["individual", "business", "agency", "nonprofit", "institution"].map((t) => <option key={t} value={t}>{tx(t[0].toUpperCase() + t.slice(1))}</option>)}
              </select>
            </label>
            {input("person", "Contact person", "text", "name")}
            {input("phone", "Phone number", "tel", "tel")}
          </>
        ) : null}
        {input("email", "Email address", "email", "email")}
        {register ? (
          <label className="ll-label">{tx("Referral code (optional)")}<input name="referral" className={field} defaultValue={typeof window === "undefined" ? "" : new URLSearchParams(window.location.search).get("ref") || window.sessionStorage.getItem("ll-ref") || ""} />
          </label>
        ) : null}
        {input("password", "Password", "password", register ? "new-password" : "current-password")}
        {register ? input("confirm", "Confirm password", "password", "new-password") : null}
        {register ? (
          <label className="flex gap-3 text-sm"><input type="checkbox" required />
            <span>{tx("I accept the")}{" "}<a href="/terms" target="_blank" className="underline">{tx("terms")}</a>{" "}{tx("and")}{" "}<a href="/privacy" target="_blank" className="underline">{tx("privacy policy")}</a>.</span>
          </label>
        ) : (
          <div className="flex items-center justify-between gap-3 text-sm">
            <label className="flex cursor-pointer items-center gap-2 text-slate-600">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 rounded border-slate-300" />
              {tx("Remember me")}
            </label>
            <button type="button" className="font-semibold underline" onClick={(e) => void reset(e.currentTarget.form)}>{tx("Forgot password?")}</button>
          </div>
        )}
        {error ? <p role="alert" className="ll-alert">{tx(error)}</p> : null}
        {info ? <p role="status" className="text-sm">{tx(info)}</p> : null}
        <button disabled={busy} type="submit" className="ll-submit">
          {busy ? tx("Please wait…") : register ? tx("Create advertiser account") : tx("Sign in")}
        </button>
      </form>
      <p className="px-5 py-5 text-center text-sm sm:px-8">
        {register ? <>{tx("Already registered?")}{" "}<Link to="/login/advertiser" className="underline">{tx("Advertiser sign in")}</Link></>
          : <>{tx("New advertiser?")}{" "}<Link to="/register/advertiser" className="underline">{tx("Create an account")}</Link></>}
      </p>
    </div>
    </AuthShell>
  );
}
