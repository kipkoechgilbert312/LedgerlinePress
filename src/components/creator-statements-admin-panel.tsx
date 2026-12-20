import { useEffect, useState } from "react";
import { btnClass, inputClass } from "@/components/ui";
import { CreatorStatementView } from "@/components/creator-statement-view";
import {
  getCreatorStatementForStaffFn,
  getStatementsEnabledFn,
  setStatementsEnabledFn,
} from "@/lib/news/creator-statements-function";

/** Admin: turn creator statements on or off, and view any creator's statement for support. */
export function CreatorStatementsAdminPanel() {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [userId, setUserId] = useState("");
  const [period, setPeriod] = useState(new Date().toISOString().slice(0, 7));
  const [statement, setStatement] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void getStatementsEnabledFn().then((r: any) => setEnabled(r?.enabled !== false)).catch((e: any) => setErr(e?.message || "Could not load the setting."));
  }, []);

  async function toggle(next: boolean) {
    setBusy(true);
    setErr("");
    setMsg("");
    try {
      const r: any = await setStatementsEnabledFn({ data: { enabled: next } });
      setEnabled(r?.enabled !== false);
      setMsg(next ? "Creator statements are on." : "Creator statements are paused for creators. Staff can still view them.");
    } catch (e: any) {
      setErr(e?.message || "Could not change the setting.");
    } finally {
      setBusy(false);
    }
  }

  async function lookup() {
    setErr("");
    setStatement(null);
    try {
      setStatement(await getCreatorStatementForStaffFn({ data: { userId: userId.trim(), period } }));
    } catch (e: any) {
      setErr(e?.message || "Could not load that statement.");
    }
  }

  return (
    <section className="max-w-5xl space-y-6 rounded-2xl border border-line bg-white p-6">
      <div>
        <h2 className="font-serif text-2xl text-ink">Creator statements</h2>
        <p className="mt-1 text-sm text-mute">Turn statements on or off for creators. Statements are read-only and do not move money.</p>
      </div>
      {msg ? <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-900">{msg}</p> : null}
      {err ? <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{err}</p> : null}

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line p-4">
        <div>
          <p className="font-semibold text-ink">Creator access</p>
          <p className="text-xs text-mute">{enabled === null ? "Loading…" : enabled ? "Creators can see their statements" : "Paused for creators"}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" disabled={busy || enabled === true} onClick={() => void toggle(true)} className={btnClass + " bg-emerald-700 text-white disabled:opacity-50"}>Enable</button>
          <button type="button" disabled={busy || enabled === false} onClick={() => void toggle(false)} className={btnClass + " disabled:opacity-50"}>Disable</button>
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-sm font-semibold text-ink">View a creator's statement</p>
        <div className="flex flex-wrap gap-2">
          <input className={inputClass + " max-w-xs"} placeholder="Creator user ID" value={userId} onChange={(e) => setUserId(e.target.value)} />
          <input className={inputClass + " w-36"} placeholder="YYYY-MM" value={period} onChange={(e) => setPeriod(e.target.value)} />
          <button type="button" className={btnClass} disabled={!userId.trim()} onClick={() => void lookup()}>Open statement</button>
        </div>
        {statement ? <CreatorStatementView s={statement} /> : null}
      </div>
    </section>
  );
}
