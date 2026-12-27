/**
 * Admin: reward policy at a glance. Pools for readers and authors, what was credited in the last
 * 30 days, where funding came from, open fraud flags, ad revenue allocation and the ledger.
 */
import { useEffect, useState } from "react";
import { rewardPolicyReportFn, allocateAdRevenueFn, clearRewardFlagFn, rewardPoolLedgerFn, addRewardPoolFundingFn } from "@/lib/news/api-functions";

const kr = (cents: number) => `KES ${(Number(cents || 0) / 100).toFixed(2)}`;
const KIND_LABEL: Record<string, string> = {
  reader_read: "Article reads",
  reader_share: "Shares",
  reader_like: "Likes",
  reader_react: "Reactions",
  comment: "Comments",
  referral: "Invite shares",
};
const field = "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-claret";

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl border border-line bg-white p-4">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-mute">{label}</p>
      <p className="mt-1 font-serif text-2xl text-ink">{value}</p>
      {sub ? <p className="mt-0.5 text-xs text-mute">{sub}</p> : null}
    </div>
  );
}

export function RewardPolicyPanel() {
  const [data, setData] = useState<any>(null);
  const [ledger, setLedger] = useState<any>(null);
  const [revenue, setRevenue] = useState("");
  const [fundKes, setFundKes] = useState("");
  const [busy, setBusy] = useState(false);
  const [period, setPeriod] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  async function load() {
    try {
      const [r, l] = await Promise.all([rewardPolicyReportFn(), rewardPoolLedgerFn()]);
      setData(r);
      setLedger(l);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not load the report");
    }
  }
  useEffect(() => {
    void load();
  }, []);

  if (!data) return err ? <p className="text-sm text-rose-700">{err}</p> : <p className="text-sm text-mute">Loading reward report…</p>;
  const { report, flags } = data;

  return (
    <div className="space-y-5 rounded-xl border border-line p-4">
      <div>
        <p className="text-sm font-semibold text-ink">Reward policy report</p>
        <p className="text-xs text-mute">Readers and authors draw from separate pools.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Reader pool available" value={kr(report.reader.fundedCents - report.reader.paidCents)} sub={`Funded ${kr(report.reader.fundedCents)} · paid ${kr(report.reader.paidCents)}`} />
        <Stat label="Author pool available" value={kr(report.author.fundedCents - report.author.paidCents)} sub={`Funded ${kr(report.author.fundedCents)} · paid ${kr(report.author.paidCents)}`} />
        <Stat label="Credited, last 30 days" value={kr(report.credits30d.reduce((a: number, c: any) => a + c.totalCents, 0))} sub={`${report.credits30d.reduce((a: number, c: any) => a + c.count, 0)} rewards`} />
        <Stat label="Open fraud flags" value={String(report.openFlags)} sub={report.openFlags ? "Review below" : "None"} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-mute">Credited by action, last 30 days</p>
          <ul className="divide-y divide-line rounded-lg border border-line bg-white text-sm">
            {report.credits30d.map((c: any) => (
              <li key={c.kind} className="flex justify-between px-3 py-2">
                <span className="text-ink">{KIND_LABEL[c.kind] || c.kind}</span>
                <span className="text-mute">{c.count} · {kr(c.totalCents)}</span>
              </li>
            ))}
            {!report.credits30d.length ? <li className="px-3 py-2 text-mute">No rewards in the last 30 days.</li> : null}
          </ul>
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-mute">Funding by source</p>
          <ul className="divide-y divide-line rounded-lg border border-line bg-white text-sm">
            {report.fundingBySource.map((c: any) => (
              <li key={c.kind} className="flex justify-between px-3 py-2">
                <span className="text-ink">{c.kind.replace(/:(reader|author)$/, " · $1 pool").replace(/_/g, " ")}</span>
                <span className="text-mute">{kr(c.totalCents)}</span>
              </li>
            ))}
            {!report.fundingBySource.length ? <li className="px-3 py-2 text-mute">No funding yet.</li> : null}
          </ul>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-3 rounded-lg border border-line bg-white p-4">
          <p className="text-sm font-semibold text-ink">Add funding to the pools</p>
          <p className="text-xs text-mute">The amount is split between the reader and author pools using the share set in Reader earn.</p>
          <input className={field} inputMode="decimal" placeholder="Amount to add (KES)" value={fundKes} onChange={(e) => setFundKes(e.target.value)} />
          <button
            type="button"
            disabled={busy}
            className="h-10 rounded-full bg-claret px-5 text-sm font-semibold text-white disabled:opacity-60"
            onClick={async () => {
              setErr("");
              setMsg("");
              const cents = Math.round(Number(fundKes) * 100);
              if (!cents || cents <= 0) return setErr("Enter an amount above zero.");
              setBusy(true);
              try {
                const r: any = await addRewardPoolFundingFn({ data: { cents, note: "Admin funding" } });
                setMsg(`Added ${kr(cents)}: ${kr(r.readerCents)} to the reader pool, ${kr(r.authorCents)} to the author pool.`);
                setFundKes("");
                await load();
              } catch (e) {
                setErr(e instanceof Error ? e.message : "Funding could not be added. Please try again.");
              } finally {
                setBusy(false);
              }
            }}
          >
            Add funding
          </button>
          {msg ? <p className="text-sm text-emerald-800">{msg}</p> : null}
          {err ? <p className="text-sm text-rose-700">{err}</p> : null}
        </div>

        <div className="space-y-3 rounded-lg border border-line bg-white p-4">
          <p className="text-sm font-semibold text-ink">Add ad revenue to the pool</p>
          <p className="text-xs text-mute">The share is set in the form above (default 20%). Enter the net revenue for the period.</p>
          <input className={field} inputMode="decimal" placeholder="Net ad revenue (KES)" value={revenue} onChange={(e) => setRevenue(e.target.value)} />
          <input className={field} placeholder="Period, e.g. December 2026" value={period} onChange={(e) => setPeriod(e.target.value)} />
          <button
            type="button"
            className="h-10 rounded-full bg-claret px-5 text-sm font-semibold text-white"
            onClick={async () => {
              setErr("");
              setMsg("");
              try {
                const r: any = await allocateAdRevenueFn({ data: { netRevenueCents: Math.round(Number(revenue) * 100), period } });
                setMsg(`Added ${kr(r.allocatedCents)} to the pools (${r.percent}% of ${kr(r.revenueCents)}).`);
                setRevenue("");
                setPeriod("");
                await load();
              } catch (e) {
                setErr(e instanceof Error ? e.message : "Could not allocate");
              }
            }}
          >
            Allocate
          </button>
          {msg ? <p className="text-sm text-emerald-800">{msg}</p> : null}
          {err ? <p className="text-sm text-rose-700">{err}</p> : null}
        </div>

        <div className="space-y-3 rounded-lg border border-line bg-white p-4">
          <p className="text-sm font-semibold text-ink">Fraud flags</p>
          {!flags.length ? <p className="text-sm text-mute">No accounts are on hold.</p> : null}
          <ul className="divide-y divide-line text-sm">
            {flags.map((f: any) => (
              <li key={f.id} className="flex items-center justify-between gap-3 py-2">
                <span className="min-w-0">
                  <span className="font-medium text-ink">{f.name}</span>
                  <span className="block text-xs text-mute">{f.reason} · {f.createdAt ? new Date(f.createdAt).toLocaleDateString() : ""}</span>
                </span>
                <button
                  type="button"
                  className="h-8 shrink-0 rounded-full border border-line px-3 text-xs font-semibold text-ink"
                  onClick={async () => {
                    await clearRewardFlagFn({ data: { flagId: f.id } });
                    await load();
                  }}
                >
                  Clear
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {ledger ? (
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-mute">Pool ledger (latest 50)</p>
          <ul className="max-h-64 divide-y divide-line overflow-y-auto rounded-lg border border-line bg-white text-xs">
            {ledger.entries.map((e: any) => (
              <li key={e.id} className="flex justify-between gap-3 px-3 py-2">
                <span className="text-ink">{e.kind.replace(/:(reader|author)$/, " · $1 pool")} · {e.note || "—"}</span>
                <span className="shrink-0 text-mute">{kr(e.amountCents)} · {e.createdAt ? new Date(e.createdAt).toLocaleDateString() : ""}</span>
              </li>
            ))}
            {!ledger.entries.length ? <li className="px-3 py-2 text-mute">No entries yet.</li> : null}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
