import { useEffect, useState } from "react";
import { myAdWalletFn } from "@/lib/news/ad-wallet";
import { PaymentOptionsPanel } from "@/components/payment-verify-form";
import { money } from "@/components/ad-dashboard";

export function AdWalletPanel({ userId }: { userId: string }) {
  const [wallet, setWallet] = useState<any>(null);
  const [kes, setKes] = useState("");
  const [error, setError] = useState("");
  const load = () => myAdWalletFn().then((w) => { setWallet(w); setError(""); }).catch((e: any) => setError(e.message));
  useEffect(() => void load(), []);
  const amount = Math.floor(Number(kes));

  return (
    <div className="adv-stack">
      {error ? <p className="adv-alert">{error}</p> : null}
      <section className="adv-card adv-stack" style={{ gap: 10 }}>
        <h2 className="adv-card-title">Wallet balance: {wallet ? money(wallet.balanceCents) : "…"}</h2>
        <p className="adv-muted">Wallet funds are used to pay for your advertising campaigns.</p>
        <label>
          Amount to deposit (KSh)
          <input type="number" min={10} className="w-full border border-line bg-paper px-2 py-2" value={kes} onChange={(e) => setKes(e.target.value)} />
        </label>
        {amount >= 10 ? (
          <div className="adv-scroll">
            <PaymentOptionsPanel key={amount} featureKey="ad_wallet_deposit" amountCents={amount * 100} refId={userId} description="Advertising wallet deposit" />
          </div>
        ) : null}
        <button type="button" className="adv-btn adv-btn-ghost adv-btn-sm" onClick={() => void load()}>Refresh balance</button>
      </section>
      <section className="adv-card adv-stack" style={{ gap: 6 }}>
        <h2 className="adv-card-title">Wallet history</h2>
        {!wallet?.history.length ? <p className="adv-muted">No transactions yet.</p> : null}
        {wallet?.history.map((h: any) => (
          <p key={h.ref}>{h.at.slice(0, 16)} · {h.note} · {Number(h.amount_cents) > 0 ? "+" : "−"}{money(Math.abs(Number(h.amount_cents)))}</p>
        ))}
      </section>
    </div>
  );
}
