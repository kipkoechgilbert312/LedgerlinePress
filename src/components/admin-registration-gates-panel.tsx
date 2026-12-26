/**
 * Admin: open or close registration per account type (readers, authors, hope, …).
 * Closed types show a "registration closed" notice and the server refuses new accounts.
 */
import { useEffect, useState } from "react";
import { registrationGatesFn, adminSetRegistrationGateFn } from "@/lib/news/registration-gates-function";

type Gate = { key: string; label: string };

export function AdminRegistrationGatesPanel() {
  const [list, setList] = useState<Gate[]>([]);
  const [gates, setGates] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState<string>("");
  const [msg, setMsg] = useState("");

  async function load() {
    const r: any = await registrationGatesFn();
    setList(r.list || []);
    setGates(r.gates || {});
  }
  useEffect(() => {
    void load().catch((e) => setMsg(e instanceof Error ? e.message : "Could not load"));
  }, []);

  async function toggle(key: string, enabled: boolean) {
    setBusy(key);
    setMsg("");
    try {
      await adminSetRegistrationGateFn({ data: { key, enabled } });
      setGates((g) => ({ ...g, [key]: enabled }));
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Could not save");
    } finally {
      setBusy("");
    }
  }

  return (
    <div>
      <h3 className="font-serif text-lg text-ink">Registration switches</h3>
      <p className="mt-1 text-xs text-mute">
        Turn sign-ups on or off for each account type. Existing accounts can still sign in.
      </p>
      {msg ? <p className="mt-2 text-xs text-red-800">{msg}</p> : null}
      <ul className="mt-3 divide-y divide-line rounded-xl border border-line">
        {list.map((g: Gate) => {
          const on = gates[g.key] !== false;
          return (
            <li key={g.key} className="flex items-center justify-between gap-3 px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-ink">{g.label}</p>
                <p className="text-[11px] text-mute">{on ? "Registration open" : "Registration closed"}</p>
              </div>
              <button
                type="button"
                disabled={busy === g.key}
                onClick={() => void toggle(g.key, !on)}
                aria-pressed={on}
                className={
                  "relative h-7 w-12 shrink-0 rounded-full transition " +
                  (on ? "bg-emerald-600" : "bg-slate-300") +
                  (busy === g.key ? " opacity-60" : "")
                }
              >
                <span
                  className={
                    "absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition " +
                    (on ? "left-[22px]" : "left-0.5")
                  }
                />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
