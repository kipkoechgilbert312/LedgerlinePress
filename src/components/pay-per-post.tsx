import { useState } from "react";
import { recordPurchaseFn } from "@/lib/news/varient-parity";

type Props = {
  articleId: string;
  price: number;
  currency?: string;
  locked: boolean;
  children: React.ReactNode;
  /** Fade-out style when locked */
  mode?: "hard" | "fade";
};

/**
 * Pay-per-post gate. When locked, shows a CTA; after purchase records access.
 * Integrate with M-Pesa/PayPal checkout in production by replacing the "Confirm purchase" path.
 */
export function PayPerPostGate({
  articleId,
  price,
  currency = "KES",
  locked,
  children,
  mode = "fade",
}: Props) {
  const [unlocked, setUnlocked] = useState(!locked);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  if (unlocked) return <>{children}</>;

  async function buy() {
    setBusy(true);
    setMsg("");
    try {
      const res = await recordPurchaseFn({
        data: { articleId, amount: price, currency, provider: "manual" },
      });
      if (res.ok) {
        setUnlocked(true);
        setMsg("Access granted.");
      } else {
        setMsg(res.error || "Purchase failed. Sign in and try again.");
      }
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative">
      <div className={mode === "fade" ? "max-h-64 overflow-hidden" : "hidden"}>{children}</div>
      {mode === "fade" ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-bg to-transparent" />
      ) : null}
      <div className="relative z-10 mt-4 rounded-xl border border-claret/30 bg-card p-6 text-center shadow-sm">
        <p className="text-xs font-bold uppercase tracking-widest text-claret">Premium article</p>
        <p className="mt-2 font-serif text-xl font-semibold">
          Unlock for {currency} {price.toLocaleString()}
        </p>
        <p className="mt-1 text-sm text-mute">One-time purchase · no subscription required</p>
        <button
          type="button"
          disabled={busy}
          onClick={buy}
          className="mt-4 rounded-lg bg-claret px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50"
        >
          {busy ? "Processing…" : "Buy access"}
        </button>
        {msg ? <p className="mt-2 text-sm text-mute">{msg}</p> : null}
      </div>
    </div>
  );
}
