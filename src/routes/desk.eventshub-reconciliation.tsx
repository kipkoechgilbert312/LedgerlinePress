/** Desk: EventsHub reconciliation. Checks each organiser's ledger, balances and paid bookings. Admins only. */
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { reconciliationReportFn, statementReconciliationFn } from "@/lib/news/eventshub-completion-function";

export const Route = createFileRoute("/desk/eventshub-reconciliation")({
  head: () => ({ meta: [{ title: "EventsHub reconciliation · Desk" }, { name: "robots", content: "noindex" }] }),
  component: Reconciliation,
});

const money = (c: number) => `KES ${(Number(c || 0) / 100).toLocaleString()}`;

function Reconciliation() {
  const [report, setReport] = useState<any | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    reconciliationReportFn().then((r: any) => setReport(r)).catch((e: any) => setErr(e?.message || "Could not run the report."));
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

  const [stmt, setStmt] = useState<any | null>(null);
  const [stmtErr, setStmtErr] = useState("");
  const checkStatement = (file: File | undefined) => {
    if (!file) return;
    setStmtErr("");
    file.text().then((csv) => statementReconciliationFn({ data: { csv } })).then((r: any) => setStmt(r)).catch((e: any) => setStmtErr(e?.message || "The statement could not be checked."));
  };

  return (
    <main className="mx-auto max-w-6xl p-4 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-bold">EventsHub reconciliation</h1>
          <p className="mt-1 max-w-3xl text-sm text-neutral-600">
            Balance and pending must equal sales, less refunds, less payouts paid. Any difference, negative balance or paid booking without a ticket is listed.
            This compares the ledger with itself. It does not read the M-Pesa statement, so check payments against the statement separately.
          </p>
        </div>
        <button type="button" onClick={download} disabled={!report} className="rounded-md bg-neutral-900 px-3 py-2 text-sm font-bold text-white disabled:opacity-50">Download CSV</button>
      </div>
      {err ? <p role="alert" className="mt-4 rounded-md bg-rose-50 p-3 text-sm text-rose-800">{err}</p> : null}
      {!report && !err ? <p className="mt-4 text-sm text-neutral-500">Running the report…</p> : null}
      {report ? (
        <>
          <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-4">
            <li className="rounded-md bg-neutral-100 p-2"><span className="font-bold">Sales (net):</span> {money(report.totals.salesNetCents)}</li>
            <li className="rounded-md bg-neutral-100 p-2"><span className="font-bold">Refunds:</span> {money(report.totals.refundsNetCents)}</li>
            <li className="rounded-md bg-neutral-100 p-2"><span className="font-bold">Payouts paid:</span> {money(report.totals.payoutsPaidCents)}</li>
            <li className={"rounded-md p-2 " + (report.totals.discrepancyCount ? "bg-rose-50" : "bg-emerald-50")}><span className="font-bold">Issues:</span> {report.totals.discrepancyCount}</li>
          </ul>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-xs">
              <thead className="text-neutral-500"><tr><th className="py-1">Organiser</th><th>Sales</th><th>Refunds</th><th>Paid out</th><th>Balance</th><th>Pending</th><th>Expected</th><th>Actual</th><th>Refund due</th><th>Issues</th></tr></thead>
              <tbody>
                {report.rows.map((r: any) => (
                  <tr key={r.organizerId} className={"border-t " + (r.discrepancies.length ? "bg-rose-50" : "")}>
                    <td className="py-1">{r.name || r.organizerId}</td>
                    <td>{money(r.salesNetCents)}</td>
                    <td>{money(r.refundsNetCents)}</td>
                    <td>{money(r.payoutsPaidCents)}</td>
                    <td>{money(r.balanceCents)}</td>
                    <td>{money(r.pendingCents)}</td>
                    <td>{money(r.expectedCents)}</td>
                    <td>{money(r.actualCents)}</td>
                    <td>{r.refundDue || 0}</td>
                    <td>{r.discrepancies.map((d: any) => d.message).join(" ") || "None"}</td>
                  </tr>
                ))}
                {!report.rows.length ? <tr><td colSpan={10} className="py-4 text-neutral-500">No organisers yet.</td></tr> : null}
              </tbody>
            </table>
          </div>
          <section className="mt-8 rounded-2xl border border-neutral-200 p-4">
            <h2 className="text-lg font-semibold">Check against an M-Pesa statement</h2>
            <p className="mt-1 text-xs text-neutral-600">Upload the M-Pesa statement CSV for the period. Each paid EventsHub booking is matched by receipt and amount, and money on the statement with no booking is listed.</p>
            <input type="file" accept=".csv,text/csv" aria-label="M-Pesa statement CSV" className="mt-2 text-sm" onChange={(e) => checkStatement(e.target.files?.[0])} />
            {stmtErr ? <p role="alert" className="mt-2 text-sm text-rose-800">{stmtErr}</p> : null}
            {stmt ? (
              <div className="mt-3 space-y-3 text-sm">
                <p>{stmt.statementRows} credits on the statement, {stmt.bookingsChecked} paid bookings checked. <strong>{stmt.matched} matched.</strong></p>
                {stmt.amountMismatches.length ? <div><p className="font-semibold text-rose-800">Amount differs ({stmt.amountMismatches.length})</p><ul className="ml-4 list-disc text-xs">{stmt.amountMismatches.map((x: any) => <li key={x.bookingId}>{x.receipt}: booked KES {x.expectedKes}, statement KES {x.statementKes}</li>)}</ul></div> : null}
                {stmt.missingFromStatement.length ? <div><p className="font-semibold text-rose-800">Paid in EventsHub, not on the statement ({stmt.missingFromStatement.length})</p><ul className="ml-4 list-disc text-xs">{stmt.missingFromStatement.map((x: any) => <li key={x.id}>{x.receipt || "no receipt"} · {x.eventTitle} · {x.status}</li>)}</ul></div> : null}
                {stmt.unrecordedCredits.length ? <div><p className="font-semibold text-rose-800">On the statement, no EventsHub booking ({stmt.unrecordedCredits.length})</p><ul className="ml-4 list-disc text-xs">{stmt.unrecordedCredits.map((x: any) => <li key={x.receipt}>{x.receipt} · KES {x.amountKes} · {x.date}</li>)}</ul></div> : null}
                {!stmt.amountMismatches.length && !stmt.missingFromStatement.length && !stmt.unrecordedCredits.length ? <p className="text-emerald-800">Everything agrees.</p> : null}
              </div>
            ) : null}
          </section>
          <p className="mt-3 text-xs text-neutral-500">"Refund due" bookings were paid after the event filled. They were not credited, so refund them from the M-Pesa side and mark them in the audit notes.</p>
        </>
      ) : null}
    </main>
  );
}
