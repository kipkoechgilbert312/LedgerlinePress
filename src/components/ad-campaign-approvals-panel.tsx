/**
 * Advertising approvals (admin). Shows every self-serve campaign, filtered by status, with the actions
 * valid for each one. Approve, reject (reason required), pause, resume, complete, and confirm payment
 * (provider reference required). Advertisers see the same status and the reason written here.
 */
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { adminListAdCampaignsFn, adminReviewAdCampaignFn } from "@/lib/news/self-serve-ads-function";
import { markCampaignPaidFn } from "@/lib/news/self-serve-ads-function";
import { BarChart, ChartCard, StatTile } from "@/components/admin-charts";

type Campaign = {
  id: string;
  title: string;
  business_name: string;
  status: string;
  placement_name?: string;
  amount_cents: number;
  start_date?: string;
  end_date?: string;
  admin_notes?: string;
  created_at?: string;
  paid_at?: string | null;
};
type Flash = { text: string; tone: "ok" | "error" } | null;
type Pending = { id: string; action: "approve" | "reject" | "pause" | "resume" | "complete" | "paid" } | null;

const FILTERS: [string, string][] = [
  ["pending_review", "Awaiting approval"],
  ["awaiting_payment", "Awaiting payment"],
  ["scheduled", "Scheduled"],
  ["live", "Live"],
  ["paused", "Paused"],
  ["rejected", "Rejected"],
  ["completed", "Completed"],
  ["all", "All"],
];
const STATUS_TONE: Record<string, string> = {
  pending_review: "bg-amber-100 text-amber-900",
  awaiting_payment: "bg-orange-100 text-orange-900",
  scheduled: "bg-indigo-100 text-indigo-800",
  live: "bg-emerald-100 text-emerald-800",
  paused: "bg-slate-200 text-slate-800",
  rejected: "bg-rose-100 text-rose-800",
  completed: "bg-blue-100 text-blue-800",
};
const kes = (cents: number) => `KES ${(Number(cents || 0) / 100).toLocaleString("en-KE")}`;
const errText = (e: unknown, fallback: string) => (e as { message?: string } | null)?.message || fallback;
const card = "rounded-2xl border border-line bg-white shadow-sm";
const input = "mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus:border-claret focus:outline-none focus:ring-2 focus:ring-claret/15";
const btnPrimary = "inline-flex items-center justify-center rounded-lg bg-claret px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 disabled:opacity-50";
const btnGhost = "inline-flex items-center justify-center rounded-lg border border-line bg-white px-3 py-2 text-sm font-semibold text-ink transition hover:bg-paper disabled:opacity-50";
const btnDanger = "inline-flex items-center justify-center rounded-lg bg-rose-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50";

function Pill({ status }: { status: string }) {
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${STATUS_TONE[status] || "bg-slate-100 text-slate-700"}`}>{status.replace(/_/g, " ")}</span>;
}

export function AdCampaignApprovalsPanel() {
  const [all, setAll] = useState<Campaign[] | null>(null);
  const [loadErr, setLoadErr] = useState("");
  const [filter, setFilter] = useState("pending_review");
  const [flash, setFlash] = useState<Flash>(null);
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<Pending>(null);
  const [notes, setNotes] = useState("");
  const [paymentRef, setPaymentRef] = useState("");

  const load = async () => {
    try {
      const res: any = await adminListAdCampaignsFn({ data: {} });
      if (!res || !Array.isArray(res.campaigns)) throw new Error("The campaign list could not be read.");
      setAll(res.campaigns as Campaign[]);
      setLoadErr("");
    } catch (e) {
      setLoadErr(errText(e, "The campaign list could not be loaded."));
    }
  };
  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const x of all || []) c[x.status] = (c[x.status] || 0) + 1;
    return c;
  }, [all]);
  const rows = useMemo(() => (all || []).filter((x) => filter === "all" || x.status === filter), [all, filter]);

  async function run(job: () => Promise<unknown>, ok: string) {
    setBusy(true);
    try {
      await job();
      setFlash({ text: ok, tone: "ok" });
      setPending(null);
      setNotes("");
      setPaymentRef("");
      await load();
    } catch (e) {
      setFlash({ text: errText(e, "The change was not saved."), tone: "error" });
    } finally {
      setBusy(false);
    }
  }

  function submitPending() {
    if (!pending) return;
    if (pending.action === "reject" && !notes.trim()) return setFlash({ text: "Give the advertiser the reason for rejecting.", tone: "error" });
    if (pending.action === "paid" && !paymentRef.trim()) return setFlash({ text: "Enter the payment reference you checked with the provider.", tone: "error" });
    if (pending.action === "paid") {
      void run(() => markCampaignPaidFn({ data: { campaignId: pending.id, paymentRef: paymentRef.trim(), method: "provider_checked" } }), "Payment confirmed. The campaign is now live or scheduled.");
      return;
    }
    const labels: Record<string, string> = { approve: "Campaign approved.", reject: "Campaign rejected. The advertiser sees your reason.", pause: "Campaign paused.", resume: "Campaign resumed.", complete: "Campaign completed." };
    void run(() => adminReviewAdCampaignFn({ data: { campaignId: pending.id, action: pending.action as any, notes: notes.trim() } }), labels[pending.action]);
  }

  const actionsFor = (x: Campaign): { label: string; action: NonNullable<Pending>["action"]; tone?: "danger" }[] => {
    switch (x.status) {
      case "pending_review": return [{ label: "Approve", action: "approve" }, { label: "Reject", action: "reject", tone: "danger" }];
      case "awaiting_payment": return [{ label: "Confirm payment", action: "paid" }, { label: "Reject", action: "reject", tone: "danger" }];
      case "live":
      case "scheduled": return [{ label: "Pause", action: "pause" }, { label: "Complete", action: "complete" }];
      case "paused": return [{ label: "Resume", action: "resume" }, { label: "Complete", action: "complete" }];
      default: return [];
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-claret">Advertising</p>
          <h2 className="mt-1 font-serif text-3xl tracking-tight text-ink">Campaign approvals</h2>
          <p className="mt-1 max-w-3xl text-sm text-mute">
            Review campaigns from advertisers. Approving a paid campaign waits for payment. A campaign goes live only when it is approved, paid (if required) and inside its dates.
          </p>
        </div>
      </div>

      {flash ? (
        <div role={flash.tone === "error" ? "alert" : "status"} className={`flex items-start justify-between gap-3 rounded-xl px-4 py-3 text-sm ring-1 ${flash.tone === "error" ? "bg-rose-50 text-rose-900 ring-rose-200" : "bg-emerald-50 text-emerald-900 ring-emerald-200"}`}>
          <span>{flash.text}</span>
          <button type="button" className="shrink-0 text-xs font-semibold opacity-70 hover:opacity-100" onClick={() => setFlash(null)}>Dismiss</button>
        </div>
      ) : null}
      {loadErr ? <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800 ring-1 ring-rose-200">{loadErr}</p> : null}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Awaiting approval" value={counts.pending_review || 0} tone={counts.pending_review ? "alert" : undefined} />
        <StatTile label="Awaiting payment" value={counts.awaiting_payment || 0} />
        <StatTile label="Live now" value={counts.live || 0} tone="good" />
        <StatTile label="Scheduled or paused" value={(counts.scheduled || 0) + (counts.paused || 0)} />
      </div>

      <ChartCard title="Campaigns by status" subtitle="Every campaign in the system">
        <BarChart
          data={FILTERS.filter(([k]) => k !== "all").map(([k, label]) => ({ label, value: counts[k] || 0 }))}
          ariaLabel="Number of campaigns in each status"
          format={(n) => Math.round(n).toLocaleString("en-KE")}
        />
      </ChartCard>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter campaigns by status">
        {FILTERS.map(([k, label]) => (
          <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${filter === k ? "bg-claret text-white" : "bg-white text-mute ring-1 ring-line hover:bg-paper"}`}>
            {label}{k !== "all" && counts[k] ? ` (${counts[k]})` : ""}
          </button>
        ))}
      </div>

      {!all && !loadErr ? <p className="text-sm text-mute">Loading campaigns…</p> : null}

      <div className="space-y-3">
        {rows.map((x) => (
          <article key={x.id} className={`${card} p-4 sm:p-5`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-bold text-ink">{x.title || "Untitled campaign"}</p>
                <p className="mt-0.5 text-xs text-mute">{x.business_name || "Advertiser"} · {x.placement_name || "Placement"} · {kes(x.amount_cents)}</p>
                <p className="mt-0.5 text-xs text-mute">{x.start_date || "No start"} to {x.end_date || "no end"}{x.paid_at ? ` · paid ${String(x.paid_at).slice(0, 10)}` : ""}</p>
              </div>
              <Pill status={x.status} />
            </div>

            {x.admin_notes ? <p className="mt-3 rounded-lg bg-paper px-3 py-2 text-xs text-ink"><span className="font-semibold">Note:</span> {x.admin_notes}</p> : null}

            {pending && pending.id === x.id ? (
              <div className="mt-4 space-y-3 rounded-xl bg-paper p-4">
                {pending.action === "paid" ? (
                  <label className="block text-xs font-semibold text-mute">Provider payment reference (checked before confirming)
                    <input className={input} value={paymentRef} onChange={(e) => setPaymentRef(e.target.value)} placeholder="Reference from the payment provider" />
                  </label>
                ) : null}
                {pending.action === "approve" || pending.action === "reject" || pending.action === "pause" || pending.action === "complete" || pending.action === "resume" ? (
                  <label className="block text-xs font-semibold text-mute">
                    {pending.action === "reject" ? "Reason (required, shown to the advertiser)" : "Note for the advertiser (optional)"}
                    <textarea className={input} rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
                  </label>
                ) : null}
                <div className="flex flex-wrap gap-2">
                  <button type="button" disabled={busy} className={pending.action === "reject" ? btnDanger : btnPrimary} onClick={submitPending}>{busy ? "Saving…" : "Confirm"}</button>
                  <button type="button" className={btnGhost} onClick={() => { setPending(null); setNotes(""); setPaymentRef(""); }}>Cancel</button>
                </div>
              </div>
            ) : (
              <div className="mt-4 flex flex-wrap gap-2">
                {actionsFor(x).map((a) => (
                  <button key={a.action} type="button" disabled={busy}
                    className={a.tone === "danger" ? "rounded-lg px-3 py-1.5 text-xs font-semibold text-rose-700 ring-1 ring-rose-200 hover:bg-rose-50" : btnGhost}
                    onClick={() => { setPending({ id: x.id, action: a.action }); setNotes(""); setPaymentRef(""); }}>
                    {a.label}
                  </button>
                ))}
              </div>
            )}
          </article>
        ))}
        {all && !rows.length ? <p className="rounded-2xl border border-dashed border-line bg-white p-8 text-center text-sm text-mute">No campaigns in this status.</p> : null}
      </div>
    </div>
  );
}
