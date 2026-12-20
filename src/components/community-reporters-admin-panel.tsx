import { useEffect, useState, type ReactNode } from "react";
import { btnClass, inputClass } from "@/components/ui";
import {
  adminAssignPageManagerFn,
  adminListPageManagersFn,
  adminSetServiceAccessFn,
  serviceAccessSettingsFn,
} from "@/lib/news/community-reporters-function";
import {
  markRewardPaidFn,
  moderateSubmissionFn,
  reporterActionFn,
  reporterDirectoryFn,
  reporterOverviewFn,
  reporterSubmissionsFn,
} from "@/lib/news/community-reporters-admin-function";

type Sub = "overview" | "applicants" | "reporters" | "submissions" | "rewards" | "managers";
const SUBS: [Sub, string][] = [
  ["overview", "Overview"],
  ["applicants", "Applications"],
  ["reporters", "Reporters"],
  ["submissions", "Submissions"],
  ["rewards", "Rewards"],
  ["managers", "Managers & settings"],
];

const kes = (c: number) => `KES ${((Number(c) || 0) / 100).toLocaleString()}`;
const when = (v: string | null | undefined) => (v ? new Date(v).toLocaleString() : "—");
type Notify = { ok: (m: string) => void; fail: (m: string) => void };

/** Full Community Reporter management: applications, reporters, submissions, rewards, managers. */
export function CommunityReportersAdminPanel() {
  const [sub, setSub] = useState<Sub>("overview");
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
    <section className="space-y-5 rounded-2xl border border-line bg-white p-5">
      <div>
        <h2 className="font-serif text-2xl text-ink">Community reporters</h2>
        <p className="text-sm text-mute">
          Approve reporters, review and publish their updates, manage rewards and the reporter team.
        </p>
      </div>
      {msg && <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-900">{msg}</p>}
      {err && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{err}</p>}
      <nav className="flex flex-wrap gap-2 text-sm">
        {SUBS.map(([k, label]) => (
          <button
            key={k}
            type="button"
            className={btnClass + (sub === k ? " bg-indigo-700 text-white" : "")}
            onClick={() => {
              setMsg("");
              setErr("");
              setSub(k);
            }}
          >
            {label}
          </button>
        ))}
      </nav>
      {sub === "overview" && <OverviewView notify={notify} onGo={setSub} />}
      {sub === "applicants" && <ReportersView notify={notify} filter="applicants" />}
      {sub === "reporters" && <ReportersView notify={notify} filter="all" />}
      {sub === "submissions" && <SubmissionsView notify={notify} />}
      {sub === "rewards" && <RewardsView notify={notify} />}
      {sub === "managers" && <ManagersView notify={notify} />}
    </section>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="text-sm text-mute">{children}</p>;
}

function OverviewView({ notify, onGo }: { notify: Notify; onGo: (s: Sub) => void }) {
  const [o, setO] = useState<any>(null);
  useEffect(() => {
    reporterOverviewFn()
      .then(setO)
      .catch((e: any) => notify.fail(e?.message || "Could not load overview"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!o) return <Empty>Loading overview…</Empty>;
  const count = (s: string) => o.submissionsByStatus.find((r: any) => r.status === s)?.count || 0;
  const card = (label: string, value: string, go?: Sub) => (
    <button
      type="button"
      onClick={() => go && onGo(go)}
      className="rounded-xl border border-slate-200 p-4 text-left hover:border-indigo-300"
    >
      <p className="text-xs uppercase tracking-wide text-mute">{label}</p>
      <p className="mt-1 text-xl font-semibold text-ink">{value}</p>
    </button>
  );
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {card("Awaiting application review", String(o.applicants), "applicants")}
      {card("Approved reporters", String(o.approved), "reporters")}
      {card("Suspended", String(o.suspended), "reporters")}
      {card("Submissions waiting review", String(count("pending")), "submissions")}
      {card("Published updates", String(count("published")), "submissions")}
      {card("Rewards awaiting payment", kes(o.pendingRewardCents), "rewards")}
    </div>
  );
}

function ReportersView({ notify, filter }: { notify: Notify; filter: "applicants" | "all" }) {
  const [f, setF] = useState<string>(filter);
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<any[]>([]);
  useEffect(() => setF(filter), [filter]);

  const load = () =>
    reporterDirectoryFn({ data: { filter: f, q: q || undefined } })
      .then((r: any) => setRows(Array.isArray(r) ? r : []))
      .catch((e: any) => notify.fail(e?.message || "Could not load reporters"));

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [f]);

  async function act(userId: string, action: "approve" | "reject" | "suspend" | "reinstate" | "revoke") {
    let reason = "";
    if (["reject", "suspend", "revoke"].includes(action)) {
      reason = window.prompt(
        action === "reject" ? "Reason for rejecting this application?"
          : action === "suspend" ? "Reason for suspending this reporter?"
          : "Reason for removing reporter status? Their open submissions will be rejected.",
      ) || "";
      if (reason.trim().length < 3) return notify.fail("A reason of at least 3 characters is required.");
    }
    try {
      await reporterActionFn({ data: { userId, action, reason } });
      notify.ok(
        { approve: "Reporter approved.", reject: "Application rejected.", suspend: "Reporter suspended.", reinstate: "Reporter reinstated.", revoke: "Reporter status removed." }[action],
      );
      await load();
    } catch (e: any) {
      notify.fail(e?.message || "Action failed");
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <select className={inputClass + " max-w-[12rem]"} value={f} onChange={(e) => setF(e.target.value)}>
          <option value="all">All reporters</option>
          <option value="applicants">Awaiting approval</option>
          <option value="approved">Approved</option>
          <option value="suspended">Suspended</option>
        </select>
        <input
          className={inputClass + " max-w-xs"}
          placeholder="Search name or handle"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") void load();
          }}
        />
        <button type="button" className={btnClass} onClick={() => void load()}>Search</button>
      </div>
      {!rows.length ? <Empty>No reporters match this filter.</Empty> : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-xs uppercase text-mute">
              <tr>
                <th className="pb-2 pr-3">Reporter</th>
                <th className="pb-2 pr-3">Status</th>
                <th className="pb-2 pr-3">Updates</th>
                <th className="pb-2 pr-3">Rewards</th>
                <th className="pb-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.userId} className="border-t border-line align-top">
                  <td className="py-2 pr-3">
                    <p className="font-medium">{r.displayName || "—"}</p>
                    <p className="text-xs text-mute">{r.handle ? `@${r.handle}` : r.userId}</p>
                    <p className="text-xs text-mute">Since {when(r.since)}</p>
                  </td>
                  <td className="py-2 pr-3">
                    {r.suspended ? <span className="text-red-700">Suspended</span> : r.approved ? "Approved" : "Awaiting approval"}
                    {r.suspendedReason ? <span className="block text-xs text-mute">{r.suspendedReason}</span> : null}
                  </td>
                  <td className="py-2 pr-3">{r.published} published · {r.submissions} total</td>
                  <td className="py-2 pr-3">
                    <span className="block">Pending {kes(r.pendingRewardCents)}</span>
                    <span className="block text-xs text-mute">Paid {kes(r.paidRewardCents)}</span>
                  </td>
                  <td className="space-x-2 py-2 whitespace-nowrap">
                    {!r.approved && !r.suspended && (
                      <button type="button" className="text-xs font-semibold text-green-700 underline" onClick={() => void act(r.userId, "approve")}>Approve</button>
                    )}
                    {!r.approved && !r.suspended && (
                      <button type="button" className="text-xs font-semibold text-red-700 underline" onClick={() => void act(r.userId, "reject")}>Reject</button>
                    )}
                    {r.approved && !r.suspended && (
                      <button type="button" className="text-xs font-semibold text-amber-700 underline" onClick={() => void act(r.userId, "suspend")}>Suspend</button>
                    )}
                    {r.suspended && (
                      <button type="button" className="text-xs font-semibold text-green-700 underline" onClick={() => void act(r.userId, "reinstate")}>Reinstate</button>
                    )}
                    {(r.approved || r.suspended) && (
                      <button type="button" className="text-xs font-semibold text-slate-600 underline" onClick={() => void act(r.userId, "revoke")}>Remove status</button>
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

function SubmissionsView({ notify }: { notify: Notify }) {
  const [status, setStatus] = useState("pending");
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<any[]>([]);
  const load = () =>
    reporterSubmissionsFn({ data: { status: status || undefined, q: q || undefined } })
      .then((r: any) => setRows(Array.isArray(r) ? r : []))
      .catch((e: any) => notify.fail(e?.message || "Could not load submissions"));
  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  async function act(id: string, action: string, opts: { note?: string; rewardCents?: number } = {}) {
    try {
      await moderateSubmissionFn({ data: { id, action, ...opts } });
      notify.ok(
        { publish: "Update published.", reject: "Update rejected.", revise: "Sent back to the reporter.", feature: "Featured.", unfeature: "Unfeatured.", set_reward: "Reward saved." }[action] || "Saved.",
      );
      await load();
    } catch (e: any) {
      notify.fail(e?.message || "Action failed");
    }
  }

  function askNote(prompt: string, min = 3) {
    const note = window.prompt(prompt) || "";
    return note.trim().length >= min ? note : null;
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <select className={inputClass + " max-w-[11rem]"} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="pending">Waiting review</option>
          <option value="published">Published</option>
          <option value="rejected">Rejected</option>
        </select>
        <input className={inputClass + " max-w-xs"} placeholder="Search title or reporter" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") void load(); }} />
        <button type="button" className={btnClass} onClick={() => void load()}>Search</button>
      </div>
      {!rows.length ? <Empty>No submissions match this filter.</Empty> : (
        <ul className="space-y-3">
          {rows.map((s) => (
            <li key={s.id} className="rounded-xl border border-line p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-ink">{s.title || "Untitled"} {s.featured ? <span className="text-xs text-indigo-700">· Featured</span> : null}</p>
                  <p className="text-xs text-mute">
                    {s.displayName || s.userId} · {s.category}{s.location ? ` · ${s.location}` : ""} · {when(s.createdAt)} · {s.mediaCount} media
                  </p>
                </div>
                <span className="text-xs capitalize text-mute">{s.status}</span>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{s.body}</p>
              {!s.consentGiven && <p className="mt-2 text-xs text-red-700">No consent confirmation — cannot be published.</p>}
              {s.adminNote ? <p className="mt-2 text-xs text-mute">Note: {s.adminNote}</p> : null}
              <div className="mt-3 flex flex-wrap gap-3 text-xs font-semibold">
                {s.status !== "published" && s.consentGiven && (
                  <button type="button" className="text-green-700 underline" onClick={() => void act(s.id, "publish", { note: "" })}>Publish</button>
                )}
                {s.status !== "rejected" && (
                  <button type="button" className="text-red-700 underline" onClick={() => {
                    const note = askNote("Reason for rejecting this update?");
                    if (note) void act(s.id, "reject", { note });
                    else notify.fail("A reason of at least 3 characters is required.");
                  }}>Reject</button>
                )}
                {s.status === "pending" && (
                  <button type="button" className="text-amber-700 underline" onClick={() => {
                    const note = askNote("What should the reporter change?");
                    if (note) void act(s.id, "revise", { note });
                    else notify.fail("Tell the reporter what to change.");
                  }}>Send back for changes</button>
                )}
                <button type="button" className="text-indigo-700 underline" onClick={() => void act(s.id, s.featured ? "unfeature" : "feature")}>
                  {s.featured ? "Unfeature" : "Feature"}
                </button>
                <button type="button" className="text-slate-700 underline" onClick={() => {
                  const v = window.prompt("Reward for this update (KES, 0 for none):", String(s.rewardCents / 100));
                  if (v == null) return;
                  const kesVal = Number(v);
                  if (!Number.isFinite(kesVal) || kesVal < 0) return notify.fail("Enter a valid amount.");
                  void act(s.id, "set_reward", { rewardCents: Math.round(kesVal * 100) });
                }}>Set reward ({kes(s.rewardCents)})</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function RewardsView({ notify }: { notify: Notify }) {
  const [rows, setRows] = useState<any[]>([]);
  const load = () =>
    reporterSubmissionsFn({ data: {} })
      .then((r: any) => setRows((Array.isArray(r) ? r : []).filter((s: any) => s.rewardCents > 0)))
      .catch((e: any) => notify.fail(e?.message || "Could not load rewards"));
  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function pay(id: string) {
    const ref = window.prompt("Payment reference (M-Pesa or bank):") || "";
    if (ref.trim().length < 3) return notify.fail("A payment reference is required.");
    try {
      await markRewardPaidFn({ data: { id, ref } });
      notify.ok("Reward marked as paid.");
      await load();
    } catch (e: any) {
      notify.fail(e?.message || "Could not mark paid");
    }
  }

  if (!rows.length) return <Empty>No rewards set yet. Set a reward on a submission to see it here.</Empty>;
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead className="text-xs uppercase text-mute">
          <tr>
            <th className="pb-2 pr-3">Update</th>
            <th className="pb-2 pr-3">Reporter</th>
            <th className="pb-2 pr-3">Reward</th>
            <th className="pb-2 pr-3">Status</th>
            <th className="pb-2">Action</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((s) => (
            <tr key={s.id} className="border-t border-line">
              <td className="py-2 pr-3">{s.title || "Untitled"}</td>
              <td className="py-2 pr-3">{s.displayName || s.userId}</td>
              <td className="py-2 pr-3">{kes(s.rewardCents)}</td>
              <td className="py-2 pr-3">
                {s.rewardStatus === "paid" ? `Paid · ${s.payoutRef}` : s.rewardStatus === "pending" ? "Awaiting payment" : s.rewardStatus}
              </td>
              <td className="py-2">
                {s.rewardStatus === "pending" && (
                  <button type="button" className="text-xs font-semibold text-green-700 underline" onClick={() => void pay(s.id)}>Mark paid</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ManagersView({ notify }: { notify: Notify }) {
  const [settings, setSettings] = useState<any>(null);
  const [managers, setManagers] = useState<any[]>([]);
  const [pageKey] = useState("community_reporters");
  const [userId, setUserId] = useState("");
  const [canModerate, setCanModerate] = useState(true);
  const [canPublish, setCanPublish] = useState(true);

  const load = () =>
    Promise.all([
      serviceAccessSettingsFn().then((s: any) => setSettings(s)),
      adminListPageManagersFn({ data: { pageKey } }).then((r: any) => setManagers(Array.isArray(r) ? r : [])),
    ]).catch((e: any) => notify.fail(e?.message || "Could not load settings"));

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function saveSettings() {
    try {
      await adminSetServiceAccessFn({
        data: {
          communityReportersEnabled: !!settings.communityReportersEnabled,
          moderationMode: settings.moderationMode,
          rewardsEnabled: !!settings.rewardsEnabled,
          requireRegistrationForServices: !!settings.requireRegistrationForServices,
        },
      });
      notify.ok("Reporter settings saved.");
    } catch (e: any) {
      notify.fail(e?.message || "Could not save settings");
    }
  }

  async function assign() {
    if (!userId.trim()) return notify.fail("Enter the user ID of the page manager.");
    try {
      await adminAssignPageManagerFn({ data: { pageKey, userId: userId.trim(), role: "manager", canModerate, canPublish, canManageAds: false } });
      notify.ok("Page manager assigned.");
      setUserId("");
      await load();
    } catch (e: any) {
      notify.fail(e?.message || "Could not assign manager");
    }
  }

  return (
    <div className="space-y-6">
      {settings && (
        <div className="space-y-3 rounded-xl border border-line p-4 text-sm">
          <p className="font-semibold">Reporter settings</p>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={!!settings.communityReportersEnabled} onChange={(e) => setSettings({ ...settings, communityReportersEnabled: e.target.checked })} />
            Community reporter network is open
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={!!settings.rewardsEnabled} onChange={(e) => setSettings({ ...settings, rewardsEnabled: e.target.checked })} />
            Rewards enabled
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={!!settings.requireRegistrationForServices} onChange={(e) => setSettings({ ...settings, requireRegistrationForServices: e.target.checked })} />
            Require a registered account to submit
          </label>
          <label className="block text-xs text-mute">
            Moderation
            <select className={inputClass + " mt-1 max-w-xs"} value={settings.moderationMode} onChange={(e) => setSettings({ ...settings, moderationMode: e.target.value })}>
              <option value="review">Every update is reviewed</option>
              <option value="open">Open (publish immediately)</option>
            </select>
          </label>
          <button type="button" className={btnClass + " bg-indigo-700 text-white"} onClick={() => void saveSettings()}>Save settings</button>
          <p className="text-xs text-mute">The public join-page wording is edited in CMS → Community reporter page.</p>
        </div>
      )}

      <div className="space-y-3 rounded-xl border border-line p-4 text-sm">
        <p className="font-semibold">Page managers</p>
        {!managers.length ? <Empty>No page managers assigned.</Empty> : (
          <ul className="divide-y">
            {managers.map((m: any) => (
              <li key={m.id || m.user_id} className="py-2">
                {m.display_name || m.user_id} · {m.role || "manager"} · moderate: {m.can_moderate ? "yes" : "no"} · publish: {m.can_publish ? "yes" : "no"}
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap items-end gap-2">
          <input className={inputClass + " max-w-xs"} placeholder="User ID" value={userId} onChange={(e) => setUserId(e.target.value)} />
          <label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={canModerate} onChange={(e) => setCanModerate(e.target.checked)} /> Moderate</label>
          <label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={canPublish} onChange={(e) => setCanPublish(e.target.checked)} /> Publish</label>
          <button type="button" className={btnClass} onClick={() => void assign()}>Assign manager</button>
        </div>
      </div>
    </div>
  );
}
