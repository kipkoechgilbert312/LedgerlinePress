/**
 * Admin: every account pathway (reader, author, employer, …). Edit the words people read on
 * the register, login and chooser screens, and open or close registration for each one.
 * Closed pathways disappear from the chooser and the homepage.
 */
import { AuthScreenSettings } from "@/components/auth-screen-settings";
import { useEffect, useState } from "react";
import { accountPathwaysFn, adminSavePathwayFn } from "@/lib/news/account-pathways-function";
import { adminSetRegistrationGateFn } from "@/lib/news/registration-gates-function";
import { serviceKeyFor } from "@/lib/auth/service-identity";

type P = {
  key: string; title: string; kicker: string; heading: string; blurb: string; benefits: string;
  earnNote: string; loginSubtitle: string; dashboardLabel: string; readyMessage: string; icon: string;
  sortOrder: number; registrationOpen: boolean;
};

const field = "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-claret";
const label = "mb-1 block text-xs font-semibold text-mute";

export function AdminAccountPathwaysPanel() {
  const [list, setList] = useState<P[]>([]);
  const [editing, setEditing] = useState<P | null>(null);
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  async function load() {
    const rows: any = await accountPathwaysFn();
    setList(Array.isArray(rows) ? rows : []);
  }
  useEffect(() => {
    void load().catch((e) => setErr(e instanceof Error ? e.message : "Could not load"));
  }, []);

  async function toggle(p: P) {
    setBusy(p.key);
    setErr("");
    try {
      await adminSetRegistrationGateFn({ data: { key: serviceKeyFor(p.key), enabled: !p.registrationOpen } });
      setList((rows) => rows.map((r) => (r.key === p.key ? { ...r, registrationOpen: !p.registrationOpen } : r)));
      setMsg(`${p.title}: registration ${p.registrationOpen ? "closed" : "open"}.`);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not change registration");
    } finally {
      setBusy("");
    }
  }

  async function save() {
    if (!editing) return;
    if (!editing.title.trim() || !editing.heading.trim() || !editing.blurb.trim()) {
      return setErr("Add a title, a heading and a description.");
    }
    setBusy("save");
    setErr("");
    try {
      const { registrationOpen, key, ...fields } = editing;
      await adminSavePathwayFn({ data: { key, fields } });
      setMsg("Saved. The register and login screens update straight away.");
      setEditing(null);
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="space-y-5">
      <AuthScreenSettings />
      <div>
        <h3 className="font-serif text-xl text-ink">Account pathways and registration</h3>
        <p className="mt-1 text-xs text-mute">
          Edit what people read on each sign-up and sign-in screen, and open or close registration. Closed pathways are
          hidden from the account chooser and the homepage. Staff accounts are created by the admin and are not listed here.
        </p>
      </div>
      {msg ? <p className="text-sm text-emerald-800">{msg}</p> : null}
      {err ? <p className="text-sm text-rose-700">{err}</p> : null}

      <ul className="divide-y divide-line rounded-xl border border-line">
        {list.map((p) => (
          <li key={p.key} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div className="min-w-0">
              <p className="font-semibold text-ink">
                <span className="mr-2">{p.icon}</span>
                {p.title}
              </p>
              <p className="truncate text-xs text-mute">{p.heading}</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={busy === p.key}
                onClick={() => void toggle(p)}
                aria-pressed={p.registrationOpen}
                className={"relative h-7 w-12 rounded-full transition " + (p.registrationOpen ? "bg-emerald-600" : "bg-slate-300")}
              >
                <span className={"absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition " + (p.registrationOpen ? "left-[22px]" : "left-0.5")} />
              </button>
              <span className="w-32 text-xs text-mute">{p.registrationOpen ? "Registration open" : "Registration closed"}</span>
              <button type="button" onClick={() => setEditing({ ...p })} className="h-9 rounded-full border border-line px-4 text-xs font-semibold text-ink">
                Edit text
              </button>
            </div>
          </li>
        ))}
      </ul>

      {editing ? (
        <div className="space-y-4 rounded-xl border border-claret/30 bg-paper p-5">
          <p className="font-semibold text-ink">Edit: {editing.title}</p>
          <div className="grid gap-4 sm:grid-cols-3">
            <div><span className={label}>Name shown on the card</span><input className={field} value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} /></div>
            <div><span className={label}>Small label above the heading</span><input className={field} value={editing.kicker} onChange={(e) => setEditing({ ...editing, kicker: e.target.value })} /></div>
            <div><span className={label}>Icon (one emoji)</span><input className={field} value={editing.icon} onChange={(e) => setEditing({ ...editing, icon: e.target.value })} /></div>
          </div>
          <div><span className={label}>Heading (the promise, in one line)</span><input className={field} value={editing.heading} onChange={(e) => setEditing({ ...editing, heading: e.target.value })} /></div>
          <div><span className={label}>Description (two or three sentences)</span><textarea rows={3} className={field} value={editing.blurb} onChange={(e) => setEditing({ ...editing, blurb: e.target.value })} /></div>
          <div><span className={label}>Benefits (one per line)</span><textarea rows={5} className={field} value={editing.benefits} onChange={(e) => setEditing({ ...editing, benefits: e.target.value })} /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><span className={label}>Earnings or fees note</span><textarea rows={2} className={field} value={editing.earnNote} onChange={(e) => setEditing({ ...editing, earnNote: e.target.value })} /></div>
            <div><span className={label}>Sign-in subtitle</span><textarea rows={2} className={field} value={editing.loginSubtitle} onChange={(e) => setEditing({ ...editing, loginSubtitle: e.target.value })} /></div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><span className={label}>Dashboard name (after sign-in)</span><input className={field} value={editing.dashboardLabel} onChange={(e) => setEditing({ ...editing, dashboardLabel: e.target.value })} /></div>
            <div><span className={label}>Message after the account is created</span><textarea rows={2} className={field} value={editing.readyMessage} onChange={(e) => setEditing({ ...editing, readyMessage: e.target.value })} /></div>
          </div>
          <div className="flex gap-3">
            <button type="button" disabled={busy === "save"} onClick={() => void save()} className="h-11 rounded-full bg-claret px-6 text-sm font-semibold text-white disabled:opacity-60">
              {busy === "save" ? "Saving…" : "Save text"}
            </button>
            <button type="button" onClick={() => setEditing(null)} className="h-11 rounded-full border border-line px-5 text-sm font-semibold text-ink">Cancel</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
