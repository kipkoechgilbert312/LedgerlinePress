import { useEffect, useState } from "react";
import { btnClass, btnLine, inputClass } from "@/components/ui";
import { earningsControlsFn, saveEarningsConfigFn, saveReporterRuleFn, sweepCommunityHoldsFn } from "@/lib/news/community-earnings-function";

const SWITCHES: [string, string][] = [
  ["views", "Views"], ["likes", "Likes"], ["comments", "Comments"], ["shares", "Shares"], ["readership", "Readership (engagement units)"],
];
const POLICIES: [string, string][] = [
  ["forfeit", "Never pay held rewards"],
  ["release_on_overturn", "Pay held rewards when an appeal is overturned"],
  ["release_when_cleared", "Pay held rewards once the update is approved and standing is good"],
];

/** Admin controls for community earnings. Staff see the settings; only administrators can save. */
export function CommunityEarningsAdmin() {
  const [data, setData] = useState<any>(null);
  const [cfg, setCfg] = useState<any>(null);
  const [rule, setRule] = useState<{ amountCents: number; enabled: boolean }>({ amountCents: 0, enabled: false });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const d: any = await earningsControlsFn();
      setData(d);
      setCfg(d.config);
      setRule(d.reporterRule);
    } catch (e: any) {
      setErr(e?.message || "Could not load earnings settings.");
    }
  }
  useEffect(() => { void load(); }, []);

  async function run(fn: () => Promise<any>, ok: string) {
    setBusy(true); setErr(""); setMsg("");
    try { await fn(); setMsg(ok); await load(); } catch (e: any) { setErr(e?.message || "Could not save."); } finally { setBusy(false); }
  }

  if (!data || !cfg) return <p className="text-sm text-mute">{err || "Loading earnings settings…"}</p>;
  const can = data.canEdit;

  return (
    <div className="space-y-8">
      {msg ? <p role="status" className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-900">{msg}</p> : null}
      {err ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{err}</p> : null}
      {!can ? <p className="text-sm text-mute">You can see these settings. Only an administrator can change them.</p> : null}

      <section className="space-y-3">
        <h3 className="font-semibold text-ink">Earning types</h3>
        <p className="text-xs text-mute">Switch off a type to stop it earning on community updates. Switched-off interactions are not paid and not held.</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {SWITCHES.map(([k, label]) => (
            <label key={k} className="flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" disabled={!can} checked={cfg.switches[k]} onChange={(e) => setCfg({ ...cfg, switches: { ...cfg.switches, [k]: e.target.checked } })} />
              {label}
            </label>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="font-semibold text-ink">Standing</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm text-ink">Pause earnings at this many unapproved updates
            <input type="number" min={1} max={10} disabled={!can} className={inputClass + " mt-1 w-full"} value={cfg.strikeLimit}
              onChange={(e) => setCfg({ ...cfg, strikeLimit: Number(e.target.value) })} />
          </label>
          <label className="text-sm text-ink">Counted over this many days
            <input type="number" min={1} max={365} disabled={!can} className={inputClass + " mt-1 w-full"} value={cfg.strikeWindowDays}
              onChange={(e) => setCfg({ ...cfg, strikeWindowDays: Number(e.target.value) })} />
          </label>
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="font-semibold text-ink">Held rewards</h3>
        <p className="text-xs text-mute">Currently held: {data.holds.count} reward{data.holds.count === 1 ? "" : "s"} ({data.holds.amountCents} minor units).</p>
        <select className={inputClass + " w-full"} disabled={!can} value={cfg.heldPolicy} onChange={(e) => setCfg({ ...cfg, heldPolicy: e.target.value })}>
          {POLICIES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </section>

      <section className="space-y-3">
        <h3 className="font-semibold text-ink">Reporter reward</h3>
        <p className="text-xs text-mute">Paid once when a reporter's update is approved. It follows the same standing rules as every other reward.</p>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" disabled={!can} checked={rule.enabled} onChange={(e) => setRule({ ...rule, enabled: e.target.checked })} />
            On
          </label>
          <label className="text-sm text-ink">Amount (minor units)
            <input type="number" min={0} disabled={!can} className={inputClass + " ml-2 w-40"} value={rule.amountCents}
              onChange={(e) => setRule({ ...rule, amountCents: Number(e.target.value) })} />
          </label>
        </div>
      </section>

      {can ? (
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={busy} className={btnClass} onClick={() => run(() => saveEarningsConfigFn({ data: { config: cfg } }), "Earnings rules saved.")}>Save rules</button>
          <button type="button" disabled={busy} className={btnLine} onClick={() => run(() => saveReporterRuleFn({ data: rule }), "Reporter reward saved.")}>Save reporter reward</button>
          <button type="button" disabled={busy} className={btnLine} onClick={() => run(() => sweepCommunityHoldsFn(), "Held rewards checked.")}>Check held rewards now</button>
        </div>
      ) : null}
    </div>
  );
}
