import { useEffect, useState } from "react";
import { btnClass, btnLine, inputClass } from "@/components/ui";
import {
  adminListHopeModerationFn, adminReviewHopeStoryFn, adminReviewHopeVerificationFn,
  adminHopeStoriesFn, adminHopeStoryUpdateFn, adminHopeStoryDeleteFn,
  adminHopeCreatorsFn, adminHopeBanUserFn, adminHopeRewardRulesFn, adminHopeRewardRuleSaveFn,
  adminSetHopeSettingsFn, hopeSettingsFn,
} from "@/lib/news/hope-stories-function";

type Tab = "queue" | "stories" | "creators" | "rewards";
const TABS: [Tab, string][] = [["queue", "Review queue"], ["stories", "Stories"], ["creators", "Creators"], ["rewards", "Earnings & rates"]];
const CATEGORIES = ["assistance", "survival", "medical", "education", "community", "other"];
const STATUSES = ["pending", "published", "rejected", "removed"];

function kes(cents: number) {
  return `KSh ${(Number(cents || 0) / 100).toLocaleString()}`;
}

function Pill({ tone, children }: { tone: "green" | "amber" | "red" | "slate"; children: React.ReactNode }) {
  const cls = { green: "bg-green-100 text-green-800", amber: "bg-amber-100 text-amber-900", red: "bg-red-100 text-red-800", slate: "bg-slate-100 text-slate-700" }[tone];
  return <span className={"rounded-full px-2 py-0.5 text-[11px] font-semibold " + cls}>{children}</span>;
}

/** Admin console for Hope: review, edit, delete stories; manage creators; set engagement earnings. Staff only, enforced on the server. */
export function HopeAdminConsole() {
  const [tab, setTab] = useState<Tab>("queue");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function act(fn: () => Promise<any>, ok: string) {
    setBusy(true); setErr(""); setMsg("");
    try { await fn(); setMsg(ok); } catch (e: any) { setErr(e?.message || "Something went wrong."); } finally { setBusy(false); }
  }

  return (
    <div className="space-y-6">
      <div role="tablist" className="flex flex-wrap gap-2">
        {TABS.map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
            className={"rounded-full px-4 py-1.5 text-sm font-semibold " + (tab === k ? "bg-[#2a1518] text-white" : "border border-rose-200 bg-white text-[#2a1518]")}>{l}</button>
        ))}
      </div>
      {msg ? <p role="status" className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-900">{msg}</p> : null}
      {err ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{err}</p> : null}
      {tab === "queue" ? <QueueTab act={act} busy={busy} /> : null}
      {tab === "stories" ? <StoriesTab act={act} busy={busy} /> : null}
      {tab === "creators" ? <CreatorsTab act={act} busy={busy} /> : null}
      {tab === "rewards" ? <RewardsTab act={act} busy={busy} /> : null}
    </div>
  );
}

function QueueTab({ act, busy }: { act: (fn: () => Promise<any>, ok: string) => Promise<void>; busy: boolean }) {
  const [data, setData] = useState<any>({ pending: [], verifications: [], reports: [] });
  const [loaded, setLoaded] = useState(false);
  const [err, setErr] = useState("");

  async function load() {
    try { setData(await adminListHopeModerationFn()); } catch (e: any) { setErr(e?.message || "Could not load the queue."); } finally { setLoaded(true); }
  }
  useEffect(() => { void load(); }, []);

  const pending: any[] = data?.pendingStories || [];
  const verifications: any[] = data?.verifications || [];
  const reports: any[] = data?.reports || [];

  return (
    <div className="space-y-8">
      {err ? <p role="alert" className="text-sm text-red-800">{err}</p> : null}
      {!loaded ? <p className="text-sm text-slate-500">Loading the queue…</p> : null}
      <section className="space-y-3">
        <h3 className="font-semibold text-[#2a1518]">Stories waiting for review ({pending.length})</h3>
        {pending.length === 0 && loaded ? <p className="text-sm text-slate-500">Nothing waiting.</p> : null}
        {pending.map((s: any) => (
          <article key={s.id} className="space-y-2 rounded-xl border border-rose-100 bg-white p-4">
            <p className="text-xs text-slate-500">{s.authorName || "Member"} · {s.category} · {s.locationName || "no location"}</p>
            <h4 className="font-serif text-lg font-semibold">{s.title}</h4>
            <p className="whitespace-pre-line text-sm text-slate-700">{String(s.body || "").slice(0, 600)}</p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button type="button" disabled={busy} className={btnClass} onClick={() => act(() => adminReviewHopeStoryFn({ data: { storyId: s.id, status: "published", adsEnabled: window.confirm("Show ads on this story?\n\nOK = ads on   ·   Cancel = ads off") } }), "Story published.").then(load)}>Approve and publish</button>
              <button type="button" disabled={busy} className={btnLine} onClick={() => act(() => adminReviewHopeStoryFn({ data: { storyId: s.id, status: "rejected" } }), "Story rejected.").then(load)}>Reject</button>
            </div>
          </article>
        ))}
      </section>

      <section className="space-y-3">
        <h3 className="font-semibold text-[#2a1518]">Creator verification requests ({verifications.length})</h3>
        {verifications.length === 0 && loaded ? <p className="text-sm text-slate-500">No requests waiting.</p> : null}
        {verifications.map((v: any) => (
          <article key={v.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-100 bg-white p-4">
            <div>
              <p className="font-semibold text-[#2a1518]">{v.name || "Member"}</p>
              <p className="text-xs text-slate-500">Requested {new Date(v.createdAt).toLocaleDateString()}</p>
            </div>
            <div className="flex gap-2">
              <button type="button" disabled={busy} className={btnClass} onClick={() => act(() => adminReviewHopeVerificationFn({ data: { requestId: v.id, status: "approved", note: "" } }), "Creator verified.").then(load)}>Approve creator</button>
              <button type="button" disabled={busy} className={btnLine} onClick={() => act(() => adminReviewHopeVerificationFn({ data: { requestId: v.id, status: "rejected", note: "" } }), "Request rejected.").then(load)}>Reject</button>
            </div>
          </article>
        ))}
      </section>

      <section className="space-y-2">
        <h3 className="font-semibold text-[#2a1518]">Open reports ({reports.length})</h3>
        {reports.length === 0 && loaded ? <p className="text-sm text-slate-500">No open reports.</p> : null}
        {reports.map((r: any) => (
          <p key={r.id} className="rounded-lg border border-rose-100 bg-white p-3 text-sm text-slate-700">{r.reason || "Reported"} · story {r.storyId}</p>
        ))}
      </section>
    </div>
  );
}

function StoriesTab({ act, busy }: { act: (fn: () => Promise<any>, ok: string) => Promise<void>; busy: boolean }) {
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [stories, setStories] = useState<any[]>([]);
  const [editing, setEditing] = useState<any>(null);

  async function load() {
    try {
      const r: any = await adminHopeStoriesFn({ data: { status, q } });
      setStories(Array.isArray(r?.stories) ? r.stories : []);
    } catch { setStories([]); }
  }
  useEffect(() => { void load(); }, [status]);

  async function save() {
    await act(() => adminHopeStoryUpdateFn({ data: editing }), "Story saved.");
    setEditing(null);
    await load();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <input className={inputClass + " min-w-[14rem] flex-1"} placeholder="Search title or text" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") void load(); }} />
        <select className={inputClass} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <button type="button" className={btnLine} onClick={() => void load()}>Search</button>
      </div>

      {editing ? (
        <section className="space-y-3 rounded-xl border border-rose-200 bg-white p-4">
          <h3 className="font-semibold text-[#2a1518]">Edit story</h3>
          <input className={inputClass + " w-full"} aria-label="Title" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
          <textarea className={inputClass + " w-full min-h-[160px]"} aria-label="Story" value={editing.body} onChange={(e) => setEditing({ ...editing, body: e.target.value })} />
          <div className="grid gap-3 sm:grid-cols-3">
            <select className={inputClass} aria-label="Category" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <input className={inputClass} aria-label="Location" placeholder="Location" value={editing.locationName || ""} onChange={(e) => setEditing({ ...editing, locationName: e.target.value })} />
            <select className={inputClass} aria-label="Status" value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value })}>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="flex flex-wrap gap-4 text-sm">
            <label className="flex items-center gap-2"><input type="checkbox" checked={!!editing.seekingHelp} onChange={(e) => setEditing({ ...editing, seekingHelp: e.target.checked })} /> Seeking help</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={!!editing.featured} onChange={(e) => setEditing({ ...editing, featured: e.target.checked })} /> Featured</label>
          </div>
          <div className="flex gap-2">
            <button type="button" disabled={busy} className={btnClass} onClick={save}>Save changes</button>
            <button type="button" className={btnLine} onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </section>
      ) : null}

      <div className="space-y-2">
        {stories.map((s) => (
          <article key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-100 bg-white p-4">
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-[#2a1518]">{s.title}</p>
              <p className="text-xs text-slate-500">{s.authorName} · {s.category} · ❤️ {s.likes} · 💬 {s.comments} · ↗ {s.shares} · {s.views} views</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Pill tone={s.status === "published" ? "green" : s.status === "pending" ? "amber" : "slate"}>{s.status}</Pill>
              {s.featured ? <Pill tone="green">Featured</Pill> : null}
              <button type="button" className={btnLine} onClick={() => setEditing({ storyId: s.id, title: s.title, body: s.body, category: s.category, locationName: s.locationName, seekingHelp: s.seekingHelp, featured: s.featured, status: s.status })}>Edit</button>
              <button type="button" disabled={busy} className={btnLine} onClick={() => {
                if (window.confirm("Delete this story permanently? This removes its likes, comments and shares.")) {
                  void act(() => adminHopeStoryDeleteFn({ data: { storyId: s.id } }), "Story deleted.").then(load);
                }
              }}>Delete</button>
            </div>
          </article>
        ))}
        {stories.length === 0 ? <p className="text-sm text-slate-500">No stories match.</p> : null}
      </div>
    </div>
  );
}

function CreatorsTab({ act, busy }: { act: (fn: () => Promise<any>, ok: string) => Promise<void>; busy: boolean }) {
  const [creators, setCreators] = useState<any[]>([]);

  async function load() {
    try { const r: any = await adminHopeCreatorsFn(); setCreators(Array.isArray(r?.creators) ? r.creators : []); } catch { setCreators([]); }
  }
  useEffect(() => { void load(); }, []);

  return (
    <div className="space-y-2">
      {creators.map((c) => (
        <article key={c.userId} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-100 bg-white p-4">
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-[#2a1518]">{c.name} {c.verified ? <Pill tone="green">Verified</Pill> : null}</p>
            <p className="text-xs text-slate-500">{c.stories} stories · {c.published} live · earned {kes(c.earnedCents)} · verification: {c.verification}</p>
            {c.banned ? <p className="text-xs text-red-800">Banned{c.banReason ? `: ${c.banReason}` : ""}</p> : null}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={busy} className={btnLine} onClick={() => act(() => adminHopeBanUserFn({ data: { userId: c.userId, banned: c.banned, allowEarnings: !c.earningsAllowed } }), c.earningsAllowed ? "Earnings turned off for this creator." : "Earnings turned on for this creator.").then(load)}>
              {c.earningsAllowed ? "Earnings: on" : "Earnings: off"}
            </button>
            {c.banned ? (
              <button type="button" disabled={busy} className={btnClass} onClick={() => act(() => adminHopeBanUserFn({ data: { userId: c.userId, banned: false } }), "Creator unbanned.").then(load)}>Unban</button>
            ) : (
              <button type="button" disabled={busy} className={btnLine} onClick={() => {
                const reason = window.prompt("Reason for banning this creator (their published stories will be removed):");
                if (reason) void act(() => adminHopeBanUserFn({ data: { userId: c.userId, banned: true, reason } }), "Creator banned. Published stories removed.").then(load);
              }}>Ban creator</button>
            )}
          </div>
        </article>
      ))}
      {creators.length === 0 ? <p className="text-sm text-slate-500">No creators yet.</p> : null}
    </div>
  );
}

function RewardsTab({ act, busy }: { act: (fn: () => Promise<any>, ok: string) => Promise<void>; busy: boolean }) {
  const [rules, setRules] = useState<any[]>([]);
  const [enabled, setEnabled] = useState(false);

  async function load() {
    try { const r: any = await adminHopeRewardRulesFn(); setRules(r?.rules || []); } catch { setRules([]); }
  }
  useEffect(() => {
    void load();
    hopeSettingsFn().then((r: any) => setEnabled(r?.earningsEnabled === true)).catch(() => setEnabled(false));
  }, []);

  const label: Record<string, string> = { hope_like: "Per like", hope_comment: "Per comment", hope_share: "Per share" };

  return (
    <div className="space-y-6">
      <section className="space-y-3 rounded-xl border border-rose-100 bg-white p-4">
        <h3 className="font-semibold text-[#2a1518]">Engagement earnings</h3>
        <p className="text-sm text-slate-600">
          Creators earn when other readers engage with their stories. One reward per reader per story and action. No reward for a creator's own engagement.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} /> Engagement earnings on for Hope</label>
          <button type="button" disabled={busy} className={btnLine} onClick={() => act(() => adminSetHopeSettingsFn({ data: { earningsEnabled: enabled } as any }), enabled ? "Hope earnings on." : "Hope earnings off.")}>Save</button>
        </div>
      </section>

      <section className="space-y-3">
        {rules.map((r) => (
          <RuleRow key={r.id} rule={r} label={label[r.id] || r.id} busy={busy} onSave={(amountCents, on) =>
            act(() => adminHopeRewardRuleSaveFn({ data: { id: r.id, amountCents, enabled: on } }), `${label[r.id] || r.id} saved.`).then(load)} />
        ))}
      </section>
    </div>
  );
}

function RuleRow({ rule, label, busy, onSave }: { rule: any; label: string; busy: boolean; onSave: (amountCents: number, enabled: boolean) => void }) {
  const [amount, setAmount] = useState(rule.amountCents);
  const [on, setOn] = useState(rule.enabled);
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-rose-100 bg-white p-4">
      <p className="min-w-[8rem] font-semibold text-[#2a1518]">{label}</p>
      <label className="text-sm">Amount (minor units)
        <input type="number" min={0} className={inputClass + " ml-2 w-32"} value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
      </label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={on} onChange={(e) => setOn(e.target.checked)} /> On</label>
      <button type="button" disabled={busy} className={btnClass} onClick={() => onSave(amount, on)}>Save</button>
      <span className="text-xs text-slate-500">= {kes(amount)} per action</span>
    </div>
  );
}
