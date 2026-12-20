import { useEffect, useState } from "react";
import { btnClass, btnLine, inputClass } from "@/components/ui";
import { listOpenCommunityCategoriesFn } from "@/lib/news/community-updates-function";
import { staffCommunitiesFn, staffLocationOptionsFn, staffSaveCommunityFn } from "@/lib/news/community-directory-function";

const BLANK = { id: "", name: "", description: "", kind: "interest", categoryId: "", locationId: "", status: "active" };

/** Staff create and edit communities. Each community has its own identity page. */
export function CommunityDirectoryAdmin() {
  const [items, setItems] = useState<any[]>([]);
  const [cats, setCats] = useState<any[]>([]);
  const [locs, setLocs] = useState<any[]>([]);
  const [form, setForm] = useState<any>(BLANK);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      setItems((await staffCommunitiesFn()) as any);
      setLocs((await staffLocationOptionsFn()) as any);
    } catch (e: any) {
      setErr(e?.message || "Could not load communities.");
    }
  }
  useEffect(() => {
    void load();
    listOpenCommunityCategoriesFn().then((r: any) => setCats(Array.isArray(r) ? r : [])).catch(() => setCats([]));
  }, []);

  async function save() {
    setBusy(true); setErr(""); setMsg("");
    try {
      await staffSaveCommunityFn({ data: form });
      setMsg(form.id ? "Community updated." : "Community created.");
      setForm(BLANK);
      await load();
    } catch (e: any) {
      setErr(e?.message || "Could not save the community.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      {msg ? <p role="status" className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-900">{msg}</p> : null}
      {err ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{err}</p> : null}

      <section className="space-y-3 rounded-xl border border-line p-4">
        <h3 className="font-semibold text-ink">{form.id ? "Edit community" : "New community"}</h3>
        <input className={inputClass + " w-full"} aria-label="Name" placeholder="Name (3 to 60 characters)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <textarea className={inputClass + " w-full"} aria-label="Description" placeholder="What this community is for (300 characters or fewer)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <div className="grid gap-3 sm:grid-cols-3">
          <select className={inputClass} aria-label="Kind" value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}>
            <option value="interest">Interest (topic)</option>
            <option value="location">Location (place)</option>
          </select>
          {form.kind === "interest" ? (
            <select className={inputClass} aria-label="Topic" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
              <option value="">Choose a topic</option>
              {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          ) : (
            <select className={inputClass} aria-label="Location" value={form.locationId} onChange={(e) => setForm({ ...form, locationId: e.target.value })}>
              <option value="">Choose a location</option>
              {locs.map((l) => <option key={l.id} value={l.id}>{l.name} ({l.kind})</option>)}
            </select>
          )}
          <select className={inputClass} aria-label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option value="active">Active</option>
            <option value="hidden">Hidden</option>
          </select>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={busy} className={btnClass} onClick={save}>{form.id ? "Save changes" : "Create community"}</button>
          {form.id ? <button type="button" className={btnLine} onClick={() => setForm(BLANK)}>Cancel</button> : null}
        </div>
      </section>

      <section className="space-y-2">
        <h3 className="font-semibold text-ink">All communities</h3>
        {items.length ? items.map((c) => (
          <div key={c.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line p-3">
            <div>
              <p className="font-semibold text-ink">{c.name} {c.status === "hidden" ? <span className="text-xs text-amber-700">(hidden)</span> : null}</p>
              <p className="text-xs text-mute">{c.kind === "location" ? `Place: ${c.locationName || "—"}` : `Topic: ${c.categoryName || "—"}`} · {c.followers} following · /communities/{c.slug}</p>
            </div>
            <button type="button" className={btnLine} onClick={() => setForm({
              id: c.id, name: c.name, description: c.description, kind: c.kind,
              categoryId: c.categoryId, locationId: c.locationId, status: c.status,
            })}>Edit</button>
          </div>
        )) : <p className="text-sm text-mute">No communities yet.</p>}
      </section>
    </div>
  );
}
