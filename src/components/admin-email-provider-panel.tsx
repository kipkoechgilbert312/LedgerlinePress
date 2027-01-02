import { useEffect, useState } from "react";
import { emailProviderStateFn, setEmailProviderFn } from "@/lib/email/email-admin";

/** Chooses Resend or SMTP for all site email, and shows the latest delivery results. */
export function EmailProviderPanel() {
  const [state, setState] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const load = () => emailProviderStateFn().then(setState).catch((e: any) => setMsg(e.message));
  useEffect(() => void load(), []);

  const choose = async (provider: "smtp" | "resend") => {
    setMsg("");
    try {
      await setEmailProviderFn({ data: { provider } });
      setMsg("Provider saved. Send a test email to confirm delivery.");
      await load();
    } catch (e: any) {
      setMsg(e.message);
    }
  };

  if (!state) return <section className="border border-line bg-card p-4 text-sm">{msg || "Loading email provider…"}</section>;
  return (
    <section className="space-y-3 border border-line bg-card p-4 text-sm">
      <h3 className="font-serif text-xl">Email provider</h3>
      <label className="flex items-center gap-2">
        Preferred provider
        <select className="border border-line bg-paper px-2 py-1" value={state.provider} onChange={(e) => choose(e.target.value as "smtp" | "resend")}>
          <option value="smtp">SMTP</option>
          <option value="resend">Resend</option>
        </select>
      </label>
      <p className="text-mute">
        Resend key: {state.resendKeySet ? "set" : "missing"} · SMTP host: {state.smtpHostSet ? "set" : "missing"} · From: {state.fromEmail || "missing"}.
        The From email in the SMTP settings is used for both; for Resend its domain must be verified in Resend.
      </p>
      {state.active !== state.provider ? (
        <p className="text-claret">
          {state.provider === "resend" ? "Resend" : "SMTP"} is not configured, so email is being sent with {state.active === "resend" ? "Resend" : "SMTP"}.
        </p>
      ) : null}
      {msg ? <p className="text-claret">{msg}</p> : null}
      <details>
        <summary>Recent emails ({state.log.length})</summary>
        {state.log.map((l: any) => (
          <p key={l.id} className="border-t border-line py-1 break-words">
            {l.status} · {l.provider} · {l.to_address} · {l.subject} · {l.at.slice(0, 16)}
            {l.error ? <span className="block text-claret">{l.error}</span> : null}
          </p>
        ))}
      </details>
    </section>
  );
}
