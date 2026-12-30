/**
 * EventsHub administration panels for the desk. They render inside the admin shell (as
 * desk tabs), so the sidebar stays put, and each action is confirmed in a proper dialog
 * rather than a browser prompt. Every server function enforces admin access and writes
 * to the audit trail; this file only presents them.
 */
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import {
  addModerationNoteFn,
  decideRefundFn,
  decideWithdrawalFn,
  listAdminFinanceFn,
  listEventAuditFn,
  reconciliationReportFn,
  resolveRefundDueFn,
  statementReconciliationFn,
} from "@/lib/news/eventshub-completion-function";
import {
  adminCancelEventFn,
  adminEventDetailFn,
  adminExportAttendeesFn,
  adminListEventsFn,
  adminUpdateEventTermsFn,
  listEmailOutboxFn,
  retryEmailFn,
} from "@/lib/news/events-admin-function";
import { adminModerateEventFn } from "@/lib/news/eventshub-function";
import { editorPickCandidatesFn, setEditorPickFn } from "@/lib/news/events-discovery-function";

/* ------------------------------------------------------------------ */
/* Shared pieces                                                        */
/* ------------------------------------------------------------------ */

const TZ = "Africa/Nairobi";
const kes = (cents: number | string | null | undefined) => `KES ${(Number(cents || 0) / 100).toLocaleString("en-KE")}`;
const when = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleString("en-KE", { timeZone: TZ, day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";
const errText = (e: unknown, fallback: string) => (e as { message?: string } | null)?.message || fallback;

const card = "rounded-2xl border border-slate-200 bg-white shadow-sm";
const input = "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#7f1733] focus:outline-none focus:ring-2 focus:ring-[#7f1733]/20";
const btnPrimary = "inline-flex items-center justify-center rounded-lg bg-[#7f1733] px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#641229] disabled:cursor-not-allowed disabled:opacity-50";
const btnDanger = "inline-flex items-center justify-center rounded-lg bg-rose-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:opacity-50";
const btnGhost = "inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50";
const btnRow = "rounded-md px-2 py-1 text-xs font-semibold transition disabled:opacity-40";
const rowAccent = "text-[#7f1733] hover:bg-[#7f1733]/10";
const rowDanger = "text-rose-700 hover:bg-rose-50";
const rowNeutral = "text-slate-700 hover:bg-slate-100";
const th = "px-4 py-3 text-[11px] font-bold uppercase tracking-wide text-slate-500";
const td = "px-4 py-3 align-top text-sm text-slate-700";

type Tone = "good" | "warn" | "bad" | "info" | "muted";
const PILL_TONE: Record<Tone, string> = {
  good: "bg-emerald-100 text-emerald-800",
  warn: "bg-amber-100 text-amber-900",
  bad: "bg-rose-100 text-rose-800",
  info: "bg-indigo-100 text-indigo-800",
  muted: "bg-slate-100 text-slate-600",
};
function Pill({ tone = "muted", children }: { tone?: Tone; children: ReactNode }) {
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${PILL_TONE[tone]}`}>{children}</span>;
}

function Header({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#7f1733]">EventsHub</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#181c32]">{title}</h1>
        {subtitle ? <p className="mt-1 max-w-3xl text-sm text-[#7e8299]">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

function Stat({ label, value, hint, tone }: { label: string; value: ReactNode; hint?: string; tone?: "alert" | "good" }) {
  const ring = tone === "alert" ? "border-rose-200 bg-rose-50/60" : tone === "good" ? "border-emerald-200 bg-emerald-50/60" : "border-slate-200 bg-white";
  return (
    <div className={`rounded-2xl border p-4 shadow-sm ${ring}`}>
      <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
      {hint ? <p className="mt-0.5 text-xs text-slate-500">{hint}</p> : null}
    </div>
  );
}

function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string, number?][]; onChange: (v: T) => void }) {
  return (
    <div role="tablist" aria-label={label} className="inline-flex flex-wrap rounded-xl bg-slate-100 p-1">
      {options.map(([id, text, count]) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={value === id}
          onClick={() => onChange(id)}
          className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${value === id ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
        >
          {text}
          {typeof count === "number" ? <span className="ml-1.5 rounded-full bg-slate-200 px-1.5 text-[11px] text-slate-700">{count}</span> : null}
        </button>
      ))}
    </div>
  );
}

function TableShell({ children, minWidth = 720 }: { children: ReactNode; minWidth?: number }) {
  return (
    <div className={`${card} overflow-x-auto`}>
      <table className="w-full text-left" style={{ minWidth }}>
        {children}
      </table>
    </div>
  );
}

function EmptyRow({ colSpan, children }: { colSpan: number; children: ReactNode }) {
  return (
    <tbody>
      <tr>
        <td colSpan={colSpan} className="px-4 py-10 text-center text-sm text-slate-500">{children}</td>
      </tr>
    </tbody>
  );
}

type Flash = { text: string; tone: "ok" | "error" } | null;
function FlashBar({ flash, onClose }: { flash: Flash; onClose: () => void }) {
  if (!flash) return null;
  return (
    <div
      role={flash.tone === "error" ? "alert" : "status"}
      className={`flex items-start justify-between gap-3 rounded-xl px-4 py-3 text-sm ring-1 ${flash.tone === "error" ? "bg-rose-50 text-rose-900 ring-rose-200" : "bg-emerald-50 text-emerald-900 ring-emerald-200"}`}
    >
      <span>{flash.text}</span>
      <button type="button" onClick={onClose} className="shrink-0 text-xs font-semibold opacity-70 hover:opacity-100">Dismiss</button>
    </div>
  );
}

/* A single dialog for every confirmation or short form (reasons, payment references). */
export type DialogField = { name: string; label: string; kind?: "text" | "textarea" | "datetime"; required?: boolean; placeholder?: string };
export type DialogRequest = {
  title: string;
  description?: string;
  fields?: DialogField[];
  confirmLabel: string;
  tone?: "default" | "danger";
  onConfirm: (values: Record<string, string>) => Promise<unknown>;
};

function ActionDialog({ req, onClose }: { req: DialogRequest; onClose: () => void }) {
  const fields = req.fields || [];
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(fields.map((f) => [f.name, ""])));
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, onClose]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const missing = fields.find((f) => f.required && !String(values[f.name] || "").trim());
    if (missing) {
      setErr(`${missing.label} is required.`);
      return;
    }
    setBusy(true);
    setErr("");
    try {
      await req.onConfirm(values);
      onClose();
    } catch (x) {
      setErr(errText(x, "The action did not complete. Try again."));
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/50 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="eh-dialog-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <form onSubmit={submit} className="w-full max-w-md rounded-t-2xl bg-white p-5 shadow-2xl sm:rounded-2xl">
        <h2 id="eh-dialog-title" className="text-lg font-bold text-slate-900">{req.title}</h2>
        {req.description ? <p className="mt-1 text-sm text-slate-500">{req.description}</p> : null}
        {fields.length ? (
          <div className="mt-4 space-y-3">
            {fields.map((f) => (
              <label key={f.name} className="block text-xs font-semibold text-slate-600">
                {f.label}
                {f.required ? <span className="text-rose-600"> *</span> : null}
                {f.kind === "textarea" ? (
                  <textarea className={input} rows={3} placeholder={f.placeholder} value={values[f.name] || ""} onChange={(e) => setValues({ ...values, [f.name]: e.target.value })} />
                ) : (
                  <input
                    className={input}
                    type={f.kind === "datetime" ? "datetime-local" : "text"}
                    placeholder={f.placeholder}
                    value={values[f.name] || ""}
                    onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}
                  />
                )}
              </label>
            ))}
          </div>
        ) : null}
        {err ? <p role="alert" className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800">{err}</p> : null}
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className={btnGhost} disabled={busy} onClick={onClose}>Cancel</button>
          <button type="submit" disabled={busy} className={req.tone === "danger" ? btnDanger : btnPrimary}>
            {busy ? "Working…" : req.confirmLabel}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 1. Payouts and refunds                                              */
/* ------------------------------------------------------------------ */

type FinanceData = { withdrawals: any[]; refunds: any[]; refundDue: any[] };
const PAYOUT_TONE: Record<string, Tone> = { pending: "warn", approved: "info", paid: "good", rejected: "bad" };
const REFUND_TONE: Record<string, Tone> = { requested: "warn", approved: "good", refunded: "good", rejected: "bad" };

export function EventsHubPayoutsPanel() {
  const [data, setData] = useState<FinanceData | null>(null);
  const [loadErr, setLoadErr] = useState("");
  const [tab, setTab] = useState<"payouts" | "refunds" | "due">("payouts");
  const [flash, setFlash] = useState<Flash>(null);
  const [dlg, setDlg] = useState<DialogRequest | null>(null);

  const load = () =>
    listAdminFinanceFn()
      .then((d: any) => {
        setData({ withdrawals: d?.withdrawals || [], refunds: d?.refunds || [], refundDue: d?.refundDue || [] });
        setLoadErr("");
      })
      .catch((e) => setLoadErr(errText(e, "Could not load payouts and refunds.")));

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Runs a server action, shows the result, and refreshes the lists. Errors reach the dialog. */
  const run = async (action: Promise<unknown>, ok: string) => {
    await action;
    setFlash({ text: ok, tone: "ok" });
    await load();
  };

  const stats = useMemo(() => {
    const w = data?.withdrawals || [];
    const r = data?.refunds || [];
    const due = data?.refundDue || [];
    const pending = w.filter((x) => x.status === "pending");
    const approved = w.filter((x) => x.status === "approved");
    const requested = r.filter((x) => x.status === "requested");
    return {
      pendingCount: pending.length,
      pendingCents: pending.reduce((s, x) => s + Number(x.amount_cents || 0), 0),
      approvedCount: approved.length,
      approvedCents: approved.reduce((s, x) => s + Number(x.amount_cents || 0), 0),
      requestedCount: requested.length,
      dueCount: due.length,
      dueCents: due.reduce((s, x) => s + Number(x.amount_cents || 0), 0),
    };
  }, [data]);

  const askNote = (w: any): DialogRequest => ({
    title: "Reject this payout?",
    description: `${kes(w.amount_cents)} goes back to the organiser's balance. Add a reason if it helps.`,
    fields: [{ name: "note", label: "Reason (optional)", kind: "textarea", placeholder: "Why is this payout rejected?" }],
    confirmLabel: "Reject payout",
    tone: "danger",
    onConfirm: (v) => run(decideWithdrawalFn({ data: { withdrawalId: w.id, action: "reject", note: v.note || "" } }), "Payout rejected. Funds returned to the organiser."),
  });

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <Header
        title="Payouts and refunds"
        subtitle="Approve a payout, then send the money and record its M-Pesa reference. A refund needs the reference of the money sent back. Every decision is recorded in the audit trail."
      />
      <FlashBar flash={flash} onClose={() => setFlash(null)} />
      {loadErr ? <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800 ring-1 ring-rose-200">{loadErr}</p> : null}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Payouts to approve" value={stats.pendingCount} hint={kes(stats.pendingCents)} tone={stats.pendingCount ? "alert" : undefined} />
        <Stat label="Approved, awaiting payment" value={stats.approvedCount} hint={kes(stats.approvedCents)} />
        <Stat label="Refund requests" value={stats.requestedCount} hint="waiting for a decision" tone={stats.requestedCount ? "alert" : undefined} />
        <Stat label="Refund due" value={stats.dueCount} hint={kes(stats.dueCents)} tone={stats.dueCount ? "alert" : "good"} />
      </div>

      <Segmented
        label="Finance views"
        value={tab}
        onChange={setTab}
        options={[
          ["payouts", "Payouts", data?.withdrawals.length],
          ["refunds", "Refund requests", data?.refunds.length],
          ["due", "Refund due", data?.refundDue.length],
        ]}
      />

      {!data && !loadErr ? <p className="text-sm text-slate-500">Loading…</p> : null}

      {data && tab === "payouts" ? (
        <TableShell minWidth={900}>
          <thead className="bg-slate-50">
            <tr><th className={th}>Organiser</th><th className={th}>Amount</th><th className={th}>Method</th><th className={th}>Destination</th><th className={th}>Status</th><th className={th}>Reference</th><th className={th}>Actions</th></tr>
          </thead>
          {data.withdrawals.length ? (
            <tbody className="divide-y divide-slate-100">
              {data.withdrawals.map((w) => (
                <tr key={w.id} className="hover:bg-slate-50/60">
                  <td className={td}>{w.organizer_name || w.organizer_id}</td>
                  <td className={td + " font-semibold text-slate-900"}>{kes(w.amount_cents)}</td>
                  <td className={td}>{w.method}</td>
                  <td className={td + " text-xs"}>{w.destination}</td>
                  <td className={td}><Pill tone={PAYOUT_TONE[w.status] || "muted"}>{w.status}</Pill></td>
                  <td className={td + " font-mono text-xs"}>{w.provider_ref || "—"}</td>
                  <td className={td}>
                    <div className="flex flex-wrap gap-1">
                      {w.status === "pending" ? (
                        <>
                          <button type="button" className={`${btnRow} ${rowAccent}`} onClick={() => setDlg({
                            title: "Approve this payout?",
                            description: `Approve ${kes(w.amount_cents)} for ${w.organizer_name || "this organiser"}. You will record the payment reference once the money is sent.`,
                            confirmLabel: "Approve payout",
                            onConfirm: () => run(decideWithdrawalFn({ data: { withdrawalId: w.id, action: "approve" } }), "Payout approved."),
                          })}>Approve</button>
                          <button type="button" className={`${btnRow} ${rowDanger}`} onClick={() => setDlg(askNote(w))}>Reject</button>
                        </>
                      ) : null}
                      {w.status === "approved" ? (
                        <>
                          <button type="button" className={`${btnRow} ${rowAccent}`} onClick={() => setDlg({
                            title: "Record payment sent",
                            description: `Enter the M-Pesa reference for the ${kes(w.amount_cents)} sent to ${w.organizer_name || "the organiser"}.`,
                            fields: [{ name: "ref", label: "Payment reference", required: true, placeholder: "e.g. SBK3X9Q2LM" }],
                            confirmLabel: "Mark as paid",
                            onConfirm: (v) => run(decideWithdrawalFn({ data: { withdrawalId: w.id, action: "mark_paid", providerRef: v.ref } }), "Payout marked as paid."),
                          })}>Mark paid</button>
                          <button type="button" className={`${btnRow} ${rowDanger}`} onClick={() => setDlg({
                            title: "Reject this approved payout?",
                            description: "The funds return to the organiser's balance.",
                            confirmLabel: "Reject payout",
                            tone: "danger",
                            onConfirm: () => run(decideWithdrawalFn({ data: { withdrawalId: w.id, action: "reject" } }), "Payout rejected. Funds returned to the organiser."),
                          })}>Reject</button>
                        </>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          ) : (
            <EmptyRow colSpan={7}>No payout requests yet.</EmptyRow>
          )}
        </TableShell>
      ) : null}

      {data && tab === "refunds" ? (
        <TableShell minWidth={980}>
          <thead className="bg-slate-50">
            <tr><th className={th}>Event</th><th className={th}>Attendee</th><th className={th}>Amount</th><th className={th}>Requested by</th><th className={th}>Status</th><th className={th}>Reference</th><th className={th}>Actions</th></tr>
          </thead>
          {data.refunds.length ? (
            <tbody className="divide-y divide-slate-100">
              {data.refunds.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/60">
                  <td className={td + " font-medium text-slate-900"}>{r.event_title || r.event_id}</td>
                  <td className={td + " text-xs"}>{r.attendee_name}<br /><span className="text-slate-500">{r.attendee_email}</span></td>
                  <td className={td + " font-semibold text-slate-900"}>{kes(r.amount_cents)}</td>
                  <td className={td + " text-xs capitalize"}>{r.requested_role}</td>
                  <td className={td}><Pill tone={REFUND_TONE[r.status] || "muted"}>{r.status}</Pill></td>
                  <td className={td + " font-mono text-xs"}>{r.provider_ref || "—"}</td>
                  <td className={td}>
                    {r.status === "requested" ? (
                      <div className="flex flex-wrap gap-1">
                        <button type="button" className={`${btnRow} ${rowAccent}`} onClick={() => setDlg({
                          title: "Approve and record the refund",
                          description: `This releases the places for ${kes(r.amount_cents)}. Enter the reference of the money sent back.`,
                          fields: [{ name: "ref", label: "Refund payment reference", required: true, placeholder: "Reference from M-Pesa" }],
                          confirmLabel: "Record refund",
                          onConfirm: (v) => run(decideRefundFn({ data: { requestId: r.id, action: "approve", providerRef: v.ref } }), "Refund recorded and places released."),
                        })}>Approve and record refund</button>
                        <button type="button" className={`${btnRow} ${rowDanger}`} onClick={() => setDlg({
                          title: "Reject this refund request?",
                          confirmLabel: "Reject refund",
                          tone: "danger",
                          onConfirm: () => run(decideRefundFn({ data: { requestId: r.id, action: "reject", providerRef: "" } }), "Refund rejected."),
                        })}>Reject</button>
                      </div>
                    ) : <span className="text-xs text-slate-400">No action</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          ) : (
            <EmptyRow colSpan={7}>No refund requests.</EmptyRow>
          )}
        </TableShell>
      ) : null}

      {data && tab === "due" ? (
        <div className="space-y-3">
          <p className="max-w-3xl text-sm text-slate-600">
            These were paid after the event had filled, so the organiser was not credited. Refund them through your M-Pesa channel, then record the reference here.
          </p>
          <TableShell minWidth={760}>
            <thead className="bg-slate-50">
              <tr><th className={th}>Event</th><th className={th}>Attendee</th><th className={th}>Amount</th><th className={th}>Receipt</th><th className={th}>Actions</th></tr>
            </thead>
            {data.refundDue.length ? (
              <tbody className="divide-y divide-slate-100">
                {data.refundDue.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/60">
                    <td className={td + " font-medium text-slate-900"}>{b.event_title}</td>
                    <td className={td + " text-xs"}>{b.attendee_name}<br /><span className="text-slate-500">{b.attendee_email}</span></td>
                    <td className={td + " font-semibold text-slate-900"}>{kes(b.amount_cents)}</td>
                    <td className={td + " font-mono text-xs"}>{b.payment_ref || "—"}</td>
                    <td className={td}>
                      <button type="button" className={`${btnRow} ${rowAccent}`} onClick={() => setDlg({
                        title: "Record refund sent",
                        description: `Enter the reference of the ${kes(b.amount_cents)} refund sent to ${b.attendee_name || "the attendee"}.`,
                        fields: [
                          { name: "ref", label: "Refund reference", required: true, placeholder: "Reference from M-Pesa" },
                          { name: "note", label: "Note (optional)", kind: "textarea" },
                        ],
                        confirmLabel: "Record refund",
                        onConfirm: (v) => run(resolveRefundDueFn({ data: { registrationId: b.id, providerRef: v.ref, note: v.note || "" } }), "Refund recorded."),
                      })}>Record refund sent</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            ) : (
              <EmptyRow colSpan={5}>Nothing waiting for a refund.</EmptyRow>
            )}
          </TableShell>
        </div>
      ) : null}

      {dlg ? <ActionDialog req={dlg} onClose={() => setDlg(null)} /> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Reconciliation                                                   */
/* ------------------------------------------------------------------ */

export function EventsHubReconciliationPanel() {
  const [report, setReport] = useState<any | null>(null);
  const [err, setErr] = useState("");
  const [stmt, setStmt] = useState<any | null>(null);
  const [stmtErr, setStmtErr] = useState("");
  const [checking, setChecking] = useState(false);
  const [fileName, setFileName] = useState("");

  useEffect(() => {
    reconciliationReportFn()
      .then((r: any) => setReport(r))
      .catch((e) => setErr(errText(e, "Could not run the report.")));
  }, []);

  const download = () => {
    if (!report) return;
    const blob = new Blob([report.csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "eventshub-reconciliation.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const checkStatement = (file: File | undefined) => {
    if (!file) return;
    setFileName(file.name);
    setStmtErr("");
    setChecking(true);
    file
      .text()
      .then((csv) => statementReconciliationFn({ data: { csv } }))
      .then((r: any) => setStmt(r))
      .catch((e) => setStmtErr(errText(e, "The statement could not be checked.")))
      .finally(() => setChecking(false));
  };

  const t = report?.totals || {};
  const issues = Number(t.discrepancyCount || 0);
  const rows: any[] = report?.rows || [];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <Header
        title="Reconciliation"
        subtitle="Balance and pending must equal sales, less refunds, less payouts paid. Any difference, negative balance or paid booking without a ticket is listed. Check the M-Pesa statement below to confirm the money itself."
        actions={
          <button type="button" onClick={download} disabled={!report} className={btnPrimary}>Download CSV</button>
        }
      />
      {err ? <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800 ring-1 ring-rose-200">{err}</p> : null}
      {!report && !err ? <p className="text-sm text-slate-500">Running the report…</p> : null}

      {report ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Sales (net)" value={kes(t.salesNetCents)} />
            <Stat label="Refunds" value={kes(t.refundsNetCents)} />
            <Stat label="Payouts paid" value={kes(t.payoutsPaidCents)} />
            <Stat label="Issues found" value={issues} tone={issues ? "alert" : "good"} hint={issues ? "See the organisers below" : "Ledger balances"} />
          </div>

          <TableShell minWidth={1000}>
            <thead className="bg-slate-50">
              <tr>
                <th className={th}>Organiser</th><th className={th}>Sales</th><th className={th}>Refunds</th><th className={th}>Paid out</th>
                <th className={th}>Balance</th><th className={th}>Pending</th><th className={th}>Expected</th><th className={th}>Actual</th>
                <th className={th}>Refund due</th><th className={th}>Issues</th>
              </tr>
            </thead>
            {rows.length ? (
              <tbody className="divide-y divide-slate-100">
                {rows.map((r) => {
                  const bad = (r.discrepancies || []).length > 0;
                  return (
                    <tr key={r.organizerId} className={bad ? "bg-rose-50/60" : "hover:bg-slate-50/60"}>
                      <td className={td + " font-medium text-slate-900"}>{r.name || r.organizerId}</td>
                      <td className={td}>{kes(r.salesNetCents)}</td>
                      <td className={td}>{kes(r.refundsNetCents)}</td>
                      <td className={td}>{kes(r.payoutsPaidCents)}</td>
                      <td className={td}>{kes(r.balanceCents)}</td>
                      <td className={td}>{kes(r.pendingCents)}</td>
                      <td className={td}>{kes(r.expectedCents)}</td>
                      <td className={td}>{kes(r.actualCents)}</td>
                      <td className={td}>{r.refundDue || 0}</td>
                      <td className={td + " text-xs"}>{bad ? (r.discrepancies || []).map((d: any) => d.message).join(" ") : <Pill tone="good">None</Pill>}</td>
                    </tr>
                  );
                })}
              </tbody>
            ) : (
              <EmptyRow colSpan={10}>No organisers yet.</EmptyRow>
            )}
          </TableShell>

          <section className={`${card} p-5`}>
            <h2 className="text-base font-bold text-slate-900">Check against an M-Pesa statement</h2>
            <p className="mt-1 max-w-3xl text-sm text-slate-500">
              Upload the M-Pesa statement CSV for the period. Each paid EventsHub booking is matched by receipt and amount, and money on the statement with no booking is listed.
            </p>
            <label className="mt-4 flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center hover:border-[#7f1733]/50 hover:bg-white">
              <span className="text-sm font-semibold text-slate-800">{checking ? "Checking…" : fileName || "Choose the statement CSV"}</span>
              <span className="text-xs text-slate-500">Accepts .csv exported from M-Pesa</span>
              <input type="file" accept=".csv,text/csv" aria-label="M-Pesa statement CSV" className="sr-only" onChange={(e) => checkStatement(e.target.files?.[0])} />
            </label>
            {stmtErr ? <p role="alert" className="mt-3 text-sm text-rose-800">{stmtErr}</p> : null}

            {stmt ? (
              <div className="mt-5 space-y-4">
                <p className="text-sm text-slate-700">
                  {stmt.statementRows} credits on the statement, {stmt.bookingsChecked} paid bookings checked.{" "}
                  <strong className="text-emerald-800">{stmt.matched} matched.</strong>
                </p>
                <div className="grid gap-4 md:grid-cols-3">
                  <StatementList title="Amount differs" items={stmt.amountMismatches} render={(x: any) => `${x.receipt}: booked KES ${x.expectedKes}, statement KES ${x.statementKes}`} keyOf={(x: any) => x.bookingId} />
                  <StatementList title="Paid in EventsHub, not on the statement" items={stmt.missingFromStatement} render={(x: any) => `${x.receipt || "no receipt"} · ${x.eventTitle} · ${x.status}`} keyOf={(x: any) => x.id} />
                  <StatementList title="On the statement, no EventsHub booking" items={stmt.unrecordedCredits} render={(x: any) => `${x.receipt} · KES ${x.amountKes} · ${x.date}`} keyOf={(x: any) => x.receipt} />
                </div>
                {!stmt.amountMismatches.length && !stmt.missingFromStatement.length && !stmt.unrecordedCredits.length ? (
                  <Pill tone="good">Everything agrees with the statement</Pill>
                ) : null}
              </div>
            ) : null}
          </section>

          <p className="text-xs text-slate-500">
            Refund-due bookings were paid after the event filled. They were not credited, so refund them from the M-Pesa side and note it in the audit trail.
          </p>
        </>
      ) : null}
    </div>
  );
}

function StatementList({ title, items, render, keyOf }: { title: string; items: any[]; render: (x: any) => string; keyOf: (x: any) => string }) {
  const list = items || [];
  return (
    <div className="rounded-xl border border-slate-200 p-4">
      <p className={`text-sm font-bold ${list.length ? "text-rose-800" : "text-slate-500"}`}>{title} <span className="ml-1 rounded-full bg-slate-100 px-2 text-xs">{list.length}</span></p>
      {list.length ? (
        <ul className="mt-2 max-h-64 space-y-1.5 overflow-y-auto text-xs text-slate-700">
          {list.map((x) => <li key={keyOf(x)} className="rounded-md bg-slate-50 px-2 py-1.5">{render(x)}</li>)}
        </ul>
      ) : (
        <p className="mt-2 text-xs text-slate-400">None</p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Audit and notes                                                  */
/* ------------------------------------------------------------------ */

const OUTBOX_STATUSES: [string, string][] = [["failed", "Failed"], ["queued", "Queued"], ["sent", "Sent"], ["all", "All"]];

export function EventsHubAuditPanel() {
  const [flash, setFlash] = useState<Flash>(null);
  const [eventId, setEventId] = useState("");
  const [note, setNote] = useState("");
  const [rows, setRows] = useState<any[] | null>(null);
  const [outbox, setOutbox] = useState<any[] | null>(null);
  const [outboxStatus, setOutboxStatus] = useState("failed");

  const loadTrail = (id: string) =>
    listEventAuditFn({ data: { eventId: id } })
      .then((r: any) => setRows(Array.isArray(r) ? r : []))
      .catch((e) => setFlash({ text: errText(e, "Could not load the audit trail."), tone: "error" }));

  const loadOutbox = (status: string) =>
    listEmailOutboxFn({ data: { status } })
      .then((r: any) => setOutbox(Array.isArray(r) ? r : []))
      .catch((e) => setFlash({ text: errText(e, "Could not load the email outbox."), tone: "error" }));

  useEffect(() => {
    void loadTrail("");
    void loadOutbox(outboxStatus);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function retry(id: string) {
    try {
      const r: any = await retryEmailFn({ data: { id } });
      setFlash(r?.outcome === "sent" ? { text: "Email sent.", tone: "ok" } : { text: "Still not sent. Check the SMTP settings.", tone: "error" });
      await loadOutbox(outboxStatus);
    } catch (e) {
      setFlash({ text: errText(e, "Retry failed."), tone: "error" });
    }
  }

  async function addNote(e: FormEvent) {
    e.preventDefault();
    if (!eventId.trim()) {
      setFlash({ text: "Enter an event id to add a note.", tone: "error" });
      return;
    }
    try {
      await addModerationNoteFn({ data: { eventId: eventId.trim(), note } });
      setNote("");
      setFlash({ text: "Note added to the audit trail.", tone: "ok" });
      await loadTrail(eventId.trim());
    } catch (err) {
      setFlash({ text: errText(err, "The note could not be saved."), tone: "error" });
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <Header title="Audit and notes" subtitle="Every moderation, payment, refund and payout action, newest first. Filter by event id, add moderation notes, and retry emails that failed to send." />
      <FlashBar flash={flash} onClose={() => setFlash(null)} />

      <section className={`${card} p-5`}>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">Email outbox</h2>
            <p className="text-sm text-slate-500">Booking confirmations, refund and cancellation emails. A failed email stays here until it is sent.</p>
          </div>
          <Segmented
            label="Outbox status"
            value={outboxStatus}
            onChange={(s) => { setOutboxStatus(s); void loadOutbox(s); }}
            options={OUTBOX_STATUSES as [string, string][]}
          />
        </div>
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left" style={{ minWidth: 820 }}>
            <thead className="bg-slate-50">
              <tr><th className={th}>When</th><th className={th}>To</th><th className={th}>Subject</th><th className={th}>Status</th><th className={th}>Attempts</th><th className={th}>Reason</th><th className={th}></th></tr>
            </thead>
            {outbox && outbox.length ? (
              <tbody className="divide-y divide-slate-100">
                {outbox.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/60">
                    <td className={td + " whitespace-nowrap text-xs"}>{when(m.created_at)}</td>
                    <td className={td + " text-xs"}>{m.to_address}</td>
                    <td className={td + " text-xs"}>{m.subject}</td>
                    <td className={td}><Pill tone={m.status === "sent" ? "good" : m.status === "failed" ? "bad" : "warn"}>{m.status}</Pill></td>
                    <td className={td + " text-xs"}>{m.attempts}</td>
                    <td className={td + " max-w-xs text-xs text-rose-700"}>{m.last_error || "—"}</td>
                    <td className={td}>{m.status === "failed" ? <button type="button" className={`${btnRow} ${rowAccent}`} onClick={() => void retry(m.id)}>Retry</button> : null}</td>
                  </tr>
                ))}
              </tbody>
            ) : (
              <EmptyRow colSpan={7}>{outbox ? "Nothing here." : "Loading…"}</EmptyRow>
            )}
          </table>
        </div>
      </section>

      <section className={`${card} p-5`}>
        <h2 className="text-base font-bold text-slate-900">Audit trail and moderation notes</h2>
        <div className="mt-3 grid gap-3 lg:grid-cols-[1fr_1fr_auto] lg:items-end">
          <form className="flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); void loadTrail(eventId.trim()); }}>
            <label className="block flex-1 text-xs font-semibold text-slate-600">Event id
              <input className={input} value={eventId} onChange={(e) => setEventId(e.target.value)} placeholder="Leave empty for all events" />
            </label>
            <button type="submit" className={btnGhost}>Show trail</button>
            <button type="button" className={btnGhost} onClick={() => { setEventId(""); void loadTrail(""); }}>All events</button>
          </form>
          <form className="flex flex-wrap items-end gap-2 lg:col-span-2" onSubmit={addNote}>
            <label className="block flex-1 text-xs font-semibold text-slate-600">Moderation note for the event above
              <input className={input} value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} placeholder="What should the team remember?" />
            </label>
            <button type="submit" className={btnPrimary}>Add note</button>
          </form>
        </div>

        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left" style={{ minWidth: 820 }}>
            <thead className="bg-slate-50">
              <tr><th className={th}>When</th><th className={th}>Actor</th><th className={th}>Action</th><th className={th}>Entity</th><th className={th}>Event</th><th className={th}>Detail</th></tr>
            </thead>
            {rows && rows.length ? (
              <tbody className="divide-y divide-slate-100">
                {rows.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/60">
                    <td className={td + " whitespace-nowrap text-xs"}>{new Date(r.created_at).toLocaleString("en-KE", { timeZone: TZ })}</td>
                    <td className={td + " text-xs"}>{r.actor_name || r.actor_id}</td>
                    <td className={td + " text-xs font-semibold"}>{String(r.action || "").replace(/_/g, " ")}</td>
                    <td className={td + " text-xs"}>{r.entity} <span className="font-mono text-slate-500">{r.entity_id}</span></td>
                    <td className={td + " font-mono text-xs"}>{r.event_id || "—"}</td>
                    <td className={td + " max-w-md break-words text-xs"}>{typeof r.detail === "string" ? r.detail : JSON.stringify(r.detail)}</td>
                  </tr>
                ))}
              </tbody>
            ) : (
              <EmptyRow colSpan={6}>{rows ? "Nothing recorded yet." : "Loading…"}</EmptyRow>
            )}
          </table>
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Events management                                                */
/* ------------------------------------------------------------------ */

const EVENT_STATUSES = ["all", "pending", "published", "rejected", "cancelled", "archived", "draft"];
const EVENT_TONE: Record<string, Tone> = { published: "good", pending: "warn", rejected: "bad", cancelled: "muted", draft: "muted", archived: "muted" };

type QDraft = { id: string; label: string; type: "text" | "choice"; required: boolean; optionsText: string };
const blankQuestion = (): QDraft => ({ id: "", label: "", type: "text", required: false, optionsText: "" });

export function EventsHubEventsPanel() {
  const [status, setStatus] = useState("all");
  const [query, setQuery] = useState("");
  const [events, setEvents] = useState<any[] | null>(null);
  const [flash, setFlash] = useState<Flash>(null);
  const [busy, setBusy] = useState(false);
  const [dlg, setDlg] = useState<DialogRequest | null>(null);

  // Detail panel state
  const [detail, setDetail] = useState<any | null>(null);
  const [terms, setTerms] = useState({ refundPolicy: "", directionsUrl: "", bookingDeadline: "" });
  const [questions, setQuestions] = useState<QDraft[]>([]);

  const load = (s = status, q = query) =>
    adminListEventsFn({ data: { status: s, query: q } })
      .then((r: any) => setEvents(Array.isArray(r) ? r : []))
      .catch((e) => setFlash({ text: errText(e, "Could not load events."), tone: "error" }));

  useEffect(() => {
    void load(status, query);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const openDetail = (id: string) =>
    adminEventDetailFn({ data: { eventId: id } })
      .then((d: any) => {
        setDetail(d);
        setTerms({
          refundPolicy: d.event.refundPolicy || "",
          directionsUrl: d.event.directionsUrl || "",
          bookingDeadline: d.event.bookingDeadline ? String(d.event.bookingDeadline).slice(0, 16) : "",
        });
        setQuestions((d.event.bookingQuestions || []).map((q: any) => ({ id: q.id, label: q.label, type: q.type, required: !!q.required, optionsText: (q.options || []).join(", ") })));
      })
      .catch((e) => setFlash({ text: errText(e, "Could not open the event."), tone: "error" }));

  /** After any change in the detail view, refresh both the list and the open event. */
  const refresh = async () => {
    await load();
    if (detail) await openDetail(detail.event.id);
  };

  const moderate = async (id: string, action: "approve" | "feature" | "unfeature", note = "") => {
    setBusy(true);
    try {
      await adminModerateEventFn({ data: { id, action, note } } as any);
      setFlash({ text: action === "approve" ? "Event approved." : action === "feature" ? "Event featured." : "Event unfeatured.", tone: "ok" });
      await refresh();
    } catch (e) {
      setFlash({ text: errText(e, "Action failed."), tone: "error" });
    } finally {
      setBusy(false);
    }
  };

  const saveTerms = async (e: FormEvent) => {
    e.preventDefault();
    if (!detail) return;
    const bookingQuestions = JSON.stringify(
      questions
        .filter((q) => q.label.trim())
        .map((q) => ({ id: q.id, label: q.label.trim(), type: q.type, required: q.required, options: q.optionsText.split(",").map((x) => x.trim()).filter(Boolean) })),
    );
    setBusy(true);
    try {
      await adminUpdateEventTermsFn({ data: { eventId: detail.event.id, refundPolicy: terms.refundPolicy, directionsUrl: terms.directionsUrl, bookingDeadline: terms.bookingDeadline, bookingQuestions } });
      setFlash({ text: "Terms and questions saved. Attendees see them before paying.", tone: "ok" });
      await openDetail(detail.event.id);
    } catch (err) {
      setFlash({ text: errText(err, "Could not save the terms."), tone: "error" });
    } finally {
      setBusy(false);
    }
  };

  const exportCsv = async (id: string, title: string) => {
    try {
      const csv: string = await adminExportAttendeesFn({ data: { eventId: id } } as any);
      const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `attendees-${title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setFlash({ text: errText(e, "The attendee list could not be exported."), tone: "error" });
    }
  };

  const totals = useMemo(() => {
    const list = events || [];
    return {
      count: list.length,
      sold: list.reduce((s, e) => s + Number(e.ticketsSold || 0), 0),
      revenue: list.reduce((s, e) => s + Number(e.revenueCents || 0), 0),
      pending: list.filter((e) => e.status === "pending").length,
      refunds: list.reduce((s, e) => s + Number(e.refundsOpen || 0), 0),
    };
  }, [events]);

  const d = detail;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <Header title="Events management" subtitle="Every event with its bookings and money. Approve, feature, open an event to edit its booking terms, export attendees, or cancel with refunds. Each action is recorded in the audit trail." />
      <FlashBar flash={flash} onClose={() => setFlash(null)} />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Stat label="Events shown" value={totals.count} />
        <Stat label="Tickets sold" value={totals.sold.toLocaleString("en-KE")} />
        <Stat label="Revenue" value={kes(totals.revenue)} />
        <Stat label="Awaiting approval" value={totals.pending} tone={totals.pending ? "alert" : undefined} />
        <Stat label="Refunds open" value={totals.refunds} tone={totals.refunds ? "alert" : "good"} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by status">
          {EVENT_STATUSES.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={status === s}
              onClick={() => setStatus(s)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize transition ${status === s ? "bg-[#7f1733] text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"}`}
            >
              {s}
            </button>
          ))}
        </div>
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); void load(status, query); }}>
          <input className={input + " mt-0 w-64"} aria-label="Search events" placeholder="Title, organiser or slug" value={query} onChange={(e) => setQuery(e.target.value)} />
          <button type="submit" className={btnGhost}>Search</button>
        </form>
      </div>

      {!events ? <p className="text-sm text-slate-500">Loading…</p> : null}

      {events ? (
        <TableShell minWidth={1180}>
          <thead className="bg-slate-50">
            <tr>
              <th className={th}>Event</th><th className={th}>Organiser</th><th className={th}>Starts</th><th className={th}>Status</th>
              <th className={th}>Sold</th><th className={th}>Revenue</th><th className={th}>Pending pay</th><th className={th}>Checked in</th>
              <th className={th}>Refunds open</th><th className={th}>Flags</th><th className={th}>Actions</th>
            </tr>
          </thead>
          {events.length ? (
            <tbody className="divide-y divide-slate-100">
              {events.map((e) => (
                <tr key={e.id} className={`hover:bg-slate-50/60 ${d?.event?.id === e.id ? "bg-[#7f1733]/5" : ""}`}>
                  <td className={td}>
                    <p className="font-semibold text-slate-900">{e.title}</p>
                    <p className="text-xs text-slate-500">{e.isFree ? "Free" : kes(e.priceCents)}{e.capacity ? ` · capacity ${e.capacity}` : ""}</p>
                  </td>
                  <td className={td + " text-xs"}>{e.organizer || "—"}</td>
                  <td className={td + " whitespace-nowrap text-xs"}>{when(e.startsAt)}</td>
                  <td className={td}><Pill tone={EVENT_TONE[e.status] || "muted"}>{e.status}</Pill></td>
                  <td className={td + " font-semibold"}>{e.ticketsSold}</td>
                  <td className={td}>{kes(e.revenueCents)}</td>
                  <td className={td}>{e.pendingPayments}</td>
                  <td className={td}>{e.checkedIn}</td>
                  <td className={td + (e.refundsOpen ? " font-bold text-rose-700" : "")}>{e.refundsOpen}</td>
                  <td className={td}>
                    <div className="flex flex-wrap gap-1">
                      {e.featured ? <Pill tone="info">featured</Pill> : null}
                      {e.editorPick ? <Pill tone="warn">pick</Pill> : null}
                    </div>
                  </td>
                  <td className={td}>
                    <div className="flex flex-wrap gap-1">
                      <button type="button" className={`${btnRow} ${rowNeutral}`} onClick={() => void openDetail(e.id)}>Details</button>
                      {e.status === "pending" ? (
                        <>
                          <button type="button" disabled={busy} className={`${btnRow} ${rowAccent}`} onClick={() => void moderate(e.id, "approve")}>Approve</button>
                          <button type="button" disabled={busy} className={`${btnRow} ${rowDanger}`} onClick={() => setDlg({
                            title: "Reject this event?",
                            description: "The organiser sees this reason.",
                            fields: [{ name: "note", label: "Reason for rejecting", required: true, kind: "textarea" }],
                            confirmLabel: "Reject event",
                            tone: "danger",
                            onConfirm: async (v) => {
                              await adminModerateEventFn({ data: { id: e.id, action: "reject", note: v.note } } as any);
                              setFlash({ text: "Event rejected.", tone: "ok" });
                              await refresh();
                            },
                          })}>Reject</button>
                        </>
                      ) : null}
                      {e.status === "published" ? (
                        <button type="button" disabled={busy} className={`${btnRow} ${rowAccent}`} onClick={() => void moderate(e.id, e.featured ? "unfeature" : "feature")}>
                          {e.featured ? "Unfeature" : "Feature"}
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          ) : (
            <EmptyRow colSpan={11}>No events match.</EmptyRow>
          )}
        </TableShell>
      ) : null}

      {d ? (
        <section className={`${card} p-5 sm:p-6`} aria-labelledby="eh-event-detail">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="min-w-0">
              <h2 id="eh-event-detail" className="text-xl font-bold text-slate-900">{d.event.title}</h2>
              <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-500">
                <Pill tone={EVENT_TONE[d.event.status] || "muted"}>{d.event.status}</Pill>
                <span>{d.event.organizer || "No organiser name"}</span>
                <span>· {when(d.event.startsAt)}</span>
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={btnGhost} onClick={() => void exportCsv(d.event.id, d.event.title)}>Export attendees (CSV)</button>
              {d.event.status !== "cancelled" ? (
                <button type="button" className="inline-flex items-center rounded-lg border border-rose-200 px-3.5 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50" onClick={() => setDlg({
                  title: "Cancel this event?",
                  description: "Every paid attendee gets a refund request, and attendees see the reason. This cannot be undone.",
                  fields: [{ name: "reason", label: "Reason for cancelling", required: true, kind: "textarea" }],
                  confirmLabel: "Cancel event",
                  tone: "danger",
                  onConfirm: async (v) => {
                    await adminCancelEventFn({ data: { eventId: d.event.id, reason: v.reason } });
                    setFlash({ text: "Event cancelled. Refund requests are waiting in payouts and refunds.", tone: "ok" });
                    await refresh();
                  },
                })}>Cancel event</button>
              ) : null}
              <button type="button" className={btnGhost} onClick={() => setDetail(null)}>Close</button>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-4">
            <Stat label="Tickets sold" value={d.event.ticketsSold ?? "—"} />
            <Stat label="Bookings" value={d.bookings.length} />
            <Stat label="Checked in" value={d.bookings.reduce((s: number, b: any) => s + Number(b.checkedIn || 0), 0)} />
            <Stat label="Refund requests" value={d.refunds.length} tone={d.refunds.some((r: any) => r.status === "requested") ? "alert" : undefined} />
          </div>

          <form className="mt-6 space-y-4 rounded-xl bg-slate-50 p-4 sm:p-5" onSubmit={saveTerms}>
            <h3 className="font-semibold text-slate-900">Booking terms shown to attendees</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-semibold text-slate-600 sm:col-span-2">Refund policy
                <textarea className={input} rows={3} value={terms.refundPolicy} placeholder="Leave empty to show the standard policy." onChange={(e) => setTerms({ ...terms, refundPolicy: e.target.value })} />
              </label>
              <label className="text-xs font-semibold text-slate-600">Directions (https link)
                <input className={input} value={terms.directionsUrl} placeholder="https://maps.google.com/..." onChange={(e) => setTerms({ ...terms, directionsUrl: e.target.value })} />
              </label>
              <label className="text-xs font-semibold text-slate-600">Booking closes
                <input className={input} type="datetime-local" value={terms.bookingDeadline} onChange={(e) => setTerms({ ...terms, bookingDeadline: e.target.value })} />
              </label>
            </div>

            <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-4">
              <h4 className="text-sm font-semibold text-slate-900">Questions for attendees <span className="font-normal text-slate-500">(up to 8)</span></h4>
              <p className="text-xs text-slate-500">Short answers take a line of text. Choice questions need at least two options, separated by commas.</p>
              {questions.map((q, i) => (
                <div key={i} className="grid gap-2 rounded-lg bg-slate-50 p-2.5 sm:grid-cols-[2fr_1.2fr_auto_2fr_auto] sm:items-center">
                  <input aria-label={`Question ${i + 1} label`} className={input + " mt-0"} placeholder="Question" value={q.label} onChange={(e) => setQuestions(questions.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
                  <select aria-label={`Question ${i + 1} type`} className={input + " mt-0"} value={q.type} onChange={(e) => setQuestions(questions.map((x, j) => (j === i ? { ...x, type: e.target.value as "text" | "choice" } : x)))}>
                    <option value="text">Short answer</option>
                    <option value="choice">Choice</option>
                  </select>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600"><input type="checkbox" className="rounded border-slate-300" checked={q.required} onChange={(e) => setQuestions(questions.map((x, j) => (j === i ? { ...x, required: e.target.checked } : x)))} /> Required</label>
                  <input aria-label={`Question ${i + 1} options`} disabled={q.type !== "choice"} className={input + " mt-0 disabled:bg-slate-100"} placeholder="Options, comma separated" value={q.optionsText} onChange={(e) => setQuestions(questions.map((x, j) => (j === i ? { ...x, optionsText: e.target.value } : x)))} />
                  <button type="button" className="text-left text-xs font-semibold text-rose-700 hover:underline" onClick={() => setQuestions(questions.filter((_, j) => j !== i))}>Remove</button>
                </div>
              ))}
              {questions.length < 8 ? <button type="button" className={btnGhost} onClick={() => setQuestions([...questions, blankQuestion()])}>Add question</button> : null}
            </div>

            <div className="flex justify-end">
              <button type="submit" disabled={busy} className={btnPrimary}>{busy ? "Saving…" : "Save terms and questions"}</button>
            </div>
          </form>

          <h3 className="mt-7 font-semibold text-slate-900">Ticket categories</h3>
          <div className="mt-2 overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left" style={{ minWidth: 560 }}>
              <thead className="bg-slate-50"><tr><th className={th}>Name</th><th className={th}>Price</th><th className={th}>Sold</th><th className={th}>Capacity</th><th className={th}>Per buyer</th><th className={th}>On sale</th></tr></thead>
              {d.types.length ? (
                <tbody className="divide-y divide-slate-100">
                  {d.types.map((t: any) => (
                    <tr key={t.id}><td className={td + " font-medium"}>{t.name}</td><td className={td}>{t.priceCents ? kes(t.priceCents) : "Free"}</td><td className={td}>{t.sold}</td><td className={td}>{t.capacity ?? "No limit"}</td><td className={td}>{t.maxPerBuyer}</td><td className={td}><Pill tone={t.enabled ? "good" : "muted"}>{t.enabled ? "Yes" : "No"}</Pill></td></tr>
                  ))}
                </tbody>
              ) : (
                <EmptyRow colSpan={6}>No ticket categories. The event uses its default price.</EmptyRow>
              )}
            </table>
          </div>

          <h3 className="mt-7 font-semibold text-slate-900">Bookings <span className="font-normal text-slate-500">({d.bookings.length})</span></h3>
          <div className="mt-2 overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left" style={{ minWidth: 900 }}>
              <thead className="bg-slate-50"><tr><th className={th}>Reference</th><th className={th}>Attendee</th><th className={th}>Tickets</th><th className={th}>Subtotal</th><th className={th}>Fee</th><th className={th}>Status</th><th className={th}>Checked in</th><th className={th}>Receipt</th></tr></thead>
              {d.bookings.length ? (
                <tbody className="divide-y divide-slate-100">
                  {d.bookings.map((b: any) => (
                    <tr key={b.id}>
                      <td className={td + " font-mono text-xs"}>{b.bookingRef || "—"}</td>
                      <td className={td + " text-xs"}>{b.name}<br /><span className="text-slate-500">{b.email}</span></td>
                      <td className={td}>{b.tickets}</td>
                      <td className={td}>{kes(b.subtotalCents)}</td>
                      <td className={td}>{kes(b.feeCents)}</td>
                      <td className={td + " text-xs"}>{b.statusLabel}</td>
                      <td className={td}>{b.checkedIn}</td>
                      <td className={td + " font-mono text-xs"}>{b.paymentRef || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              ) : (
                <EmptyRow colSpan={8}>No bookings yet.</EmptyRow>
              )}
            </table>
          </div>

          <h3 className="mt-7 font-semibold text-slate-900">Refund requests <span className="font-normal text-slate-500">({d.refunds.length})</span></h3>
          {d.refunds.length ? (
            <ul className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-200 text-sm">
              {d.refunds.map((r: any) => (
                <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
                  <span>{kes(r.amountCents)} · {r.reason || "no reason given"}</span>
                  <span className="flex items-center gap-2 text-xs text-slate-500">
                    requested by {r.requestedBy}{r.providerRef ? ` · ref ${r.providerRef}` : ""}
                    <Pill tone={REFUND_TONE[r.status] || "muted"}>{r.status}</Pill>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-slate-500">No refund requests for this event.</p>
          )}
        </section>
      ) : null}

      {dlg ? <ActionDialog req={dlg} onClose={() => setDlg(null)} /> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 5. Editor's picks                                                   */
/* ------------------------------------------------------------------ */

export function EventsHubPicksPanel() {
  const [events, setEvents] = useState<any[] | null>(null);
  const [flash, setFlash] = useState<Flash>(null);
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");

  const load = () =>
    editorPickCandidatesFn()
      .then((r: any) => setEvents(Array.isArray(r) ? r : []))
      .catch((e) => setFlash({ text: errText(e, "Could not load events."), tone: "error" }));

  useEffect(() => {
    void load();
  }, []);

  const picks = useMemo(() => (events || []).filter((e) => e.isEditorPick).sort((a, b) => a.editorOrder - b.editorOrder), [events]);
  const others = useMemo(() => {
    const ql = search.trim().toLowerCase();
    return (events || [])
      .filter((e) => !e.isEditorPick)
      .filter((e) => !ql || String(e.title || "").toLowerCase().includes(ql) || String(e.city || "").toLowerCase().includes(ql));
  }, [events, search]);

  /** Writes the given order to the server, changing only the picks whose position moved. */
  const saveOrder = async (ordered: any[]) => {
    setBusy(true);
    try {
      for (let i = 0; i < ordered.length; i++) {
        if (ordered[i].editorOrder !== i) {
          await setEditorPickFn({ data: { eventId: ordered[i].id, pick: true, order: i } });
        }
      }
      setFlash({ text: "Editor's picks order saved.", tone: "ok" });
      await load();
    } catch (e) {
      setFlash({ text: errText(e, "Could not save the order."), tone: "error" });
    } finally {
      setBusy(false);
    }
  };

  const move = (index: number, dir: -1 | 1) => {
    const next = [...picks];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    void saveOrder(next);
  };

  const setPick = async (id: string, pick: boolean, title: string) => {
    setBusy(true);
    try {
      await setEditorPickFn({ data: { eventId: id, pick, order: pick ? picks.length : 0 } });
      setFlash({ text: pick ? `"${title}" is now an editor's pick.` : `"${title}" removed from editor's picks.`, tone: "ok" });
      await load();
    } catch (e) {
      setFlash({ text: errText(e, "Could not save."), tone: "error" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Header title="Editor's picks" subtitle="Only events chosen here are shown as editor's picks. The first pick is the homepage hero when it is set. Use the arrows to change the order." />
      <FlashBar flash={flash} onClose={() => setFlash(null)} />
      {!events ? <p className="text-sm text-slate-500">Loading…</p> : null}

      {events ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className={`${card} p-5`}>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Current picks</h2>
              <Pill tone="warn">{picks.length} selected</Pill>
            </div>
            {picks.length ? (
              <ol className="mt-3 space-y-2">
                {picks.map((e, i) => (
                  <li key={e.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#7f1733] text-xs font-bold text-white">{i + 1}</span>
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                      {e.coverImage ? <img src={e.coverImage} alt="" className="h-full w-full object-cover" loading="lazy" /> : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">{e.title}</p>
                      <p className="truncate text-xs text-slate-500">{when(e.startsAt)}{e.city ? ` · ${e.city}` : ""}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button type="button" aria-label={`Move ${e.title} up`} disabled={busy || i === 0} onClick={() => move(i, -1)} className={btnGhost + " px-2 py-1"}>↑</button>
                      <button type="button" aria-label={`Move ${e.title} down`} disabled={busy || i === picks.length - 1} onClick={() => move(i, 1)} className={btnGhost + " px-2 py-1"}>↓</button>
                      <button type="button" disabled={busy} onClick={() => void setPick(e.id, false, e.title)} className={`${btnRow} ${rowDanger}`}>Remove</button>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-3 text-sm text-slate-500">No editor's picks yet. Choose events from the list on the right.</p>
            )}
          </section>

          <section className={`${card} p-5`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900">Add a pick</h2>
              <input className={input + " mt-0 w-56"} aria-label="Search upcoming events" placeholder="Search by title or town" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            {others.length ? (
              <ul className="mt-3 max-h-[480px] space-y-2 overflow-y-auto pr-1">
                {others.map((e) => (
                  <li key={e.id} className="flex items-center gap-3 rounded-xl border border-slate-200 p-2.5">
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                      {e.coverImage ? <img src={e.coverImage} alt="" className="h-full w-full object-cover" loading="lazy" /> : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">{e.title}</p>
                      <p className="truncate text-xs text-slate-500">{when(e.startsAt)}{e.city ? ` · ${e.city}` : ""}</p>
                    </div>
                    <button type="button" disabled={busy} onClick={() => void setPick(e.id, true, e.title)} className={`${btnRow} ${rowAccent} shrink-0`}>Make editor's pick</button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-slate-500">{search ? "No events match that search." : "Every upcoming event is already a pick."}</p>
            )}
          </section>
        </div>
      ) : null}
    </div>
  );
}
