import { useCallback, useEffect, useState } from "react";
import {
  listPayoutReconciliationQueueFn,
  resolvePayoutReconciliationItemFn,
} from "@/lib/news/api-functions";
import { btnClass, inputClass } from "@/components/ui";

type QueueRow = {
  id: string;
  payout_id: string;
  reason: string;
  status: string;
  detail_snapshot?: string;
  amount_cents?: number;
  payout_status?: string;
  conversation_id?: string;
  originator_conversation_id?: string;
  provider_tx_id?: string;
  correlation_status?: string;
  created_at?: string;
};

/** Admin UI for payout_reconciliation_queue. Does not settle or refund. */
export function AdminPayoutReconciliationPanel() {
  const [rows, setRows] = useState<QueueRow[]>([]);
  const [status, setStatus] = useState("open");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [edit, setEdit] = useState<Record<string, { conv: string; orig: string; tx: string; note: string }>>({});

  const load = useCallback(async () => {
    setErr("");
    try {
      const r = await listPayoutReconciliationQueueFn({ data: { status, limit: 100 } });
      setRows((r?.rows || []) as QueueRow[]);
      if (r?.error) setErr(r.error);
    } catch (e: any) {
      setErr(e?.message || "Load failed");
    }
  }, [status]);

  useEffect(() => {
    void load();
  }, [load]);

  async function resolve(row: QueueRow, resolution: "resolved" | "ignored") {
    setBusy(true);
    setMsg("");
    setErr("");
    const e = edit[row.id] || { conv: "", orig: "", tx: "", note: "" };
    try {
      await resolvePayoutReconciliationItemFn({
        data: {
          queueId: row.id,
          resolution,
          note: e.note,
          conversationId: e.conv || undefined,
          originatorConversationId: e.orig || undefined,
          providerTxId: e.tx || undefined,
        },
      });
      setMsg(`${resolution} ${row.id.slice(0, 8)}…`);
      await load();
    } catch (ex: any) {
      setErr(ex?.message || "Resolve failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-4 rounded border border-line p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-serif text-xl">Payout ID reconciliation queue</h3>
          <p className="text-xs text-mute">
            Legacy rows flagged during structured-ID backfill. Resolve only after verifying provider IDs.
            Never settles or refunds.
          </p>
        </div>
        <div className="flex gap-2">
          <select className={inputClass} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="open">Open</option>
            <option value="resolved">Resolved</option>
            <option value="ignored">Ignored</option>
            <option value="all">All</option>
          </select>
          <button type="button" className={btnClass} disabled={busy} onClick={() => void load()}>
            Refresh
          </button>
        </div>
      </div>
      {msg ? <p className="text-sm text-green-800">{msg}</p> : null}
      {err ? <p className="text-sm text-claret">{err}</p> : null}
      {!rows.length ? (
        <p className="text-sm text-mute">No queue items for this filter.</p>
      ) : (
        <ul className="space-y-4">
          {rows.map((row) => {
            const e = edit[row.id] || {
              conv: row.conversation_id || "",
              orig: row.originator_conversation_id || "",
              tx: row.provider_tx_id || "",
              note: "",
            };
            return (
              <li key={row.id} className="rounded border border-line p-3 text-sm space-y-2">
                <div className="flex flex-wrap justify-between gap-2">
                  <div>
                    <p className="font-medium">
                      Payout {row.payout_id?.slice(0, 12)}… · {(Number(row.amount_cents || 0) / 100).toFixed(2)} ·{" "}
                      {row.payout_status || "?"}
                    </p>
                    <p className="text-xs text-mute">
                      reason: {row.reason} · correlation: {row.correlation_status || "—"} · queue: {row.status}
                    </p>
                  </div>
                  <p className="text-xs text-mute">{row.created_at ? String(row.created_at) : ""}</p>
                </div>
                <pre className="max-h-24 overflow-auto rounded bg-black/5 p-2 text-xs whitespace-pre-wrap">
                  {String(row.detail_snapshot || "").slice(0, 800) || "(no detail snapshot)"}
                </pre>
                {row.status === "open" ? (
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      className={inputClass}
                      placeholder="ConversationID"
                      value={e.conv}
                      onChange={(ev) => setEdit((s) => ({ ...s, [row.id]: { ...e, conv: ev.target.value } }))}
                    />
                    <input
                      className={inputClass}
                      placeholder="OriginatorConversationID"
                      value={e.orig}
                      onChange={(ev) => setEdit((s) => ({ ...s, [row.id]: { ...e, orig: ev.target.value } }))}
                    />
                    <input
                      className={inputClass}
                      placeholder="TransactionID / provider_tx_id"
                      value={e.tx}
                      onChange={(ev) => setEdit((s) => ({ ...s, [row.id]: { ...e, tx: ev.target.value } }))}
                    />
                    <input
                      className={inputClass}
                      placeholder="Resolution note"
                      value={e.note}
                      onChange={(ev) => setEdit((s) => ({ ...s, [row.id]: { ...e, note: ev.target.value } }))}
                    />
                    <div className="flex gap-2 sm:col-span-2">
                      <button type="button" className={btnClass} disabled={busy} onClick={() => void resolve(row, "resolved")}>
                        Resolve (set IDs if provided)
                      </button>
                      <button type="button" className="text-xs underline" disabled={busy} onClick={() => void resolve(row, "ignored")}>
                        Ignore
                      </button>
                    </div>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
