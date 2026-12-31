import { useEffect, useState } from "react";
import {
  loadSecuritySettingsFn,
  saveSecuritySettingsFn,
} from "@/lib/security/security-admin";

type Form = { authMax: number; uploadMax: number; commentMax: number; mpesaCallbackToken: string; paypalWebhookId: string; imageMaxWidth: number; imageQuality: number; homeCacheSec: number };

const LIMITS = [
  ["authMax", "Sign-in attempts per window"],
  ["uploadMax", "Uploads per window"],
  ["commentMax", "Comments per window"],
  ["homeCacheSec", "Homepage cache in seconds (0 turns it off)"],
  ["imageMaxWidth", "Uploaded image maximum width (400–4000 px)"],
  ["imageQuality", "Uploaded image WebP quality (40–100)"],
] as const;

export function SecurityLimitsPanel() {
  const [form, setForm] = useState<Form | null>(null);
  const [note, setNote] = useState("");

  useEffect(() => {
    loadSecuritySettingsFn().then(setForm).catch((e) => setNote(e.message));
  }, []);

  if (!form) return note ? <p className="mb-4 text-sm">{note}</p> : null;

  const save = () =>
    saveSecuritySettingsFn({ data: form })
      .then(() => setNote("Saved."))
      .catch((e) => setNote(e.message));

  return (
    <section className="mb-8 max-w-md space-y-3">
      <h2 className="text-lg font-semibold">Abuse limits and payment callbacks</h2>
      {LIMITS.map(([key, label]) => (
        <label key={key} className="block text-sm">
          {label}
          <input type="number" value={form[key]}
            onChange={(e) => setForm({ ...form, [key]: Number(e.target.value) })}
            className="mt-1 block w-full rounded border bg-transparent p-2" />
        </label>
      ))}
      <label className="block text-sm">
        M-Pesa callback secret (24+ characters; blank turns the check off)
        <input type="password" autoComplete="off" value={form.mpesaCallbackToken}
          onChange={(e) => setForm({ ...form, mpesaCallbackToken: e.target.value })}
          className="mt-1 block w-full rounded border bg-transparent p-2" />
      </label>
      <label className="block text-sm">
        PayPal webhook ID (PayPal deposits are not credited until this is set)
        <input value={form.paypalWebhookId}
          onChange={(e) => setForm({ ...form, paypalWebhookId: e.target.value })}
          className="mt-1 block w-full rounded border bg-transparent p-2" />
      </label>
      <button type="button" onClick={save} className="rounded border px-4 py-2 text-sm font-medium">
        Save
      </button>
      <p className="text-sm">{note}</p>
    </section>
  );
}
