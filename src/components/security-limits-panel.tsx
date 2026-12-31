/**
 * Abuse limits and payment callback settings. Values are checked here against the same ranges the
 * server enforces, so a blank or out-of-range field is explained instead of being quietly clamped.
 */
import { useEffect, useMemo, useState } from "react";
import { loadSecuritySettingsFn, saveSecuritySettingsFn } from "@/lib/security/security-admin";

type Form = {
  authMax: number;
  uploadMax: number;
  commentMax: number;
  mpesaCallbackToken: string;
  paypalWebhookId: string;
  imageMaxWidth: number;
  imageQuality: number;
  homeCacheSec: number;
};

const LIMITS: { key: "authMax" | "uploadMax" | "commentMax" | "homeCacheSec" | "imageMaxWidth" | "imageQuality"; label: string; hint: string; min: number; max: number }[] = [
  { key: "authMax", label: "Sign-in attempts per window", hint: "Between 5 and 1,000.", min: 5, max: 1000 },
  { key: "uploadMax", label: "Uploads per window", hint: "Between 5 and 1,000.", min: 5, max: 1000 },
  { key: "commentMax", label: "Comments per window", hint: "Between 5 and 1,000.", min: 5, max: 1000 },
  { key: "homeCacheSec", label: "Homepage cache (seconds)", hint: "0 turns the cache off.", min: 0, max: 86400 },
  { key: "imageMaxWidth", label: "Uploaded image maximum width (px)", hint: "Between 400 and 4,000.", min: 400, max: 4000 },
  { key: "imageQuality", label: "Uploaded image WebP quality", hint: "Between 40 and 100.", min: 40, max: 100 },
];

const TOKEN_RE = /^[A-Za-z0-9_-]{24,100}$/;
const input = "mt-1 block w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus:border-claret focus:outline-none focus:ring-2 focus:ring-claret/15";

export function SecurityLimitsPanel() {
  const [form, setForm] = useState<Form | null>(null);
  const [baseline, setBaseline] = useState<Form | null>(null);
  const [loadErr, setLoadErr] = useState("");
  const [note, setNote] = useState<{ text: string; ok: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    loadSecuritySettingsFn()
      .then((d: any) => {
        setForm(d);
        setBaseline(d);
      })
      .catch((e: any) => setLoadErr(e?.message || "The security limits could not be loaded."));
  }, []);

  const problems = useMemo(() => {
    const out: Record<string, string> = {};
    if (!form) return out;
    for (const l of LIMITS) {
      const v = Number(form[l.key]);
      if (form[l.key] === "" || !Number.isFinite(v)) out[l.key] = "Enter a number.";
      else if (!Number.isInteger(v) || v < l.min || v > l.max) out[l.key] = `Enter a whole number from ${l.min.toLocaleString()} to ${l.max.toLocaleString()}.`;
    }
    const token = String(form.mpesaCallbackToken || "").trim();
    if (token && !TOKEN_RE.test(token)) out.mpesaCallbackToken = "Use 24 to 100 letters, numbers, - or _, or leave it blank to turn the check off.";
    return out;
  }, [form]);

  const changed = !!form && !!baseline && JSON.stringify(form) !== JSON.stringify(baseline);

  async function save() {
    if (!form || Object.keys(problems).length) {
      setNote({ text: "Fix the highlighted fields first.", ok: false });
      return;
    }
    setBusy(true);
    setNote(null);
    try {
      await saveSecuritySettingsFn({ data: form });
      setBaseline(form);
      setNote({ text: "Security limits saved. They apply to the next request.", ok: true });
    } catch (e: any) {
      setNote({ text: e?.message || "The security limits could not be saved.", ok: false });
    } finally {
      setBusy(false);
    }
  }

  if (loadErr) return <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-800 ring-1 ring-rose-200">{loadErr}</p>;
  if (!form) return <p className="text-sm text-mute">Loading security limits…</p>;

  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6" aria-labelledby="sec-limits">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="sec-limits" className="text-base font-bold text-ink">Abuse limits and payment callbacks</h2>
          <p className="mt-1 max-w-2xl text-sm text-mute">How many actions one visitor can take in a time window, plus the keys that protect incoming payments.</p>
        </div>
        <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${changed ? "bg-amber-100 text-amber-900" : "bg-emerald-100 text-emerald-800"}`}>
          {changed ? "Unsaved changes" : "Saved"}
        </span>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {LIMITS.map((l) => (
          <label key={l.key} className="block text-sm font-semibold text-ink">
            {l.label}
            <input
              type="number"
              inputMode="numeric"
              min={l.min}
              max={l.max}
              className={input + (problems[l.key] ? " border-rose-400" : "")}
              value={Number.isFinite(form[l.key]) ? form[l.key] : ""}
              onChange={(e) => setForm({ ...form, [l.key]: e.target.value === "" ? ("" as unknown as number) : Number(e.target.value) })}
              aria-invalid={!!problems[l.key]}
            />
            <span className={`mt-1 block text-xs font-normal ${problems[l.key] ? "text-rose-700" : "text-mute"}`}>{problems[l.key] || l.hint}</span>
          </label>
        ))}
      </div>

      <div className="mt-6 space-y-4 border-t border-line pt-5">
        <label className="block text-sm font-semibold text-ink">
          M-Pesa callback secret
          <input type="password" autoComplete="off" className={input + (problems.mpesaCallbackToken ? " border-rose-400" : "")} value={form.mpesaCallbackToken}
            onChange={(e) => setForm({ ...form, mpesaCallbackToken: e.target.value })} />
          <span className={`mt-1 block text-xs font-normal ${problems.mpesaCallbackToken ? "text-rose-700" : "text-mute"}`}>
            {problems.mpesaCallbackToken || "24 to 100 characters. Leave blank to turn the check off."}
          </span>
        </label>
        <label className="block text-sm font-semibold text-ink">
          PayPal webhook ID
          <input className={input} value={form.paypalWebhookId} onChange={(e) => setForm({ ...form, paypalWebhookId: e.target.value })} />
          <span className="mt-1 block text-xs font-normal text-mute">PayPal deposits are not credited until this is set.</span>
        </label>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button type="button" disabled={busy || !changed} onClick={() => void save()}
          className="rounded-lg bg-claret px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 disabled:opacity-50">
          {busy ? "Saving…" : "Save security limits"}
        </button>
        {note ? <p role={note.ok ? "status" : "alert"} className={`text-sm ${note.ok ? "text-emerald-800" : "text-rose-800"}`}>{note.text}</p> : null}
      </div>
    </section>
  );
}
