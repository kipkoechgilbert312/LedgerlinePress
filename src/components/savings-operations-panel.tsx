import { useEffect, useState } from "react";
import { btnClass, inputClass } from "@/components/ui";
import {
  savingsAdminAccountDeepDiveFn,
  savingsAdminAccountsFn,
  savingsAdminConfirmDepositFn,
  savingsAdminDepositsFn,
  savingsAdminProcessAccountFn,
  savingsAdminRejectDepositFn,
} from "@/lib/news/api-functions";

const money = (cents: number, cur = "KES") => `${cur} ${((Number(cents) || 0) / 100).toLocaleString()}`;
const when = (v: string | null) => (v ? new Date(v).toLocaleDateString() : "—");

/** Admin control of Wealth Builder accounts and deposits. Every action is checked on the server. */
export function SavingsOperationsPanel() {
  const [view, setView] = useState<"accounts" | "deposits">("accounts");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const ok = (m: string) => {
    setErr("");
    setMsg(m);
  };
  const fail = (m: string) => {
    setMsg("");
    setErr(m);
  };

  return (
    <div className="space-y-4 rounded-2xl border border-line bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold text-ink">Accounts & deposits</h3>
        <div className="flex gap-2 text-sm">
          {(["accounts", "deposits"] as const).map((v) => (
            <button
              key={v}
              type="button"
              className={btnClass + (view === v ? " bg-indigo-700 text-white" : "")}
              onClick={() => {
                setMsg("");
                setErr("");
                setView(v);
              }}
            >
              {v === "accounts" ? "Accounts" : "Deposits"}
            </button>
          ))}
        </div>
      </div>
      {msg && <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-900">{msg}</p>}
      {err && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{err}</p>}
      {view === "accounts" ? <AccountsView ok={ok} fail={fail} /> : <DepositsView ok={ok} fail={fail} />}
    </div>
  );
}

function AccountsView({ ok, fail }: { ok: (m: string) => void; fail: (m: string) => void }) {
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<any[]>([]);
  const [open, setOpen] = useState<string>("");
  const [deposits, setDeposits] = useState<any[]>([]);

  const load = () =>
    savingsAdminAccountsFn({ data: { status: status || undefined, q: q || undefined } })
      .then((r: any) => setRows(Array.isArray(r) ? r : []))
      .catch((e: any) => fail(e?.message || "Could not load accounts"));

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  async function viewDeposits(id: string) {
    setOpen(id);
    try {
      const r: any = await savingsAdminAccountDeepDiveFn({ data: { accountId: id } });
      setDeposits(r.deposits || []);
    } catch (e: any) {
      fail(e?.message || "Could not load deposits");
    }
  }

  async function process(id: string) {
    if (!window.confirm("Process maturity for this account now? Principal and interest will be credited per product rules.")) return;
    try {
      await savingsAdminProcessAccountFn({ data: { accountId: id } });
      ok("Maturity processed.");
      await load();
    } catch (e: any) {
      fail(e?.message || "Could not process maturity");
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <select className={inputClass + " max-w-[10rem]"} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="matured">Matured</option>
          <option value="pending_withdrawal">Pending withdrawal</option>
          <option value="closed">Closed</option>
        </select>
        <input
          className={inputClass + " max-w-xs"}
          placeholder="Search name, phone or user id"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") void load();
          }}
        />
        <button type="button" className={btnClass} onClick={() => void load()}>
          Search
        </button>
      </div>
      {!rows.length ? (
        <p className="text-sm text-mute">No savings accounts match these filters.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-xs uppercase text-mute">
              <tr>
                <th className="pb-2 pr-3">Holder</th>
                <th className="pb-2 pr-3">Product</th>
                <th className="pb-2 pr-3">Principal</th>
                <th className="pb-2 pr-3">Interest</th>
                <th className="pb-2 pr-3">Matures</th>
                <th className="pb-2 pr-3">Status</th>
                <th className="pb-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.id} className="border-t border-line align-top">
                  <td className="py-2 pr-3">
                    <p className="font-medium">{a.holderName || "—"}</p>
                    <p className="text-xs text-mute">{a.holderPhone}</p>
                  </td>
                  <td className="py-2 pr-3">{a.productName || "—"}</td>
                  <td className="py-2 pr-3">{money(a.principalCents, a.currency)}</td>
                  <td className="py-2 pr-3">{money(a.interestCents, a.currency)}</td>
                  <td className="py-2 pr-3">{when(a.maturesAt)}</td>
                  <td className="py-2 pr-3">
                    <span className="capitalize">{a.status.replace(/_/g, " ")}</span>
                    {a.pendingDeposits > 0 ? (
                      <span className="block text-xs text-amber-700">{a.pendingDeposits} pending deposit(s)</span>
                    ) : null}
                  </td>
                  <td className="space-x-2 py-2 whitespace-nowrap">
                    <button type="button" className="text-xs font-semibold text-indigo-700 underline" onClick={() => void viewDeposits(a.id)}>
                      Deposits
                    </button>
                    {(a.status === "active" || a.status === "matured") && (
                      <button type="button" className="text-xs font-semibold text-green-700 underline" onClick={() => void process(a.id)}>
                        Process maturity
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {open && (
        <div className="rounded-xl border border-line p-3">
          <p className="mb-2 text-sm font-semibold">Deposits for this account</p>
          {!deposits.length ? (
            <p className="text-sm text-mute">No deposits recorded.</p>
          ) : (
            <ul className="divide-y text-sm">
              {deposits.map((d: any) => (
                <li key={d.id} className="flex flex-wrap justify-between gap-2 py-1.5">
                  <span>
                    {when(d.createdAt)} · {d.method} · {d.paymentRef || "no ref"}
                  </span>
                  <span>
                    {money(d.amountCents, d.currency)} · {d.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function DepositsView({ ok, fail }: { ok: (m: string) => void; fail: (m: string) => void }) {
  const [status, setStatus] = useState("pending");
  const [rows, setRows] = useState<any[]>([]);

  const load = () =>
    savingsAdminDepositsFn({ data: { status: status || undefined } })
      .then((r: any) => setRows(Array.isArray(r) ? r : []))
      .catch((e: any) => fail(e?.message || "Could not load deposits"));

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  async function confirm(id: string) {
    if (!window.confirm("Confirm this deposit? It will credit the account.")) return;
    try {
      await savingsAdminConfirmDepositFn({ data: { depositId: id } });
      ok("Deposit confirmed and credited.");
      await load();
    } catch (e: any) {
      fail(e?.message || "Could not confirm deposit");
    }
  }

  async function reject(id: string) {
    const reason = window.prompt("Reason for rejecting this deposit?") || "";
    if (reason.trim().length < 3) return fail("A reason of at least 3 characters is required.");
    try {
      await savingsAdminRejectDepositFn({ data: { id, reason } });
      ok("Deposit rejected.");
      await load();
    } catch (e: any) {
      fail(e?.message || "Could not reject deposit");
    }
  }

  return (
    <div className="space-y-3">
      <select className={inputClass + " max-w-[10rem]"} value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="">All statuses</option>
        <option value="pending">Pending</option>
        <option value="confirmed">Confirmed</option>
        <option value="cancelled">Cancelled</option>
        <option value="failed">Failed</option>
      </select>
      {!rows.length ? (
        <p className="text-sm text-mute">No deposits match this filter.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-xs uppercase text-mute">
              <tr>
                <th className="pb-2 pr-3">Date</th>
                <th className="pb-2 pr-3">Holder</th>
                <th className="pb-2 pr-3">Amount</th>
                <th className="pb-2 pr-3">Method / ref</th>
                <th className="pb-2 pr-3">Status</th>
                <th className="pb-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => (
                <tr key={d.id} className="border-t border-line">
                  <td className="py-2 pr-3">{when(d.createdAt)}</td>
                  <td className="py-2 pr-3">{d.holderName || "—"}</td>
                  <td className="py-2 pr-3">{money(d.amountCents, d.currency)}</td>
                  <td className="py-2 pr-3">
                    {d.method} · <span className="font-mono text-xs">{d.paymentRef || "—"}</span>
                  </td>
                  <td className="py-2 pr-3 capitalize">
                    {d.status}
                    {d.note ? <span className="block text-xs text-mute">{d.note}</span> : null}
                  </td>
                  <td className="space-x-2 py-2 whitespace-nowrap">
                    {d.status === "pending" && (
                      <>
                        <button type="button" className="text-xs font-semibold text-green-700 underline" onClick={() => void confirm(d.id)}>
                          Confirm & credit
                        </button>
                        <button type="button" className="text-xs font-semibold text-red-700 underline" onClick={() => void reject(d.id)}>
                          Reject
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
