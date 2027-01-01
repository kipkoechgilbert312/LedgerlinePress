import { tx, useAuthText } from "@/lib/auth/auth-text";
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { authClient, previewAuthFetchOptions } from "@/lib/auth/client";
import { normalizeHumanEmail, toServiceAuthEmail } from "@/lib/auth/service-identity";
import { assertRegistrationAllowedFn, ensureProfileFn } from "@/lib/news/api-functions";
import { saveBusinessFn } from "@/lib/news/ad-advertiser";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

const field = "mt-1 w-full rounded-lg border border-line bg-card px-3 py-2";

/** Advertiser-only registration and sign-in. */
export function AdvertiserAuth({ mode }: { mode: "register" | "login" }) {
  useAuthText();
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);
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
        const r = await authClient.signIn.email({ email: authEmail, password, fetchOptions });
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

  const input = (name: string, label: string, type = "text", auto = "off") => (
    <label className="block text-sm font-semibold">{label}
      <input name={name} type={type} autoComplete={auto} required minLength={type === "password" ? 8 : undefined} className={field} />
    </label>
  );

  return (
    <div className="mx-auto max-w-md space-y-4 rounded-2xl border border-line p-5">
      <h2 className="font-serif text-2xl">{register ? tx("Create an advertiser account") : tx("Advertiser sign in")}</h2>
      <form onSubmit={submit} className="space-y-3">
        {register ? (
          <>
            {input("business", "Business or advertiser name", "text", "organization")}
            <label className="block text-sm font-semibold">{tx("Account type")}<select name="type" className={field} defaultValue="business">
                {["individual", "business", "agency", "nonprofit", "institution"].map((t) => <option key={t} value={t}>{t[0].toUpperCase() + t.slice(1)}</option>)}
              </select>
            </label>
            {input("person", "Contact person", "text", "name")}
            {input("phone", "Phone number", "tel", "tel")}
          </>
        ) : null}
        {input("email", "Email address", "email", "email")}
        {register ? (
          <label className="block text-sm font-semibold">{tx("Referral code (optional)")}<input name="referral" className={field} defaultValue={typeof window === "undefined" ? "" : new URLSearchParams(window.location.search).get("ref") || window.sessionStorage.getItem("ll-ref") || ""} />
          </label>
        ) : null}
        {input("password", "Password", "password", register ? "new-password" : "current-password")}
        {register ? input("confirm", "Confirm password", "password", "new-password") : null}
        {register ? (
          <label className="flex gap-2 text-sm"><input type="checkbox" required />
            <span>{tx("I accept the")}{" "}<a href="/terms" target="_blank" className="underline">{tx("terms")}</a>{" "}{tx("and")}{" "}<a href="/privacy" target="_blank" className="underline">{tx("privacy policy")}</a>.</span>
          </label>
        ) : (
          <button type="button" className="text-sm underline" onClick={(e) => void reset(e.currentTarget.form)}>{tx("Forgot password?")}</button>
        )}
        {error ? <p role="alert" className="text-sm text-claret">{tx(error)}</p> : null}
        {info ? <p role="status" className="text-sm">{tx(info)}</p> : null}
        <button disabled={busy} className="w-full rounded-full bg-slate-900 px-4 py-3 font-semibold text-white">
          {busy ? tx("Please wait…") : register ? tx("Create advertiser account") : tx("Sign in")}
        </button>
      </form>
      <p className="text-sm">
        {register ? <>{tx("Already registered?")}{" "}<Link to="/login/advertiser" className="underline">{tx("Advertiser sign in")}</Link></>
          : <>{tx("New advertiser?")}{" "}<Link to="/register/advertiser" className="underline">{tx("Create an account")}</Link></>}
      </p>
    </div>
  );
}
