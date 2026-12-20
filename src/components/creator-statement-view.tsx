import type { Statement } from "@/lib/news/creator-statements";

/** Client-safe money formatting. The exchange module is server-only, so it is not imported here. */
function formatMoney(cents: number, currency: string): string {
  const n = Math.trunc(Number(cents) || 0) / 100;
  return `${currency} ${n.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
}

const label: Record<string, string> = {
  pending: "Pending", available: "Available", held: "Held", paid: "Paid", reversed: "Reversed",
};
const tone: Record<string, string> = {
  pending: "bg-amber-50 text-amber-900 ring-amber-200",
  available: "bg-emerald-50 text-emerald-900 ring-emerald-200",
  held: "bg-rose-50 text-rose-900 ring-rose-200",
  paid: "bg-slate-100 text-slate-700 ring-slate-200",
  reversed: "bg-slate-100 text-slate-500 ring-slate-200",
};

/** One statement, shown to the creator and to staff. Amounts are KES; other currencies are references. */
export function CreatorStatementView({ s }: { s: Statement }) {
  const cards: [string, number, string][] = [
    ["Earned this month", s.totals.earnedCents, "text-[#07152D]"],
    ["Available for payout", s.totals.availableCents, "text-emerald-800"],
    ["Pending review period", s.totals.pendingCents, "text-amber-800"],
    ["Held for review", s.totals.heldCents, "text-rose-800"],
    ["Paid out", s.totals.paidCents, "text-slate-700"],
    ["Reversed", s.totals.reversedCents, "text-slate-500"],
  ];
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Lifetime earnings</p>
        <p className="mt-1 font-serif text-3xl font-semibold text-[#07152D]">{formatMoney(s.lifetimeEarnedCents, "KES")}</p>
        {s.reference.length ? (
          <ul className="mt-3 flex flex-wrap gap-2 text-xs text-slate-500">
            {s.reference.map((r) => (
              <li key={r.currency} className="rounded-full bg-slate-50 px-3 py-1 ring-1 ring-slate-200">
                About {formatMoney(r.amountCents, r.currency)} <span className="text-slate-400">(reference, this month)</span>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {cards.map(([name, cents, color]) => (
          <div key={name} className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{name}</p>
            <p className={`mt-1 font-serif text-xl font-semibold ${color}`}>{formatMoney(cents, "KES")}</p>
          </div>
        ))}
      </section>

      {s.holds.length ? (
        <section className="rounded-2xl border border-rose-200 bg-rose-50/60 p-5">
          <h3 className="font-semibold text-rose-900">Amounts on hold</h3>
          <p className="mt-1 text-xs text-rose-800">These amounts are not counted as available until the desk confirms them.</p>
          <ul className="mt-3 space-y-2 text-sm">
            {s.holds.map((h) => (
              <li key={h.id} className="flex flex-wrap justify-between gap-2">
                <span>{h.date} · {h.kind.replace(/_/g, " ")}</span>
                <span className="font-semibold">{formatMoney(h.amountCents, "KES")}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="font-semibold text-[#07152D]">Where it came from</h3>
        {s.byKind.length ? (
          <ul className="mt-3 divide-y divide-slate-100 text-sm">
            {s.byKind.map((k) => (
              <li key={k.kind} className="flex justify-between py-2">
                <span className="capitalize">{k.kind.replace(/_/g, " ")}</span>
                <span className="font-semibold">{formatMoney(k.amountCents, "KES")}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-slate-500">No earnings recorded for this month.</p>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="font-semibold text-[#07152D]">Every line</h3>
        <p className="mt-1 text-xs text-slate-500">Each line shows its status and why it has that status.</p>
        {s.lines.length ? (
          <div className="mt-3 overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="text-xs uppercase text-slate-500">
                <tr>
                  <th className="pb-2 pr-3">Date</th>
                  <th className="pb-2 pr-3">Source</th>
                  <th className="pb-2 pr-3">Amount</th>
                  <th className="pb-2 pr-3">Status</th>
                  <th className="pb-2">Why</th>
                </tr>
              </thead>
              <tbody>
                {s.lines.map((l) => (
                  <tr key={l.id} className="border-t border-slate-100 align-top">
                    <td className="py-2 pr-3 whitespace-nowrap">{l.date}</td>
                    <td className="py-2 pr-3 capitalize">{l.kind.replace(/_/g, " ")}</td>
                    <td className="py-2 pr-3 whitespace-nowrap">{formatMoney(l.amountCents, "KES")}</td>
                    <td className="py-2 pr-3">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${tone[l.status] || tone.pending}`}>
                        {label[l.status] || l.status}
                      </span>
                    </td>
                    <td className="py-2 text-xs text-slate-600">{l.explanation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </div>
  );
}
