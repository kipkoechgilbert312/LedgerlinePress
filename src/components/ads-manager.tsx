import { useEffect, useMemo, useState } from "react";
import { btnClass, btnLine, inputClass } from "@/components/ui";
import {
  adminAdsOverviewFn, adminSaveAdsGlobalFn, adminSaveAdSlotFn, adminSaveAdPartnerFn,
  adminListCreativesFn, adminSaveCreativeFn, adminDeleteCreativeFn,
  adminSearchCreatorsFn, adminSetCreatorAdsFn,
} from "@/lib/news/ads-manager-function";

type Tab = "places" | "partners" | "creatives" | "creators";
const TABS: [Tab, string][] = [["places", "Places & switch"], ["partners", "Partners (33+)"], ["creatives", "Ad code"], ["creators", "Creators"]];

/** Admin ads manager. Every place, partner and piece of code is data: nothing is hard-coded. Administrators only, enforced on the server. */
export function AdsManager() {
  const [tab, setTab] = useState<Tab>("places");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [overview, setOverview] = useState<any>(null);

  async function load() {
    try { setOverview(await adminAdsOverviewFn()); } catch (e: any) { setErr(e?.message || "Could not load the ads manager."); }
  }
  useEffect(() => { void load(); }, []);

  async function act(fn: () => Promise<any>, ok: string) {
    setBusy(true); setErr(""); setMsg("");
    try { await fn(); setMsg(ok); await load(); } catch (e: any) { setErr(e?.message || "Something went wrong."); } finally { setBusy(false); }
  }

  if (!overview) return <p className="text-sm text-slate-500">{err || "Loading the ads manager…"}</p>;

  return (
    <div className="space-y-6">
      <div role="tablist" className="flex flex-wrap gap-2">
        {TABS.map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
            className={"rounded-full px-4 py-1.5 text-sm font-semibold " + (tab === k ? "bg-slate-900 text-white" : "border border-slate-300 bg-white text-slate-900")}>{l}</button>
        ))}
      </div>
      {msg ? <p role="status" className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-900">{msg}</p> : null}
      {err ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{err}</p> : null}
      {tab === "places" ? <PlacesTab o={overview} act={act} busy={busy} /> : null}
      {tab === "partners" ? <PartnersTab o={overview} act={act} busy={busy} /> : null}
      {tab === "creatives" ? <CreativesTab o={overview} act={act} busy={busy} /> : null}
      {tab === "creators" ? <CreatorsTab act={act} busy={busy} /> : null}
    </div>
  );
}

function PlacesTab({ o, act, busy }: { o: any; act: (fn: () => Promise<any>, ok: string) => Promise<void>; busy: boolean }) {
  const [q, setQ] = useState("");
  const [section, setSection] = useState("");
  const [edits, setEdits] = useState<Record<string, { enabled: boolean; heightPx: number }>>({});
  const sections = useMemo(() => Array.from(new Set(o.slots.map((s: any) => s.section))) as string[], [o]);
  const rows = o.slots.filter((s: any) =>
    (!section || s.section === section) && (!q || s.id.includes(q.toLowerCase()) || s.label.toLowerCase().includes(q.toLowerCase())));
  const cur = (s: any) => edits[s.id] ?? { enabled: s.enabled, heightPx: s.heightPx };

  return (
    <div className="space-y-6">
      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
        <h3 className="font-semibold">Site-wide</h3>
        <div className="flex flex-wrap gap-6 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" checked={o.adsEnabled} disabled={busy}
            onChange={(e) => void act(() => adminSaveAdsGlobalFn({ data: { adsEnabled: e.target.checked, approvalAdsDefault: o.approvalAdsDefault } }), e.target.checked ? "Ads are on across the site." : "Ads are off across the site.")} /> Ads on across the site</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={o.approvalAdsDefault} disabled={busy}
            onChange={(e) => void act(() => adminSaveAdsGlobalFn({ data: { adsEnabled: o.adsEnabled, approvalAdsDefault: e.target.checked } }), "Saved.")} /> Show ads on newly approved content by default</label>
        </div>
        <p className="text-xs text-slate-500">Turning ads off here hides every place immediately. Per-place, per-creator and per-content switches still apply when this is on.</p>
      </section>

      <div className="flex flex-wrap gap-2">
        <input className={inputClass + " min-w-[14rem] flex-1"} placeholder="Search places" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className={inputClass} value={section} onChange={(e) => setSection(e.target.value)}>
          <option value="">All sections ({o.slots.length} places)</option>
          {sections.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b text-xs uppercase tracking-wide text-slate-500">
            <tr><th className="p-3">Place</th><th className="p-3">On</th><th className="p-3">Height px</th><th className="p-3">Live code</th><th className="p-3"></th></tr>
          </thead>
          <tbody>
            {rows.map((s: any) => (
              <tr key={s.id} className="border-b last:border-0">
                <td className="p-3"><p className="font-semibold">{s.label}</p><p className="text-xs text-slate-500">{s.id}</p></td>
                <td className="p-3"><input type="checkbox" checked={cur(s).enabled} onChange={(e) => setEdits({ ...edits, [s.id]: { ...cur(s), enabled: e.target.checked } })} /></td>
                <td className="p-3"><input type="number" min={40} max={1200} className={inputClass + " w-24"} value={cur(s).heightPx} onChange={(e) => setEdits({ ...edits, [s.id]: { ...cur(s), heightPx: Number(e.target.value) } })} /></td>
                <td className="p-3 text-xs text-slate-600">{s.liveCreatives} live of {s.creatives}</td>
                <td className="p-3">
                  <button type="button" disabled={busy || !edits[s.id]} className={btnLine}
                    onClick={() => void act(() => adminSaveAdSlotFn({ data: { id: s.id, enabled: cur(s).enabled, heightPx: cur(s).heightPx } }), "Place saved.").then(() => setEdits((e) => { const n = { ...e }; delete n[s.id]; return n; }))}>Save</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 ? <p className="p-4 text-sm text-slate-500">No places match.</p> : null}
      </div>
    </div>
  );
}

function PartnersTab({ o, act, busy }: { o: any; act: (fn: () => Promise<any>, ok: string) => Promise<void>; busy: boolean }) {
  const [notes, setNotes] = useState<Record<string, string>>({});
  return (
    <div className="space-y-2">
      <p className="text-sm text-slate-600">Turn a partner on to let its code run in places. A partner that is off never shows, even if its code is set.</p>
      {o.partners.map((p: any) => (
        <article key={p.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <div className="min-w-[12rem] flex-1">
            <p className="font-semibold">{p.name}</p>
            <p className="text-xs text-slate-500">{p.creatives} code pieces · {p.provider}</p>
          </div>
          <input className={inputClass + " min-w-[14rem] flex-1"} aria-label="Notes" placeholder={p.notes || "Notes"} value={notes[p.id] ?? p.notes}
            onChange={(e) => setNotes({ ...notes, [p.id]: e.target.value })} />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={p.enabled} disabled={busy}
            onChange={(e) => void act(() => adminSaveAdPartnerFn({ data: { id: p.id, enabled: e.target.checked, notes: notes[p.id] ?? p.notes } }), e.target.checked ? `${p.name} is on.` : `${p.name} is off.`)} /> On</label>
          <button type="button" disabled={busy || notes[p.id] === undefined} className={btnLine}
            onClick={() => void act(() => adminSaveAdPartnerFn({ data: { id: p.id, enabled: p.enabled, notes: notes[p.id] } }), "Notes saved.")}>Save notes</button>
        </article>
      ))}
    </div>
  );
}

function CreativesTab({ o, act, busy }: { o: any; act: (fn: () => Promise<any>, ok: string) => Promise<void>; busy: boolean }) {
  const [slotId, setSlotId] = useState(o.slots[0]?.id || "");
  const [items, setItems] = useState<any[]>([]);
  const [editing, setEditing] = useState<any>(null);

  async function load(id = slotId) {
    if (!id) return;
    try { const r: any = await adminListCreativesFn({ data: { slotId: id } }); setItems(r?.creatives || []); } catch { setItems([]); }
  }
  useEffect(() => { void load(); setEditing(null); }, [slotId]);

  const blank = { id: "", slotId, partnerId: o.partners[0]?.id || "", html: "", enabled: false, weight: 1, startsAt: "", endsAt: "" };

  async function save() {
    await act(() => adminSaveCreativeFn({ data: { ...editing, slotId } }), "Ad code saved.");
    setEditing(null);
    await load();
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <select className={inputClass + " min-w-[16rem]"} value={slotId} onChange={(e) => setSlotId(e.target.value)}>
          {o.slots.map((s: any) => <option key={s.id} value={s.id}>{s.label} ({s.id})</option>)}
        </select>
        <button type="button" className={btnClass} onClick={() => setEditing({ ...blank })}>Add ad code</button>
      </div>

      {editing ? (
        <section className="space-y-3 rounded-xl border border-slate-300 bg-white p-4">
          <p className="text-xs text-slate-600">Paste the code your partner gives you. It runs in a sandbox: it cannot read the page or the signed-in session. Only paste code from partners you have a contract with.</p>
          <div className="grid gap-3 sm:grid-cols-3">
            <select className={inputClass} aria-label="Partner" value={editing.partnerId} onChange={(e) => setEditing({ ...editing, partnerId: e.target.value })}>
              {o.partners.map((p: any) => <option key={p.id} value={p.id}>{p.name}{p.enabled ? "" : " (off)"}</option>)}
            </select>
            <input type="number" min={1} max={100} className={inputClass} aria-label="Weight" title="Share of rotation" value={editing.weight} onChange={(e) => setEditing({ ...editing, weight: Number(e.target.value) })} />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={editing.enabled} onChange={(e) => setEditing({ ...editing, enabled: e.target.checked })} /> On</label>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs text-slate-600">Starts (optional)<input type="datetime-local" className={inputClass + " mt-1 w-full"} value={editing.startsAt ? editing.startsAt.slice(0, 16) : ""} onChange={(e) => setEditing({ ...editing, startsAt: e.target.value ? new Date(e.target.value).toISOString() : "" })} /></label>
            <label className="text-xs text-slate-600">Ends (optional)<input type="datetime-local" className={inputClass + " mt-1 w-full"} value={editing.endsAt ? editing.endsAt.slice(0, 16) : ""} onChange={(e) => setEditing({ ...editing, endsAt: e.target.value ? new Date(e.target.value).toISOString() : "" })} /></label>
          </div>
          <textarea className={inputClass + " min-h-[160px] w-full font-mono text-xs"} aria-label="Ad code" placeholder="Paste the partner code here" value={editing.html} onChange={(e) => setEditing({ ...editing, html: e.target.value })} />
          <div className="flex gap-2">
            <button type="button" disabled={busy || !editing.html.trim()} className={btnClass} onClick={save}>Save code</button>
            <button type="button" className={btnLine} onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </section>
      ) : null}

      <div className="space-y-2">
        {items.map((c) => (
          <article key={c.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{c.partnerName} · weight {c.weight}</p>
              <p className="truncate font-mono text-xs text-slate-500">{c.html.slice(0, 140)}</p>
            </div>
            <div className="flex gap-2">
              <span className={"rounded-full px-2 py-0.5 text-xs font-semibold " + (c.enabled ? "bg-green-100 text-green-800" : "bg-slate-100 text-slate-600")}>{c.enabled ? "On" : "Off"}</span>
              <button type="button" className={btnLine} onClick={() => setEditing({ ...c })}>Edit</button>
              <button type="button" disabled={busy} className={btnLine} onClick={() => { if (window.confirm("Delete this ad code?")) void act(() => adminDeleteCreativeFn({ data: { id: c.id } }), "Ad code deleted.").then(() => load()); }}>Delete</button>
            </div>
          </article>
        ))}
        {items.length === 0 ? <p className="text-sm text-slate-500">No ad code in this place yet.</p> : null}
      </div>
    </div>
  );
}

function CreatorsTab({ act, busy }: { act: (fn: () => Promise<any>, ok: string) => Promise<void>; busy: boolean }) {
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<any[]>([]);

  async function search() {
    try { const r: any = await adminSearchCreatorsFn({ data: { q } }); setRows(r?.creators || []); } catch { setRows([]); }
  }
  useEffect(() => { void search(); }, []);

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">Choose which creators' content may show ads. A creator who is switched off cannot turn ads on for their own content.</p>
      <div className="flex gap-2">
        <input className={inputClass + " flex-1"} placeholder="Search by name or handle" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") void search(); }} />
        <button type="button" className={btnLine} onClick={() => void search()}>Search</button>
      </div>
      {rows.map((c) => (
        <article key={c.userId} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <div>
            <p className="font-semibold">{c.name}</p>
            {c.handle ? <p className="text-xs text-slate-500">@{c.handle}</p> : null}
          </div>
          <button type="button" disabled={busy} className={c.adsAllowed ? btnLine : btnClass}
            onClick={() => void act(() => adminSetCreatorAdsFn({ data: { userId: c.userId, allowed: !c.adsAllowed } }), c.adsAllowed ? "Ads switched off for this creator." : "Ads allowed for this creator.").then(search)}>
            {c.adsAllowed ? "Allowed · switch off" : "Not allowed · allow"}
          </button>
        </article>
      ))}
      {rows.length === 0 ? <p className="text-sm text-slate-500">No creators match.</p> : null}
    </div>
  );
}
