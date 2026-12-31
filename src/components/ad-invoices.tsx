import { useEffect, useState } from "react";
import { listAdInvoicesFn } from "@/lib/news/ad-invoices";

const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const money = (cents: number) => `KSh ${(cents / 100).toLocaleString("en-KE", { minimumFractionDigits: 2 })}`;
const code = (n: number) => `LP-AD-${String(n).padStart(5, "0")}`;

function download(r: any) {
  const kind = r.paid ? "Receipt" : "Invoice";
  const rows = [
    ["Number", code(Number(r.number))],
    ["Issued", r.issued],
    ["Billed to", `${r.business_name} ${r.contact_email}`],
    ["Description", `Advertising campaign: ${r.description}`],
    ["Total", money(r.amount_cents)],
    ["Status", r.paid ? `Paid ${r.paid}` : r.void ? "Void" : "Unpaid"],
    ["Payment reference", r.payment_ref || "-"],
  ];
  const html = `<!doctype html><meta charset="utf-8"><title>${kind} ${code(Number(r.number))}</title>
<body style="font-family:sans-serif;max-width:640px;margin:40px auto;padding:0 16px">
<h1>LedgerlinePress</h1><h2>${kind}</h2><table cellpadding="8" style="border-collapse:collapse;width:100%">
${rows.map(([k, v]) => `<tr><th align="left" style="border-bottom:1px solid #ccc">${k}</th><td style="border-bottom:1px solid #ccc">${esc(v)}</td></tr>`).join("")}
</table>`;
  const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${kind}-${code(Number(r.number))}.html`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function AdInvoices({ all = false }: { all?: boolean }) {
  const [rows, setRows] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const load = () =>
    listAdInvoicesFn({ data: { all } })
      .then((r: any) => { setRows(r); setMsg(""); })
      .catch((e: any) => setMsg(e.message));
  useEffect(() => { void load(); }, [all]);
  const paid = rows.filter((r) => r.paid).reduce((n, r) => n + r.amount_cents, 0);
  const owed = rows.filter((r) => !r.paid && !r.void).reduce((n, r) => n + r.amount_cents, 0);
  return (
    <section className="space-y-2 text-sm">
      <h2 className="font-semibold">Invoices and receipts</h2>
      <p>{all ? "Collected" : "Paid"} {money(paid)} · Outstanding {money(owed)}</p>
      <button type="button" className="underline" onClick={() => void load()}>Refresh</button>
      {!rows.length ? <p className="text-mute">No invoices yet.</p> : null}
      {rows.map((r) => (
        <div key={r.number} className="border-t border-line pt-1">
          <p>{code(Number(r.number))} · {all ? `${r.business_name} · ` : ""}{r.description} · {money(r.amount_cents)} · {r.paid ? "Paid" : r.void ? "Void" : "Unpaid"}</p>
          <button type="button" className="underline" onClick={() => download(r)}>Download {r.paid ? "receipt" : "invoice"}</button>
        </div>
      ))}
      {msg ? <p role="status">{msg}</p> : null}
    </section>
  );
}
