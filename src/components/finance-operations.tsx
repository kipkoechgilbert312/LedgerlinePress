/** Finance Phases 2-5 screens: reader wallet, advertiser campaigns and the admin queue. */
import { useCallback, useEffect, useState } from "react";
import { finActFn, finOverviewFn, myFinCampaignsFn, myWalletFn } from "@/lib/news/finance-ops-function";

const kes = (c: unknown) => `KES ${(Number(c || 0) / 100).toLocaleString("en-KE", { minimumFractionDigits: 2 })}`;
const box = "space-y-3 rounded-xl border border-line bg-white p-4 text-sm text-ink";
const btn = "rounded-lg border border-line px-3 py-1.5 text-xs font-semibold hover:border-claret disabled:opacity-50";
const input = "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm";

function useFinance<T>(loader: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    try {
      const r: any = await loader();
      if (!r) throw new Error("The server sent no finance data.");
      setData(r);
    } catch (e) { setMsg(e instanceof Error ? e.message : "Could not load"); }
  }, [loader]);
  useEffect(() => { void load(); }, [load]);
  const run = async (d: Parameters<typeof finActFn>[0]["data"]) => {
    setBusy(true);
    setMsg("");
    try { await finActFn({ data: d }); setMsg("Done."); await load(); }
    catch (e) { setMsg(e instanceof Error ? e.message : "Failed"); }
    finally { setBusy(false); }
  };
  return { data, msg, busy, run };
}

/** Asks for each value in turn; returns null if the person cancels. */
const ask = (...labels: string[]) => {
  const out: string[] = [];
  for (const l of labels) {
    const v = window.prompt(l);
    if (v === null) return null;
    out.push(v);
  }
  return out;
};

export function ReaderWallet() {
  const { data, msg, busy, run } = useFinance<any>(myWalletFn);
  if (!data) return <p className="text-sm text-mute">{msg || "Loading wallet…"}</p>;
  return (
    <section className={box}>
      <h2 className="font-semibold">Reward wallet</h2>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {["available", "pending", "processing", "paid", "rejected"].map((k) => (
          <div key={k} className="rounded-lg border border-line p-2"><p className="text-xs capitalize text-mute">{k}</p><p className="font-semibold">{kes(data.totals[k])}</p></div>
        ))}
      </div>
      <ul className="divide-y divide-line">
        {data.rewards.map((r: any) => (
          <li key={r.id} className="flex justify-between gap-2 py-1.5">
            <span>{new Date(r.created_at).toLocaleDateString()} · {r.kind} · {r.status}{r.reason ? ` (${r.reason})` : ""}</span><span>{kes(r.amount_cents)}</span>
          </li>
        ))}
      </ul>
      {data.payments.length ? <h3 className="font-semibold">Payments</h3> : null}
      {data.payments.map((p: any) => (
        <p key={p.id}>{kes(p.amount_cents)} to {p.destination} · {p.status}{p.provider_reference ? ` · ${p.provider_reference}` : ""}{p.reason ? ` · ${p.reason}` : ""}
          {p.status === "requested" ? <button className={`${btn} ml-2`} disabled={busy} onClick={() => void run({ action: "payment_reject", id: p.id })}>Cancel</button> : null}
        </p>
      ))}
      {msg ? <p role="status">{msg}</p> : null}
    </section>
  );
}

export function AdvertiserCampaigns() {
  const { data, msg, busy, run } = useFinance<any[]>(myFinCampaignsFn);
  const [f, setF] = useState({ name: "", kes: "", daily: "" });
  return (
    <section className={`${box} mt-8`}>
      <h2 className="font-semibold">Prepaid campaigns</h2>
      <p className="text-mute">A campaign goes live once your full budget is received. Unspent money can be reused or refunded after it ends.</p>
      <input className={input} placeholder="Campaign name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
      <input className={input} type="number" placeholder="Budget (KES)" value={f.kes} onChange={(e) => setF({ ...f, kes: e.target.value })} />
      <input className={input} type="number" placeholder="Daily limit (KES, optional)" value={f.daily} onChange={(e) => setF({ ...f, daily: e.target.value })} />
      <button className={btn} disabled={busy} onClick={() => void run({ action: "campaign_create", name: f.name, kes: Number(f.kes), dailyKes: Number(f.daily) })}>Create campaign</button>
      {(data || []).map((c) => (
        <div key={c.id} className="rounded-lg border border-line p-2">
          <p className="font-semibold">{c.name} · {c.status}</p>
          <p>Budget {kes(c.budget_cents)} · paid {kes(c.funded_cents)} · spent {kes(c.spent_cents)} · remaining {kes(c.funded_cents - c.spent_cents - c.refunded_cents - c.held_cents)}</p>
          <p>Delivered {Number(c.delivered)} · reach {Number(c.reach)} · refunded {kes(c.refunded_cents)}</p>
          {c.status === "ended" && Number(c.funded_cents) > Number(c.spent_cents) + Number(c.refunded_cents) + Number(c.held_cents) ? (
            <>
            <p className="text-sm text-mute">Refunds go only to {c.payer_account || "the account that paid (not yet on record; ask the desk)"} and need two admin approvals. Due within 30 days of the request.</p>
            <button className={btn} disabled={busy || !c.payer_account} onClick={() => void run({ action: "refund_request", id: c.id })}>Request refund</button>
            </>
          ) : null}
        </div>
      ))}
      {msg ? <p role="status">{msg}</p> : null}
    </section>
  );
}

export function FinanceQueue() {
  const { data, msg, busy, run } = useFinance<any>(finOverviewFn);
  if (!data) return <p className="text-sm text-mute">{msg || "Loading queue…"}</p>;
  const B = ({ label, onClick }: { label: string; onClick: () => void }) => <button className={btn} disabled={busy} onClick={onClick}>{label}</button>;
  return (
    <div className="space-y-4">
      {msg ? <p role="status" className="text-sm font-semibold">{msg}</p> : null}
      <section className={box}>
        <h3 className="font-semibold">Payments and approvals</h3>
        <B label="New operating payment" onClick={() => { const v = ask("From: operating or float_fund", "Amount (KES)", "Pay to (number or account)", "Reason"); if (v) void run({ action: "payment_operating", to: v[0], kes: Number(v[1]), ref: v[2], note: v[3] }); }} />
        {data.payments.map((p: any) => (
          <div key={p.id} className="flex flex-wrap items-center gap-2 border-t border-line pt-2">
            <span className="mr-auto">{p.kind} · {p.name} · {kes(p.amount_cents)} · {p.destination} · {p.status} ({p.approvals}/{p.approvals_required} approvals){p.overdue ? " · OVERDUE" : ""}{p.provider_reference ? ` · ${p.provider_reference}` : ""}</span>
            {p.status === "requested" ? <B label="Approve" onClick={() => void run({ action: "payment_approve", id: p.id })} /> : null}
            {p.status === "approved" ? <B label="Mark paid" onClick={() => { const v = ask("Send the money first, then enter the M-Pesa or bank transaction code"); if (v) void run({ action: "payment_paid", id: p.id, ref: v[0] }); }} /> : null}
            {p.status === "requested" || p.status === "approved" ? <B label="Reject" onClick={() => { const v = ask("Reason"); if (v) void run({ action: "payment_reject", id: p.id, note: v[0] }); }} /> : null}
          </div>
        ))}
      </section>
      <section className={box}>
        <h3 className="font-semibold">Campaigns</h3>
        {data.campaigns.map((c: any) => (
          <div key={c.id} className="space-y-1 border-t border-line pt-2">
            <p>{c.name} · {c.advertiser} · {c.status}{c.refund_due ? " · REFUND DUE" : ""} · paid by {c.payer_account || "NOT RECORDED"}</p>
            <p>Budget {kes(c.budget_cents)} · paid {kes(c.funded_cents)} · spent {kes(c.spent_cents)}</p>
            <div className="flex flex-wrap gap-2">
              <B label="Record payment" onClick={() => { const v = ask("Amount (KES)", "Payment reference", "Number or account that paid"); if (v) void run({ action: "campaign_fund", id: c.id, kes: Number(v[0]), ref: v[1], payer: v[2] }); }} />
              {!c.payer_account ? <B label="Record paying account" onClick={() => { const v = ask("Number or account that paid"); if (v) void run({ action: "campaign_payer", id: c.id, payer: v[0] }); }} /> : null}
              <B label="Record delivery" onClick={() => { const v = ask("Spend (KES)", "Delivered actions", "Reach", "Delivery reference"); if (v) void run({ action: "campaign_spend", id: c.id, kes: Number(v[0]), delivered: Number(v[1]), reach: Number(v[2]), ref: v[3] }); }} />
              {c.status !== "ended" ? <><B label={c.status === "live" ? "Pause" : "Go live"} onClick={() => void run({ action: "campaign_status", id: c.id, to: c.status === "live" ? "paused" : "live" })} /><B label="End" onClick={() => void run({ action: "campaign_status", id: c.id, to: "ended" })} /></> : (
                <>
                  <B label="Refund unspent" onClick={() => void run({ action: "refund_request", id: c.id })} />
                  <B label="Move unspent" onClick={() => { const v = ask("Name of the campaign to move it to"); const t = v && data.campaigns.find((x: any) => x.name === v[0] && x.advertiser_id === c.advertiser_id && x.id !== c.id); if (t) void run({ action: "campaign_move", id: c.id, to: t.id }); }} />
                </>
              )}
            </div>
          </div>
        ))}
      </section>
      <section className={box}>
        <h3 className="font-semibold">Unpaid rewards</h3>
        {data.rewards.map((r: any) => (
          <div key={r.id} className="flex flex-wrap items-center gap-2 border-t border-line pt-2">
            <span className="mr-auto">{r.name} · {r.kind} · {kes(r.amount_cents)} · {r.status}</span>
            <B label="Reject" onClick={() => { const v = ask("Reason shown to the reader"); if (v) void run({ action: "reward_reject", id: r.id, note: v[0] }); }} />
          </div>
        ))}
      </section>
      <section className={box}>
        <h3 className="font-semibold">Share fraud rules</h3>
        {data.settings.map((s: any) => (
          <p key={s.key}>{s.key.replaceAll("_", " ")}: <span className="break-all">{s.value}</span>{" "}
            <B label="Edit" onClick={() => { const v = window.prompt(s.key, s.value); if (v !== null) void run({ action: "fraud_setting", id: s.key, note: v }); }} /></p>
        ))}
      </section>
    </div>
  );
}
