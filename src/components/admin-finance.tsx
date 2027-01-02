import { useEffect, useState } from "react";
import { financeOverviewFn, authorLedgerFn, creditActionFn, payoutActionFn } from "@/lib/news/admin-finance-function";
import { btnClass, btnLine, inputClass } from "@/components/ui";

const kes = (c: unknown) => "KES " + (Number(c || 0) / 100).toLocaleString(undefined, { minimumFractionDigits: 2 });
const day = (d: unknown) => new Date(String(d)).toLocaleDateString();

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line bg-card p-3">
      <p className="text-xs text-mute">{label}</p>
      <p className="mt-1 text-lg font-semibold tabular-nums">{value}</p>
    </div>
  );
}

function download(name: string, rows: unknown[][]) {
  // A leading quote stops a spreadsheet from running a user's text as a formula.
  const cell = (v: unknown) => `"${String(v ?? "").replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  const url = URL.createObjectURL(new Blob([rows.map((r) => r.map(cell).join(",")).join("\n")], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

export function AdminFinance({ view }: { view: "earnings" | "payouts" }) {
  const [data, setData] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [author, setAuthor] = useState<any>(null);
  const [rows, setRows] = useState<any[]>([]);
  const [text, setText] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    setData(await financeOverviewFn({ data: { search } }));
    if (author) setRows((await authorLedgerFn({ data: { userId: author.user_id } })) as any[]);
  }
  async function run(work: () => Promise<unknown>) {
    setBusy(true);
    setMsg("");
    try {
      await work();
      await load();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    void run(async () => {});
  }, [author]);

  if (!data) return <p className="text-sm text-mute">{msg || "Loading…"}</p>;
  const who = (id: string) => data.people.find((p: any) => p.user_id === id) || {};
  const field = (id: string, placeholder: string) => (
    <input className={inputClass} placeholder={placeholder} value={text[id] || ""}
      onChange={(e) => setText({ ...text, [id]: e.target.value })} />
  );

  return (
    <div className="space-y-4">
      {msg ? <p className="text-sm text-claret">{msg}</p> : null}
      {view === "earnings" ? (
        <>
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
            <Stat label="Total author earnings" value={kes(data.totals.total)} />
            <Stat label="Pending" value={kes(data.totals.pending)} />
            <Stat label="Approved" value={kes(data.totals.approved)} />
            <Stat label="Authors" value={String(data.totals.authors)} />
          </div>
          <div className="flex gap-2">
            <input className={inputClass} placeholder="Search author" value={search} onChange={(e) => setSearch(e.target.value)} />
            <button type="button" className={btnLine} disabled={busy} onClick={() => void run(async () => {})}>Search</button>
            <button type="button" className={btnLine} onClick={() => download("author-earnings.csv", [
              ["Author", "Handle", "Earned KES", "Pending KES", "Balance KES"],
              ...data.authors.map((a: any) => [a.display_name, a.handle, a.earned / 100, a.pending / 100, a.balance / 100]),
            ])}>Export</button>
          </div>
          {data.authors.map((a: any) => (
            <button type="button" key={a.user_id} onClick={() => setAuthor(a)}
              className={"block w-full rounded-xl border p-3 text-left text-sm " + (author?.user_id === a.user_id ? "border-claret" : "border-line")}>
              <span className="font-semibold">{a.display_name || a.handle}</span>
              <span className="block text-mute">Earned {kes(a.earned)} · Pending {kes(a.pending)} · Balance {kes(a.balance)}</span>
            </button>
          ))}
          {!data.authors.length ? <p className="text-sm text-mute">No authors found.</p> : null}
          {author ? (
            <section className="space-y-2 border-t border-line pt-3">
              <h3 className="font-serif text-xl">{author.display_name || author.handle}</h3>
              {rows.map((r) => (
                <div key={r.id} className="rounded-lg border border-line p-3 text-sm">
                  <p className="font-semibold">{kes(r.amount_cents)} · {r.kind}</p>
                  <p className="text-mute">
                    {day(r.created_at)} · {r.reverse_reason ? "Reversed: " + r.reverse_reason : r.status}
                    {r.unusual ? " · Unusually high volume that day, please check" : ""}
                  </p>
                  {!r.reverse_reason && r.status !== "ledger" ? (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {r.status === "pending" ? (
                        <button type="button" className={btnClass} disabled={busy}
                          onClick={() => void run(() => creditActionFn({ data: { id: r.id, action: "approve", reason: "" } }))}>Approve</button>
                      ) : null}
                      {field(r.id, "Reason for reversing")}
                      <button type="button" className={btnLine} disabled={busy}
                        onClick={() => void run(() => creditActionFn({ data: { id: r.id, action: "reverse", reason: text[r.id] || "" } }))}>Reverse</button>
                    </div>
                  ) : null}
                </div>
              ))}
              {!rows.length ? <p className="text-sm text-mute">No credits yet.</p> : null}
            </section>
          ) : null}
        </>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Awaiting payment" value={kes(data.sums.awaiting)} />
            <Stat label="Successfully paid" value={kes(data.sums.paid)} />
          </div>
          <button type="button" className={btnLine} onClick={() => download("payouts.csv", [
            ["Date", "Author", "Amount KES", "Method", "Status", "Note"],
            ...data.payments.map((p: any) => [day(p.created_at), who(p.user_id).display_name, p.amount_cents / 100, p.method, p.status, p.note]),
          ])}>Export</button>
          {data.payments.map((p: any) => {
            const u = who(p.user_id);
            const call = (action: "approve" | "reject" | "paid" | "failed") =>
              void run(() => payoutActionFn({ data: { source: p.source, id: p.id, action, text: text[p.id] || "" } }));
            const open = ["pending", "scheduled", "held"].includes(p.status);
            const sending = ["approved", "processing"].includes(p.status);
            return (
              <div key={p.source + p.id} className="space-y-2 rounded-xl border border-line p-3 text-sm">
                <p className="font-semibold">{u.display_name || u.handle || p.user_id} · {kes(p.amount_cents)}</p>
                <p className="text-mute">{day(p.created_at)} · {p.source === "wallet" ? "Wallet" : "Desk"} · <strong>{p.status}</strong></p>
                <p className="break-all text-mute">
                  Pay to: {p.method || u.payment_method || "not set"} {u.payment_phone || u.payment_details || p.destination}
                </p>
                {p.note ? <p className="text-mute">{p.note}</p> : null}
                {open || sending || p.status === "paid" ? (
                  <>
                    {field(p.id, sending ? "Transaction reference, or reason" : "Reason")}
                    <div className="flex flex-wrap gap-2">
                      {["pending", "scheduled"].includes(p.status) ? <button type="button" className={btnClass} disabled={busy} onClick={() => call("approve")}>Approve</button> : null}
                      {sending ? <button type="button" className={btnClass} disabled={busy} onClick={() => call("paid")}>Confirm paid</button> : null}
                      {open || p.status === "approved" ? <button type="button" className={btnLine} disabled={busy} onClick={() => call("reject")}>Reject</button> : null}
                      {sending || p.status === "paid" ? <button type="button" className={btnLine} disabled={busy} onClick={() => call("failed")}>{p.status === "paid" ? "Mark reversed" : "Failed"}</button> : null}
                    </div>
                  </>
                ) : null}
              </div>
            );
          })}
          {!data.payments.length ? <p className="text-sm text-mute">No payout requests yet.</p> : null}
        </>
      )}
    </div>
  );
}
