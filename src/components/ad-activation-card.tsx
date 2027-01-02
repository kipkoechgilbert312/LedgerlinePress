import { useState } from "react";
import { authClient } from "@/lib/auth/client";
import { deliverableAddress } from "@/lib/auth/service-identity";
import { PaymentOptionsPanel } from "@/components/payment-verify-form";
import { money } from "@/components/ad-dashboard";

type Access = {
  email: string;
  businessName: string;
  stage: string;
  feeCents: number;
  message: string;
};

/**
 * Shown on the dashboard until the account is active. Gives the verification link
 * (email unverified) and the activation fee payment (admin set an amount).
 */
export function AdActivationCard({ access, userId, onRefresh }: { access: Access; userId: string; onRefresh: () => void }) {
  const [msg, setMsg] = useState("");
  const [sending, setSending] = useState(false);

  const send = async () => {
    setSending(true);
    setMsg("");
    try {
      const r = await authClient.sendVerificationEmail({ email: access.email, callbackURL: "/advertiser" });
      setMsg(r.error ? r.error.message || "Could not send. Try again later." : "Check your inbox and spam folder. If nothing arrives, contact us.");
    } catch {
      setMsg("Could not send. Try again later.");
    } finally {
      setSending(false);
    }
  };

  const title =
    access.stage === "suspended"
      ? "Account suspended"
      : access.stage === "awaiting_payment"
        ? "Pay your activation deposit"
        : "Activate your advertiser account";

  return (
    <section className="adv-card adv-stack" style={{ gap: 14, borderColor: "#bfdbfe" }} aria-labelledby="adv-activate-title">
      <div>
        <h2 id="adv-activate-title" className="adv-card-title">{title}</h2>
        <p className="adv-muted" style={{ marginTop: 4 }}>
          {access.feeCents > 0
            ? `Verify your email (or get admin approval), then pay the ${money(access.feeCents)} activation deposit. Campaigns can be created after that.`
            : "Your account becomes active once your email is verified or an admin approves it. Campaigns can be created after that."}
        </p>
      </div>

      {access.stage === "suspended" ? (
        <p className="adv-alert">Your advertiser account is suspended. Contact support to find out why.</p>
      ) : null}

      {access.stage === "awaiting_verification" ? (
        <div className="adv-notice adv-stack" style={{ gap: 10 }}>
          <p>Verify your email address ({deliverableAddress(access.email)}) {access.feeCents > 0 ? "to continue" : "to activate your account"}, or wait for admin approval.</p>
          <div className="adv-row">
            <button type="button" className="adv-btn adv-btn-ghost adv-btn-sm" disabled={sending} onClick={() => void send()}>
              {sending ? "Sending…" : "Send verification link"}
            </button>
          </div>
          {msg ? <p className="adv-muted">{msg}</p> : null}
        </div>
      ) : null}

      {access.stage === "awaiting_payment" ? (
        <div className="adv-stack" style={{ gap: 12 }}>
          <p>{access.message}</p>
          <p className="adv-muted">Added to your wallet to pay for campaigns. Activation deposit: <strong style={{ color: "var(--adv-ink)" }}>{money(access.feeCents)}</strong></p>
          <div className="adv-scroll">
            <PaymentOptionsPanel
              featureKey="advertiser_activation"
              amountCents={access.feeCents}
              refId={userId}
              description={`Advertiser activation deposit · ${access.businessName || "account"}`}
            />
          </div>
          <div className="adv-row">
            <button type="button" className="adv-btn adv-btn-ghost adv-btn-sm" onClick={onRefresh}>I have paid, refresh</button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
