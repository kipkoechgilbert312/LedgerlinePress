/**
 * Admin: the financial position of every pool, the journal, and the actions that post to it.
 * Every action asks for a reference, so each entry is traceable.
 */
import { useEffect, useState } from "react";
import { FinanceQueue } from "@/components/finance-operations";
import { BarChart, ChartCard, DonutChart } from "@/components/admin-charts";
import { finPositionFn, finDepositFn, finRevenueFn, finAllocateFn, finTransferFn, finSaveSettingsFn, finComplianceFn, finConfirmComplianceFn, finRevokeComplianceFn } from "@/lib/news/api-functions";

const kr = (cents: number) => `KES ${(Number(cents || 0) / 100).toLocaleString("en-KE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const field = "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-claret";
const label = "mb-1 block text-xs font-semibold text-mute";
const POOLS: Record<string, string> = {
  bank_cash: "Bank and M-Pesa cash",
  reader_pool: "Reader rewards pool",
  author_pool: "Author rewards pool",
  operating: "Operating costs",
  float_fund: "Operating float",
  revenue_collected: "Collected revenue awaiting allocation",
};

const AREA_TITLE: Record<string, string> = {
  tax: "Kenyan tax obligations",
  payout: "Payout obligations (reader and author payments)",
  advertising: "Advertising obligations (advertiser payments and refunds)",
};
const BASIS_LABEL: Record<string, string> = {
  accountant: "Accountant",
  lawyer: "Lawyer",
  admin_self_review: "Admin self-review (no advisor available)",
};

function ComplianceChecklist() {
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState("");
  const [drafts, setDrafts] = useState<Record<string, { basis: string; ref: string; notes: string }>>({});
  async function load() {
    try {
      setData(await finComplianceFn());
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not load the checklist");
    }
  }
  useEffect(() => {
    void load();
  }, []);
  if (!data) return err ? <p className="text-sm text-rose-700">{err}</p> : <p className="text-sm text-mute">Loading checklist…</p>;
  return (
    <div className="space-y-4 rounded-xl border border-line bg-white p-5">
      <div>
        <p className="font-semibold text-ink">Compliance checklist</p>
        <p className="mt-1 text-xs text-mute">
          Confirm each obligation with your accountant or lawyer when you can. If none is available, you can record your own review
          (basis: admin self-review). That records your judgment and who made it. It is not legal or tax advice, so take advice before launch.
          {" "}Payments stay disabled until all three are confirmed.
        </p>
        <p className={"mt-2 text-sm font-semibold " + (data.paymentsAllowed ? "text-emerald-800" : "text-amber-800")}>
          {data.paymentsAllowed ? "All three confirmed. Payments may be enabled." : "Payments are disabled until all three are confirmed."}
        </p>
      </div>
      {err ? <p className="text-sm text-rose-700">{err}</p> : null}
      <ul className="divide-y divide-line rounded-lg border border-line">
        {data.items.map((it: any) => {
          const d = drafts[it.area] || { basis: "admin_self_review", ref: "", notes: "" };
          const set = (patch: Partial<{ basis: string; ref: string; notes: string }>) => setDrafts({ ...drafts, [it.area]: { ...d, ...patch } });
          const confirmed = it.status === "confirmed";
          return (
            <li key={it.area} className="space-y-3 px-4 py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-ink">{AREA_TITLE[it.area]}</p>
                <span className={"rounded-full px-2.5 py-1 text-[11px] font-bold uppercase " + (confirmed ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900")}>
                  {confirmed ? "Confirmed" : "Not confirmed"}
                </span>
              </div>
              {confirmed ? (
                <div className="space-y-2">
                  <p className="text-xs text-mute">
                    By {it.confirmedBy || "admin"} on {it.confirmedAt ? new Date(it.confirmedAt).toLocaleDateString() : "—"} · {BASIS_LABEL[it.basis] || it.basis}
                    {it.advisorReference ? ` · reference ${it.advisorReference}` : ""}
                  </p>
                  <button type="button" className="h-8 rounded-full border border-line px-3 text-xs font-semibold text-ink"
                    onClick={async () => {
                      const reason = window.prompt("Why is this confirmation being withdrawn?");
                      if (!reason) return;
                      try {
                        setData(await finRevokeComplianceFn({ data: { area: it.area, reason } }));
                      } catch (e) {
                        setErr(e instanceof Error ? e.message : "Could not withdraw");
                      }
                    }}>
                    Withdraw confirmation
                  </button>
                </div>
              ) : (
                <div className="grid gap-3 md:grid-cols-3">
                  <select className={field} value={d.basis} onChange={(e) => set({ basis: e.target.value })}>
                    <option value="accountant">Accountant</option>
                    <option value="lawyer">Lawyer</option>
                    <option value="admin_self_review">Admin self-review (no advisor)</option>
                  </select>
                  <input className={field} placeholder="Advisor reference (if an advisor reviewed)" value={d.ref} onChange={(e) => set({ ref: e.target.value })} />
                  <button type="button" className="h-10 rounded-full bg-claret px-4 text-sm font-semibold text-white"
                    onClick={async () => {
                      setErr("");
                      try {
                        setData(await finConfirmComplianceFn({ data: { area: it.area, basis: d.basis, advisorReference: d.ref, notes: d.notes } }));
                      } catch (e) {
                        setErr(e instanceof Error ? e.message : "Could not confirm");
                      }
                    }}>
                    Confirm
                  </button>
                  {d.basis === "admin_self_review" ? (
                    <textarea className={field + " md:col-span-3"} rows={3} placeholder="What you checked, which official sources you used, and why you are satisfied (at least 40 characters)" value={d.notes} onChange={(e) => set({ notes: e.target.value })} />
                  ) : null}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Card({ title, value, note }: { title: string; value: string; note?: string }) {
  return (
    <div className="rounded-xl border border-line bg-white p-4">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-mute">{title}</p>
      <p className="mt-1 font-serif text-2xl text-ink">{value}</p>
      {note ? <p className="mt-0.5 text-xs text-mute">{note}</p> : null}
    </div>
  );
}

export function FinancePanel() {
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [dep, setDep] = useState({ target: "reader_pool", kes: "", reference: "", note: "" });
  const [rev, setRev] = useState({ kes: "", reference: "", note: "" });
  const [alloc, setAlloc] = useState({ kes: "", reference: "" });
  const [tr, setTr] = useState({ from: "operating", to: "float_fund", kes: "", reference: "" });
  const [set, setSet] = useState<any>(null);

  async function load() {
    try {
      const r: any = await finPositionFn();
      if (!r?.settings) throw new Error("The server sent no finance data. Sign out, sign in and try again.");
      setData(r);
      setSet(r.settings);
      setErr("");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not load the financial position");
    }
  }
  useEffect(() => {
    void load();
  }, []);

  async function run(fn: () => Promise<any>, ok: (r: any) => string, reset?: () => void) {
    setBusy(true);
    setErr("");
    setMsg("");
    try {
      const r = await fn();
      setMsg(ok(r));
      reset?.();
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "The action could not be completed. Nothing was posted.");
    } finally {
      setBusy(false);
    }
  }

  if (!data) return err ? <p className="text-sm text-rose-700">{err}</p> : <p className="text-sm text-mute">Loading the financial position…</p>;
  const acc: Record<string, number> = Object.fromEntries(data.position.accounts.map((a: any) => [a.code, a.balanceCents]));
  const s = data.settings;
  const kesToCents = (v: string) => Math.floor(Number(v || 0) * 100);

  return (
    <section className="space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-claret">Ledger</p>
        <h2 className="mt-1 font-serif text-3xl tracking-tight text-ink">Finance</h2>
        <p className="mt-1 max-w-2xl text-sm text-mute">
          Every pool is kept separately. Money can never be spent beyond its balance, and every entry keeps its source, reference and admin.
        </p>
      </div>

      {msg ? <p className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{msg}</p> : null}
      {err ? <p className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">{err}</p> : null}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Card title="Bank and M-Pesa cash" value={kr(acc.bank_cash)} note="Real money held" />
        <Card title="Reader rewards pool" value={kr(acc.reader_pool)} note={`${s.split_reader_percent}% of revenue`} />
        <Card title="Author rewards pool" value={kr(acc.author_pool)} note={`${s.split_author_percent}% of revenue`} />
        <Card title="Operating costs" value={kr(acc.operating)} note={`${s.split_operating_percent}% of revenue`} />
        <Card title="Operating float" value={kr(acc.float_fund)} />
        <Card title="Revenue awaiting allocation" value={kr(acc.revenue_collected)} />
        <Card title="Reserved for pending rewards" value={kr(data.position.reservedCents)} note="Held during the holding period (Phase 2)" />
        <Card title="Pending payments" value={kr(data.position.pendingPaymentsCents)} note="Payouts are Phase 5" />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <ChartCard title="Where the money sits" subtitle="Balance by account, KES">
          <BarChart
            data={(data.position.accounts || []).map((a: any) => ({ label: String(a.code || "").replace(/_/g, " "), value: Number(a.balanceCents || 0) / 100 }))}
            format={(n) => Math.round(n).toLocaleString("en-KE")}
            ariaLabel="Balance by account in Kenya shillings"
          />
        </ChartCard>
        <ChartCard title="Reserved and pending" subtitle="Money set aside for what is still owed">
          <DonutChart
            slices={[
              { label: "Reserved for pending rewards", value: Number(data.position.reservedCents || 0) },
              { label: "Pending payments", value: Number(data.position.pendingPaymentsCents || 0) },
            ]}
            format={(n) => kr(n)}
            ariaLabel="Reserved and pending amounts"
          />
        </ChartCard>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-line bg-white p-5">
          <p className="font-semibold text-ink">Deposit real money</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><span className={label}>Where it goes</span>
              <select className={field} value={dep.target} onChange={(e) => setDep({ ...dep, target: e.target.value })}>
                <option value="reader_pool">Reader rewards pool</option>
                <option value="author_pool">Author rewards pool</option>
                <option value="operating">Operating costs</option>
                <option value="float_fund">Operating float</option>
              </select></div>
            <div><span className={label}>Amount (KES)</span><input className={field} inputMode="decimal" value={dep.kes} onChange={(e) => setDep({ ...dep, kes: e.target.value })} /></div>
            <div><span className={label}>Transaction reference</span><input className={field} value={dep.reference} onChange={(e) => setDep({ ...dep, reference: e.target.value })} placeholder="e.g. MPESA QWE123" /></div>
            <div><span className={label}>Note</span><input className={field} value={dep.note} onChange={(e) => setDep({ ...dep, note: e.target.value })} /></div>
          </div>
          <button type="button" disabled={busy} className="h-10 rounded-full bg-claret px-5 text-sm font-semibold text-white disabled:opacity-60"
            onClick={() => run(() => finDepositFn({ data: { target: dep.target, kes: Number(dep.kes), reference: dep.reference, note: dep.note } }), () => "Deposit recorded.", () => setDep({ ...dep, kes: "", reference: "", note: "" }))}>
            Record deposit
          </button>
        </div>

        <div className="space-y-3 rounded-xl border border-line bg-white p-5">
          <p className="font-semibold text-ink">Record collected revenue</p>
          <p className="text-xs text-mute">Advertising and other revenue that has been received. It stays here until you allocate it.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><span className={label}>Amount (KES)</span><input className={field} inputMode="decimal" value={rev.kes} onChange={(e) => setRev({ ...rev, kes: e.target.value })} /></div>
            <div><span className={label}>Transaction reference</span><input className={field} value={rev.reference} onChange={(e) => setRev({ ...rev, reference: e.target.value })} /></div>
          </div>
          <button type="button" disabled={busy} className="h-10 rounded-full bg-claret px-5 text-sm font-semibold text-white disabled:opacity-60"
            onClick={() => run(() => finRevenueFn({ data: { kes: Number(rev.kes), reference: rev.reference, note: "" } }), () => "Revenue recorded.", () => setRev({ kes: "", reference: "", note: "" }))}>
            Record revenue
          </button>
        </div>

        <div className="space-y-3 rounded-xl border border-line bg-white p-5">
          <p className="font-semibold text-ink">Allocate revenue to the pools</p>
          <p className="text-xs text-mute">
            Split: {s.split_reader_percent}% reader rewards, {s.split_author_percent}% author rewards, {s.split_operating_percent}% operating costs. Rounding goes to operating costs.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><span className={label}>Amount (KES)</span><input className={field} inputMode="decimal" value={alloc.kes} onChange={(e) => setAlloc({ ...alloc, kes: e.target.value })} /></div>
            <div><span className={label}>Transaction reference</span><input className={field} value={alloc.reference} onChange={(e) => setAlloc({ ...alloc, reference: e.target.value })} /></div>
          </div>
          <button type="button" disabled={busy} className="h-10 rounded-full bg-claret px-5 text-sm font-semibold text-white disabled:opacity-60"
            onClick={() => run(() => finAllocateFn({ data: { kes: Number(alloc.kes), reference: alloc.reference } }), (r) => `Allocated ${kr(r ? Math.floor(kesToCents(alloc.kes)) : 0)}.`, () => setAlloc({ kes: "", reference: "" }))}>
            Allocate
          </button>
        </div>

        <div className="space-y-3 rounded-xl border border-line bg-white p-5">
          <p className="font-semibold text-ink">Transfer between operating pools</p>
          <p className="text-xs text-mute">Allowed only between operating costs and the operating float.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><span className={label}>From</span>
              <select className={field} value={tr.from} onChange={(e) => setTr({ ...tr, from: e.target.value })}>
                <option value="operating">Operating costs</option><option value="float_fund">Operating float</option>
              </select></div>
            <div><span className={label}>To</span>
              <select className={field} value={tr.to} onChange={(e) => setTr({ ...tr, to: e.target.value })}>
                <option value="float_fund">Operating float</option><option value="operating">Operating costs</option>
              </select></div>
            <div><span className={label}>Amount (KES)</span><input className={field} inputMode="decimal" value={tr.kes} onChange={(e) => setTr({ ...tr, kes: e.target.value })} /></div>
            <div><span className={label}>Transaction reference</span><input className={field} value={tr.reference} onChange={(e) => setTr({ ...tr, reference: e.target.value })} /></div>
          </div>
          <button type="button" disabled={busy} className="h-10 rounded-full bg-claret px-5 text-sm font-semibold text-white disabled:opacity-60"
            onClick={() => run(() => finTransferFn({ data: { from: tr.from, to: tr.to, kes: Number(tr.kes), reference: tr.reference } }), () => "Transfer recorded.", () => setTr({ ...tr, kes: "", reference: "" }))}>
            Transfer
          </button>
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-line bg-white p-5">
        <p className="font-semibold text-ink">Settings</p>
        <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {[
            ["split_reader_percent", "Reader share (%)"],
            ["split_author_percent", "Author share (%)"],
            ["split_operating_percent", "Operating share (%)"],
            ["holding_hours", "Holding period (hours)"],
            ["approval_threshold_cents", "Two-admin threshold (cents)"],
            ["refund_days", "Unspent campaign refund (days)"],
          ].map(([k, l]) => (
            <div key={k}><span className={label}>{l}</span>
              <input className={field} inputMode="numeric" value={set?.[k] ?? ""} onChange={(e) => setSet({ ...set, [k]: Number(e.target.value) })} /></div>
          ))}
        </div>
        <p className="text-xs text-mute">Two-admin threshold is in cents: 5000000 = KES 50,000. The three shares must add up to 100.</p>
        <button type="button" disabled={busy} className="h-10 rounded-full border border-line px-5 text-sm font-semibold text-ink disabled:opacity-60"
          onClick={() => run(() => finSaveSettingsFn({ data: { split_reader_percent: set.split_reader_percent, split_author_percent: set.split_author_percent, split_operating_percent: set.split_operating_percent, holding_hours: set.holding_hours, approval_threshold_cents: set.approval_threshold_cents, refund_days: set.refund_days } }), () => "Settings saved.")}>
          Save settings
        </button>
      </div>

      <ComplianceChecklist />
      <FinanceQueue />

      <div className="space-y-3">
        <p className="font-semibold text-ink">Journal (latest {data.journal.length})</p>
        <div className="overflow-x-auto rounded-xl border border-line bg-white">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead className="bg-paper text-[10px] font-bold uppercase tracking-wide text-mute">
              <tr><th className="px-3 py-2">When</th><th className="px-3 py-2">Type</th><th className="px-3 py-2">Reference</th><th className="px-3 py-2">Description</th><th className="px-3 py-2 text-right">Amount</th><th className="px-3 py-2">Admin</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.journal.map((j: any) => (
                <tr key={j.id}>
                  <td className="px-3 py-2 text-mute">{j.at ? new Date(j.at).toLocaleString() : ""}</td>
                  <td className="px-3 py-2 capitalize text-ink">{j.type}</td>
                  <td className="px-3 py-2 font-mono text-ink">{j.reference}</td>
                  <td className="px-3 py-2 text-ink">{j.description || "—"}</td>
                  <td className="px-3 py-2 text-right tabular-nums text-ink">{kr(j.amountCents)}</td>
                  <td className="px-3 py-2 text-mute">{j.by === "system" ? "System" : j.by.slice(0, 8)}</td>
                </tr>
              ))}
              {!data.journal.length ? <tr><td colSpan={6} className="px-3 py-6 text-center text-mute">No entries yet.</td></tr> : null}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-mute">Accounts: {Object.values(POOLS).join(" · ")}.</p>
      </div>
    </section>
  );
}
