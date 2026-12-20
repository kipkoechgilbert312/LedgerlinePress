import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { listPredictionsFn } from "@/lib/news/api-functions";

/** Compact attractive strip for home / community */
export function PredictionsStrip({ placement = "home" }: { placement?: string }) {
  const [rows, setRows] = useState<any[]>([]);
  useEffect(() => {
    void listPredictionsFn({ data: { placement, limit: 5 } })
      .then((r) => {
        if (r.featureEnabled) setRows(r.predictions || []);
      })
      .catch(() => {});
  }, [placement]);
  if (!rows.length) return null;
  return (
    <section className="mx-auto max-w-6xl px-3 py-4">
      <div className="flex items-baseline justify-between">
        <h2 className="font-serif text-lg text-claret sm:text-xl">⚽ Match predictions</h2>
        <Link to="/predictions" className="text-sm text-claret underline">
          Full table
        </Link>
      </div>
      <div className="mt-2 overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[480px] text-left text-sm">
          <thead>
            <tr className="bg-ink text-paper text-xs">
              <th className="px-2 py-2">Match</th>
              <th className="px-2 py-2">Tip</th>
              <th className="px-2 py-2">%</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p, i) => (
              <tr key={p.id} className={i % 2 ? "bg-paper" : "bg-card"}>
                <td className="px-2 py-2 font-medium">
                  {p.home_team && p.away_team ? `${p.home_team} vs ${p.away_team}` : p.match_label}
                </td>
                <td className="px-2 py-2">
                  {p.locked ? (
                    <Link to="/predictions" className="text-xs font-semibold text-claret">
                      Unlock
                    </Link>
                  ) : (
                    p.prediction
                  )}
                </td>
                <td className="px-2 py-2 text-xs">{p.confidence}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
