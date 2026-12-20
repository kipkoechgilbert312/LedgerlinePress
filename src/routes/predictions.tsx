import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import {
  getHome,
  listPredictionsFn,
  unlockPredictionFn,
  getFeatureTermsFn,
  getPaymentLogosFn,
} from "@/lib/news/api-functions";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass } from "@/components/ui";
import { MpesaStkPrompt } from "@/components/mpesa-stk-prompt";
import { PageAd } from "@/components/page-ad";
import { PaymentMethodBadges } from "@/components/payment-method-badges";

export const Route = createFileRoute("/predictions")({
  loader: async () => {
    const [home, data, terms, logos] = await Promise.all([
      getHome(),
      listPredictionsFn({ data: { placement: "football", limit: 40 } }),
      getFeatureTermsFn({ data: { key: "predictions" } }).catch(() => ({ terms: null })),
      getPaymentLogosFn().catch(() => ({ logos: [] })),
    ]);
    return {
      chrome: home.chrome,
      predictions: data.predictions,
      featureEnabled: data.featureEnabled,
      terms: terms?.terms ?? null,
      logos: logos.logos,
    };
  },
  head: () => ({
    meta: [
      { title: "Football predictions · Ledgerline" },
      { name: "description", content: "Match tips and premium football predictions." },
    ],
  }),
  component: PredictionsPage,
});

function PredictionsPage() {
  const { chrome, predictions, featureEnabled, terms, logos } = Route.useLoaderData();
  const { user } = useCurrentUserState();
  const [payId, setPayId] = useState<string | null>(null);
  const [payAmount, setPayAmount] = useState(0);
  const [note, setNote] = useState("");

  if (!featureEnabled) {
    return (
      <SiteFrame chrome={chrome}>
        <p className="py-12 text-center text-mute">Predictions are currently disabled by LedgerlinePress.</p>
      </SiteFrame>
    );
  }

  async function unlockAfterPay(id: string) {
    try {
      await unlockPredictionFn({ data: { predictionId: id, method: "mpesa" } });
      setNote("Unlocked. Refresh to see full tip.");
      setTimeout(() => window.location.reload(), 800);
    } catch (e: any) {
      setNote(String(e?.message || e));
    }
  }

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-5xl px-3 py-6 sm:py-8">
        <PageAd pageKey="predictions" className="mb-4" />
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-serif text-2xl text-claret sm:text-3xl">Football predictions</h1>
            <p className="mt-1 text-sm text-mute">
              Tips for upcoming matches. Premium rows unlock after payment.
            </p>
          </div>
          <Link
            to="/how-it-works/$key"
            params={{ key: "predictions" }}
            className="rounded-lg border border-claret/40 bg-claret/5 px-3 py-1.5 text-sm font-semibold text-claret"
          >
            Click here to read how it works →
          </Link>
        </div>
        {terms?.summary ? (
          <p className="mt-3 rounded-lg border border-line bg-card px-3 py-2 text-sm text-mute">{terms?.summary}</p>
        ) : null}
        <p className="mt-2 text-xs text-mute">Predictions are opinions only — not gambling services.</p>
        <div className="mt-3">
          <PaymentMethodBadges logos={logos} featureKey="predictions" />
        </div>

        {/* Enticing table */}
        <div className="mt-6 overflow-x-auto rounded-xl border border-line shadow-sm">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="bg-claret text-paper">
                <th className="px-3 py-3 font-semibold">Match</th>
                <th className="px-3 py-3 font-semibold">League</th>
                <th className="px-3 py-3 font-semibold">Kick-off</th>
                <th className="px-3 py-3 font-semibold">Tip</th>
                <th className="px-3 py-3 font-semibold">Confidence</th>
                <th className="px-3 py-3 font-semibold">Access</th>
              </tr>
            </thead>
            <tbody>
              {(predictions || []).map((p: any, i: number) => (
                <tr
                  key={p.id}
                  className={i % 2 === 0 ? "bg-card" : "bg-paper"}
                >
                  <td className="px-3 py-3 font-semibold text-ink">
                    {p.home_team && p.away_team
                      ? `${p.home_team} vs ${p.away_team}`
                      : p.match_label}
                  </td>
                  <td className="px-3 py-3 text-mute">{p.league || "—"}</td>
                  <td className="px-3 py-3 text-mute">
                    {p.kickoff_at ? new Date(p.kickoff_at).toLocaleString() : "TBC"}
                  </td>
                  <td className="px-3 py-3">
                    {p.locked ? (
                      <span className="rounded bg-claret/10 px-2 py-0.5 text-xs font-semibold text-claret">
                        🔒 Premium
                      </span>
                    ) : (
                      <span className="font-semibold text-green-800">{p.prediction}</span>
                    )}
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-16 overflow-hidden rounded-full bg-line">
                        <div
                          className="h-full rounded-full bg-claret"
                          style={{ width: `${Math.min(100, p.confidence || 0)}%` }}
                        />
                      </div>
                      <span className="text-xs">{p.confidence}%</span>
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    {p.locked ? (
                      <button
                        type="button"
                        className="text-xs font-semibold text-claret underline"
                        onClick={() => {
                          setPayId(p.id);
                          setPayAmount(p.price_cents || 5000);
                        }}
                      >
                        Unlock KSh {((p.price_cents || 5000) / 100).toLocaleString()}
                      </button>
                    ) : (
                      <span className="text-xs text-green-700">Open</span>
                    )}
                  </td>
                </tr>
              ))}
              {!predictions?.length ? (
                <tr>
                  <td colSpan={6} className="px-3 py-8 text-center text-mute">
                    No live predictions yet. Check back soon.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        {payId ? (
          <div className="mt-6 max-w-md">
            {!user ? (
              <p className="text-sm">
                <Link to="/join" className="font-semibold text-claret">
                  Register
                </Link>{" "}
                to unlock.
              </p>
            ) : (
              <MpesaStkPrompt
                featureKey="predictions"
                amountCents={payAmount}
                refId={payId}
                description="Prediction unlock"
                onPrompted={() => {
                  setNote("After PIN confirm, unlock will apply.");
                  void unlockPredictionFn({ data: { predictionId: payId, method: "mpesa" } });
                }}
              />
            )}
            <button type="button" className="mt-2 text-xs underline" onClick={() => setPayId(null)}>
              Cancel
            </button>
          </div>
        ) : null}
        {note ? <p className="mt-3 text-sm text-green-800">{note}</p> : null}
      </div>
</SiteFrame>
  );
}
