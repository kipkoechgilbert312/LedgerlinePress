import { useEffect, useState, type ReactNode } from "react";
import { btnClass, inputClass } from "@/components/ui";
import {
  adminAffiliateDetailFn,
  adminAffiliateDirectoryFn,
  adminCommissionsCsvFn,
  adminCommissionsFn,
  adminFraudFlagsFn,
  adminGetProgrammeSettingsFn,
  adminListRulesFn,
  adminListWithdrawalsFn,
  adminNetworkOverviewFn,
  adminProcessWithdrawalFn,
  adminReleaseHoldsFn,
  adminReverseCommissionFn,
  adminReviewAffiliateFn,
  adminReviewFraudFlagFn,
  adminUpdateProgrammeSettingsFn,
  adminUpdateRuleFn,
} from "@/lib/affiliate/server-functions";

type Tab = "overview" | "affiliates" | "commissions" | "withdrawals" | "rules" | "settings" | "fraud";
const TABS: [Tab, string][] = [
  ["overview", "Overview"],
  ["affiliates", "Affiliates"],
  ["commissions", "Commissions"],
  ["withdrawals", "Withdrawals"],
  ["rules", "Rules"],
  ["settings", "Settings"],
  ["fraud", "Fraud flags"],
];

const kes = (cents: number, cur = "KES") => `${cur} ${((Number(cents) || 0) / 100).toLocaleString()}`;

function downloadCsv(filename: string, csv: string) {
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

type Notify = { ok: (m: string) => void; fail: (m: string) => void };

/** Full affiliate network management for admins. Every action is checked on the server. */
export function AffiliateNetworkAdmin({ footer }: { footer?: ReactNode }) {
  const [tab, setTab] = useState<Tab>("overview");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const notify: Notify = {
    ok: (m) => {
      setErr("");
      setMsg(m);
    },
    fail: (m) => {
      setMsg("");
      setErr(m);
    },
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-6">
      <header>
        <h1 className="font-serif text-2xl text-slate-900">Affiliate network</h1>
        <p className="text-sm text-slate-500">
          Manage affiliates, commissions, withdrawals, rules and fraud review. Every change is recorded in the audit log.
        </p>
      </header>
      {msg && <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-900">{msg}</p>}
      {err && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{err}</p>}
      <nav className="flex flex-wrap gap-2 text-sm">
        {TABS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={btnClass + (tab === key ? " bg-indigo-700 text-white" : "")}
            onClick={() => {
              setMsg("");
              setErr("");
              setTab(key);
            }}
          >
            {label}
          </button>
        ))}
      </nav>

      {tab === "overview" && <OverviewPanel notify={notify} />}
      {tab === "affiliates" && <AffiliatesPanel notify={notify} />}
      {tab === "commissions" && <CommissionsPanel notify={notify} />}
      {tab === "withdrawals" && <WithdrawalsPanel notify={notify} />}
      {tab === "rules" && <RulesPanel notify={notify} />}
      {tab === "settings" && <SettingsPanel notify={notify} />}
      {tab === "fraud" && <FraudPanel notify={notify} />}

      {footer ? <div className="pt-4">{footer}</div> : null}
    </div>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="font-semibold text-slate-900">{title}</h2>
      {children}
    </section>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="text-sm text-slate-500">{text}</p>;
}

function OverviewPanel({ notify }: { notify: Notify }) {
  const [o, setO] = useState<any>(null);
  const load = () =>
    adminNetworkOverviewFn()
      .then(setO)
      .catch((e: any) => notify.fail(e?.message || "Could not load overview"));
  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!o) return <Empty text="Loading overview…" />;
  const sum = (rows: any[]) => rows.reduce((t, r) => t + r.count, 0);
  const stat = (label: string, value: string) => (
    <div className="rounded-xl border border-slate-200 p-4">
      <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-xl font-semibold text-slate-900">{value}</p>
    </div>
  );
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-4">
        {stat("Affiliates", String(sum(o.affiliates)))}
        {stat("Clicks", String(o.clicks))}
        {stat("Open fraud flags", String(o.openFraudFlags))}
        {stat("Pending commissions", kes(o.commissions.find((c: any) => c.status === "pending")?.cents || 0))}
      </div>
      <Card title="Affiliates by status">
        <ul className="divide-y text-sm">
          {o.affiliates.map((r: any) => (
            <li key={r.status} className="flex justify-between py-2">
              <span className="capitalize">{r.status}</span>
              <strong>{r.count}</strong>
            </li>
          ))}
          {!o.affiliates.length && <Empty text="No affiliates yet." />}
        </ul>
      </Card>
      <Card title="Commissions by status">
        <ul className="divide-y text-sm">
          {o.commissions.map((r: any) => (
            <li key={r.status} className="flex justify-between py-2">
              <span className="capitalize">{r.status}</span>
              <span>
                {r.count} · {kes(r.cents)}
              </span>
            </li>
          ))}
          {!o.commissions.length && <Empty text="No commissions yet." />}
        </ul>
      </Card>
      <Card title="Withdrawals by status">
        <ul className="divide-y text-sm">
          {o.withdrawals.map((r: any) => (
            <li key={r.status} className="flex justify-between py-2">
              <span className="capitalize">{r.status}</span>
              <span>
                {r.count} · {kes(r.cents)}
              </span>
            </li>
          ))}
          {!o.withdrawals.length && <Empty text="No withdrawals yet." />}
        </ul>
      </Card>
    </div>
  );
}

function AffiliatesPanel({ notify }: { notify: Notify }) {
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<any[]>([]);
  const [selected, setSelected] = useState<string>("");
  const [detail, setDetail] = useState<any>(null);

  const load = () =>
    adminAffiliateDirectoryFn({ data: { status: status || undefined, q: q || undefined } })
      .then(setRows)
      .catch((e: any) => notify.fail(e?.message || "Could not load affiliates"));

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  async function act(id: string, action: "approve" | "reject" | "suspend", okText: string) {
    let reason = "";
    if (action === "reject" || action === "suspend") {
      reason = window.prompt(action === "reject" ? "Reason for rejecting?" : "Reason for suspending?") || "";
      if (reason.trim().length < 3) return notify.fail("A reason of at least 3 characters is required.");
    }
    try {
      await adminReviewAffiliateFn({ data: { id, action, reason } });
      notify.ok(okText);
      await load();
      if (selected === id) await openDetail(id);
    } catch (e: any) {
      notify.fail(e?.message || "Action failed");
    }
  }

  async function openDetail(id: string) {
    setSelected(id);
    try {
      setDetail(await adminAffiliateDetailFn({ data: { id } }));
    } catch (e: any) {
      notify.fail(e?.message || "Could not load affiliate");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <select className={inputClass + " max-w-[10rem]"} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="suspended">Suspended</option>
          <option value="rejected">Rejected</option>
        </select>
        <input
          className={inputClass + " max-w-xs"}
          placeholder="Search name, code or email"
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

      <Card title={`Affiliates (${rows.length})`}>
        {!rows.length ? (
          <Empty text="No affiliates match these filters." />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="text-xs uppercase text-slate-500">
                <tr>
                  <th className="pb-2 pr-3">Name</th>
                  <th className="pb-2 pr-3">Code</th>
                  <th className="pb-2 pr-3">Status</th>
                  <th className="pb-2 pr-3">Clicks</th>
                  <th className="pb-2 pr-3">Referred</th>
                  <th className="pb-2 pr-3">Open</th>
                  <th className="pb-2 pr-3">Paid</th>
                  <th className="pb-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-t border-slate-100 align-top">
                    <td className="py-2 pr-3">
                      <p className="font-medium">{r.displayName || "—"}</p>
                      <p className="text-xs text-slate-500">{r.contactEmail}</p>
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs">{r.publicCode}</td>
                    <td className="py-2 pr-3 capitalize">{r.status}</td>
                    <td className="py-2 pr-3">{r.clicks}</td>
                    <td className="py-2 pr-3">{r.conversions}</td>
                    <td className="py-2 pr-3">{kes(r.openCents)}</td>
                    <td className="py-2 pr-3">{kes(r.paidCents)}</td>
                    <td className="space-x-2 py-2 whitespace-nowrap">
                      <button type="button" className="text-xs font-semibold text-indigo-700 underline" onClick={() => void openDetail(r.id)}>
                        View
                      </button>
                      {r.status !== "approved" && (
                        <button type="button" className="text-xs font-semibold text-green-700 underline" onClick={() => void act(r.id, "approve", "Affiliate approved.")}>
                          {r.status === "suspended" || r.status === "rejected" ? "Reinstate" : "Approve"}
                        </button>
                      )}
                      {r.status === "pending" && (
                        <button type="button" className="text-xs font-semibold text-red-700 underline" onClick={() => void act(r.id, "reject", "Affiliate rejected.")}>
                          Reject
                        </button>
                      )}
                      {r.status === "approved" && (
                        <button type="button" className="text-xs font-semibold text-amber-700 underline" onClick={() => void act(r.id, "suspend", "Affiliate suspended.")}>
                          Suspend
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {detail && selected && (
        <Card title={`${detail.affiliate.displayName || detail.affiliate.publicCode} · ${detail.affiliate.status}`}>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2 text-sm">
              <p><span className="text-slate-500">Code:</span> <span className="font-mono">{detail.affiliate.publicCode}</span></p>
              <p><span className="text-slate-500">Email:</span> {detail.affiliate.contactEmail || "—"}</p>
              <p><span className="text-slate-500">Joined:</span> {new Date(detail.affiliate.createdAt).toLocaleDateString()}</p>
              <p className="font-semibold">Links</p>
              {!detail.links.length ? <Empty text="No campaign links." /> : (
                <ul className="text-xs">
                  {detail.links.map((l: any) => (
                    <li key={l.code} className="font-mono">/{l.code} · {l.campaign} · {l.status}</li>
                  ))}
                </ul>
              )}
            </div>
            <div className="space-y-2 text-sm">
              <p className="font-semibold">Withdrawals</p>
              {!detail.withdrawals.length ? <Empty text="No withdrawals." /> : (
                <ul className="text-xs">
                  {detail.withdrawals.map((w: any) => (
                    <li key={w.id}>{kes(w.amountCents, w.currency)} · {w.method} · {w.status}{w.reason ? ` · ${w.reason}` : ""}</li>
                  ))}
                </ul>
              )}
              <p className="font-semibold">Fraud flags</p>
              {!detail.fraudFlags.length ? <Empty text="None." /> : (
                <ul className="text-xs">
                  {detail.fraudFlags.map((f: any) => (
                    <li key={f.id}>{f.reason} · {f.status}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          <p className="pt-2 font-semibold text-sm">Commissions</p>
          {!detail.commissions.length ? <Empty text="No commissions yet." /> : (
            <ul className="divide-y text-xs">
              {detail.commissions.map((c: any) => (
                <li key={c.id} className="flex justify-between py-1.5">
                  <span>{new Date(c.createdAt).toLocaleDateString()} · {c.eventType} · {c.service}</span>
                  <span>{kes(c.amountCents, c.currency)} · {c.status}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
    </div>
  );
}

function CommissionsPanel({ notify }: { notify: Notify }) {
  const [status, setStatus] = useState("");
  const [rows, setRows] = useState<any[]>([]);
  const load = () =>
    adminCommissionsFn({ data: { status: status || undefined } })
      .then(setRows)
      .catch((e: any) => notify.fail(e?.message || "Could not load commissions"));
  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  async function reverse(id: string) {
    const reason = window.prompt("Reason for reversing this commission?") || "";
    if (reason.trim().length < 3) return notify.fail("A reason of at least 3 characters is required.");
    try {
      await adminReverseCommissionFn({ data: { id, reason } });
      notify.ok("Commission reversed.");
      await load();
    } catch (e: any) {
      notify.fail(e?.message || "Could not reverse");
    }
  }

  async function exportCsv() {
    try {
      const r = await adminCommissionsCsvFn();
      downloadCsv(r.filename, r.csv);
    } catch (e: any) {
      notify.fail(e?.message || "Export failed");
    }
  }

  return (
    <Card title="Commissions">
      <div className="flex flex-wrap items-center gap-2">
        <select className={inputClass + " max-w-[10rem]"} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="available">Available</option>
          <option value="paid">Paid</option>
          <option value="reversed">Reversed</option>
        </select>
        <button type="button" className={btnClass} onClick={() => void exportCsv()}>
          Export CSV
        </button>
      </div>
      {!rows.length ? (
        <Empty text="No commissions match this filter." />
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-xs uppercase text-slate-500">
              <tr>
                <th className="pb-2 pr-3">Date</th>
                <th className="pb-2 pr-3">Affiliate</th>
                <th className="pb-2 pr-3">Event</th>
                <th className="pb-2 pr-3">Amount</th>
                <th className="pb-2 pr-3">Status</th>
                <th className="pb-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-slate-100">
                  <td className="py-2 pr-3">{new Date(r.createdAt).toLocaleDateString()}</td>
                  <td className="py-2 pr-3 font-mono text-xs">{r.publicCode}</td>
                  <td className="py-2 pr-3">{r.eventType} · {r.service}</td>
                  <td className="py-2 pr-3">{kes(r.amountCents, r.currency)}</td>
                  <td className="py-2 pr-3 capitalize">
                    {r.status}
                    {r.reversalReason ? <span className="block text-xs text-slate-500">{r.reversalReason}</span> : null}
                  </td>
                  <td className="py-2">
                    {["pending", "approved", "available"].includes(r.status) && (
                      <button type="button" className="text-xs font-semibold text-red-700 underline" onClick={() => void reverse(r.id)}>
                        Reverse
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

function WithdrawalsPanel({ notify }: { notify: Notify }) {
  const [rows, setRows] = useState<any[]>([]);
  const load = () =>
    adminListWithdrawalsFn()
      .then(setRows)
      .catch((e: any) => notify.fail(e?.message || "Could not load withdrawals"));
  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function act(id: string, action: "approve" | "reject" | "mark_paid") {
    const body: Record<string, string> = { id, action };
    if (action === "reject") {
      const reason = window.prompt("Reason for rejecting this withdrawal?") || "";
      if (reason.trim().length < 3) return notify.fail("A reason is required.");
      body.reason = reason;
    }
    if (action === "mark_paid") {
      const ref = window.prompt("Payment reference (M-Pesa or bank):") || "";
      if (ref.trim().length < 3) return notify.fail("A payment reference is required.");
      body.paymentReference = ref;
    }
    try {
      await adminProcessWithdrawalFn({ data: body });
      notify.ok("Withdrawal updated.");
      await load();
    } catch (e: any) {
      notify.fail(e?.message || "Action failed");
    }
  }

  return (
    <Card title="Withdrawal requests">
      {!rows.length ? (
        <Empty text="No withdrawal requests." />
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-xs uppercase text-slate-500">
              <tr>
                <th className="pb-2 pr-3">Requested</th>
                <th className="pb-2 pr-3">Affiliate</th>
                <th className="pb-2 pr-3">Amount</th>
                <th className="pb-2 pr-3">Method</th>
                <th className="pb-2 pr-3">Status</th>
                <th className="pb-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((w) => (
                <tr key={w.id} className="border-t border-slate-100">
                  <td className="py-2 pr-3">{new Date(w.requestedAt).toLocaleDateString()}</td>
                  <td className="py-2 pr-3">{w.displayName || w.publicCode}</td>
                  <td className="py-2 pr-3">{kes(w.amountCents)}</td>
                  <td className="py-2 pr-3">{w.payoutMethod}</td>
                  <td className="py-2 pr-3 capitalize">{w.status}</td>
                  <td className="space-x-2 py-2 whitespace-nowrap">
                    {["requested", "reserved"].includes(w.status) && (
                      <button type="button" className="text-xs font-semibold text-green-700 underline" onClick={() => void act(w.id, "approve")}>
                        Approve
                      </button>
                    )}
                    {["requested", "reserved", "approved"].includes(w.status) && (
                      <>
                        <button type="button" className="text-xs font-semibold text-indigo-700 underline" onClick={() => void act(w.id, "mark_paid")}>
                          Mark paid
                        </button>
                        <button type="button" className="text-xs font-semibold text-red-700 underline" onClick={() => void act(w.id, "reject")}>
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
    </Card>
  );
}

function RulesPanel({ notify }: { notify: Notify }) {
  const [rules, setRules] = useState<any[]>([]);
  const load = () =>
    adminListRulesFn()
      .then((r: any[]) => setRules(r))
      .catch((e: any) => notify.fail(e?.message || "Could not load rules"));
  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function patch(id: string, key: string, value: unknown) {
    setRules((rs) => rs.map((r) => (r.id === id ? { ...r, [key]: value } : r)));
  }

  async function save(r: any) {
    try {
      await adminUpdateRuleFn({
        data: {
          id: r.id,
          enabled: r.enabled,
          amountOrRate: Number(r.amountOrRate) || 0,
          holdPeriodDays: Number(r.holdPeriodDays) || 0,
          approvalMode: r.approvalMode,
          perUserLimit: Number(r.perUserLimit) || 0,
          perAffiliateDailyLimit: Number(r.perAffiliateDailyLimit) || 0,
          perAffiliateMonthlyLimit: Number(r.perAffiliateMonthlyLimit) || 0,
          programmeMonthlyBudgetCents: Number(r.programmeMonthlyBudgetCents) || 0,
        },
      });
      notify.ok(`Saved ${r.name}.`);
    } catch (e: any) {
      notify.fail(e?.message || "Could not save rule");
    }
  }

  if (!rules.length) return <Card title="Commission rules"><Empty text="No rules configured." /></Card>;

  return (
    <Card title="Commission rules">
      <div className="space-y-3">
        {rules.map((r) => (
          <div key={r.id} className="grid gap-2 rounded-xl border border-slate-200 p-3 md:grid-cols-4">
            <div className="md:col-span-4 text-sm">
              <p className="font-semibold">{r.name}</p>
              <p className="text-xs text-slate-500">{r.eventType} · {r.service} · {r.rewardType}</p>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={!!r.enabled} onChange={(e) => patch(r.id, "enabled", e.target.checked)} />
              Enabled
            </label>
            <label className="text-xs">
              Amount or rate
              <input className={inputClass + " mt-1"} value={r.amountOrRate ?? 0} onChange={(e) => patch(r.id, "amountOrRate", e.target.value)} />
            </label>
            <label className="text-xs">
              Hold (days)
              <input className={inputClass + " mt-1"} value={r.holdPeriodDays ?? 0} onChange={(e) => patch(r.id, "holdPeriodDays", e.target.value)} />
            </label>
            <label className="text-xs">
              Approval
              <select className={inputClass + " mt-1"} value={r.approvalMode || "auto"} onChange={(e) => patch(r.id, "approvalMode", e.target.value)}>
                <option value="auto">Automatic</option>
                <option value="manual">Manual review</option>
              </select>
            </label>
            <label className="text-xs">
              Daily limit per affiliate
              <input className={inputClass + " mt-1"} value={r.perAffiliateDailyLimit ?? 0} onChange={(e) => patch(r.id, "perAffiliateDailyLimit", e.target.value)} />
            </label>
            <label className="text-xs">
              Monthly budget (cents, 0 = none)
              <input className={inputClass + " mt-1"} value={r.programmeMonthlyBudgetCents ?? 0} onChange={(e) => patch(r.id, "programmeMonthlyBudgetCents", e.target.value)} />
            </label>
            <div className="flex items-end">
              <button type="button" className={btnClass + " bg-indigo-700 text-white"} onClick={() => void save(r)}>
                Save rule
              </button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function SettingsPanel({ notify }: { notify: Notify }) {
  const [s, setS] = useState<any>(null);
  useEffect(() => {
    adminGetProgrammeSettingsFn()
      .then((r: any) => setS(r.settings))
      .catch((e: any) => notify.fail(e?.message || "Could not load settings"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!s) return <Empty text="Loading settings…" />;

  const set = (k: string, v: unknown) => setS((x: any) => ({ ...x, [k]: v }));

  async function save() {
    try {
      await adminUpdateProgrammeSettingsFn({
        data: {
          enabled: !!s.enabled,
          approvalMode: s.approvalMode,
          attributionWindowDays: Number(s.attributionWindowDays) || 30,
          attributionModel: s.attributionModel,
          holdPeriodDays: Number(s.holdPeriodDays) || 0,
          withdrawalMinCents: Number(s.withdrawalMinCents) || 0,
          recentAccountDays: Number(s.recentAccountDays) || 0,
          selfReferralBlocked: !!s.selfReferralBlocked,
          newsBudgetCentsMonthly: Number(s.newsBudgetCentsMonthly) || 0,
        },
      });
      notify.ok("Programme settings saved.");
    } catch (e: any) {
      notify.fail(e?.message || "Could not save settings");
    }
  }

  return (
    <Card title="Programme settings">
      <div className="grid gap-3 md:grid-cols-2 text-sm">
        <label className="flex items-center gap-2 md:col-span-2">
          <input type="checkbox" checked={!!s.enabled} onChange={(e) => set("enabled", e.target.checked)} />
          Programme open for new affiliates
        </label>
        <label className="flex items-center gap-2 md:col-span-2">
          <input type="checkbox" checked={!!s.selfReferralBlocked} onChange={(e) => set("selfReferralBlocked", e.target.checked)} />
          Block self-referrals
        </label>
        <label className="text-xs">
          New applications
          <select className={inputClass + " mt-1"} value={s.approvalMode || "manual"} onChange={(e) => set("approvalMode", e.target.value)}>
            <option value="manual">Manual approval</option>
            <option value="auto">Automatic approval</option>
          </select>
        </label>
        <label className="text-xs">
          Attribution model
          <select className={inputClass + " mt-1"} value={s.attributionModel || "first_touch"} onChange={(e) => set("attributionModel", e.target.value)}>
            <option value="first_touch">First-touch</option>
            <option value="last_click">Last-click</option>
          </select>
        </label>
        <label className="text-xs">
          Attribution window (days)
          <input className={inputClass + " mt-1"} value={s.attributionWindowDays ?? 30} onChange={(e) => set("attributionWindowDays", e.target.value)} />
        </label>
        <label className="text-xs">
          Only attribute accounts newer than (days)
          <input className={inputClass + " mt-1"} value={s.recentAccountDays ?? 7} onChange={(e) => set("recentAccountDays", e.target.value)} />
        </label>
        <label className="text-xs">
          Default hold before payable (days)
          <input className={inputClass + " mt-1"} value={s.holdPeriodDays ?? 7} onChange={(e) => set("holdPeriodDays", e.target.value)} />
        </label>
        <label className="text-xs">
          Minimum withdrawal (cents)
          <input className={inputClass + " mt-1"} value={s.withdrawalMinCents ?? 0} onChange={(e) => set("withdrawalMinCents", e.target.value)} />
        </label>
        <label className="text-xs md:col-span-2">
          Monthly news reading budget (cents, 0 = none)
          <input className={inputClass + " mt-1"} value={s.newsBudgetCentsMonthly ?? 0} onChange={(e) => set("newsBudgetCentsMonthly", e.target.value)} />
        </label>
        <p className="text-xs text-slate-500 md:col-span-2">
          Payment API keys are configured once in Desk → Payments and used automatically. They are not entered here.
        </p>
      </div>
      <button type="button" className={btnClass + " bg-indigo-700 text-white"} onClick={() => void save()}>
        Save settings
      </button>
    </Card>
  );
}

function FraudPanel({ notify }: { notify: Notify }) {
  const [rows, setRows] = useState<any[]>([]);
  const load = () =>
    adminFraudFlagsFn()
      .then(setRows)
      .catch((e: any) => notify.fail(e?.message || "Could not load fraud flags"));
  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function review(id: string, action: "reviewed" | "dismissed") {
    try {
      await adminReviewFraudFlagFn({ data: { id, action } });
      notify.ok(`Flag ${action}.`);
      await load();
    } catch (e: any) {
      notify.fail(e?.message || "Could not update flag");
    }
  }

  return (
    <Card title="Fraud flags">
      {!rows.length ? (
        <Empty text="No fraud flags raised." />
      ) : (
        <ul className="divide-y text-sm">
          {rows.map((f) => (
            <li key={f.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <span>
                <span className="font-mono text-xs">{f.publicCode || "—"}</span> · {f.reason} ·{" "}
                <span className="capitalize">{f.status}</span> · {new Date(f.createdAt).toLocaleDateString()}
              </span>
              {f.status === "open" && (
                <span className="space-x-2">
                  <button type="button" className="text-xs font-semibold text-green-700 underline" onClick={() => void review(f.id, "reviewed")}>
                    Mark reviewed
                  </button>
                  <button type="button" className="text-xs font-semibold text-slate-600 underline" onClick={() => void review(f.id, "dismissed")}>
                    Dismiss
                  </button>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
