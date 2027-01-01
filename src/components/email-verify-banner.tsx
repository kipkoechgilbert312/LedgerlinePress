import { deliverableAddress } from "@/lib/auth/service-identity";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth/client";
import { emailStatusFn } from "@/lib/news/email-status";

export function EmailVerifyBanner() {
  const [s, setS] = useState<{ email: string; verified: boolean } | null>(null);
  const [msg, setMsg] = useState("");
  useEffect(() => {
    emailStatusFn().then(setS).catch(() => setS(null));
  }, []);
  if (!s || s.verified || !s.email) return null;
  const send = async () => {
    setMsg("Sending…");
    try {
      const r = await authClient.sendVerificationEmail({ email: s.email, callbackURL: "/advertiser" });
      setMsg(r.error ? r.error.message || "Could not send. Try again later." : "Check your inbox and spam folder. If nothing arrives, contact us.");
    } catch {
      setMsg("Could not send. Try again later.");
    }
  };
  return (
    <div role="status" className="my-3 rounded-lg border border-line bg-card p-3 text-sm">
      <p>Verify your email address ({deliverableAddress(s.email)}).</p>
      <button type="button" onClick={send} className="mt-2 rounded border border-line px-3 py-1 font-semibold">Send verification link</button>
      {msg ? <p className="mt-1 text-mute">{msg}</p> : null}
    </div>
  );
}
