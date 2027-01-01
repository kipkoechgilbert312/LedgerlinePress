import { useEffect, useState } from "react";
import { EMAIL_TEMPLATES } from "@/lib/auth/email-templates";
import { emailTextFn, saveEmailTextFn } from "@/lib/news/auth-screen";

export function EmailWording() {
  const [data, setData] = useState<Record<string, string> | null>(null);
  const [msg, setMsg] = useState("");
  useEffect(() => {
    emailTextFn().then((r) => setData(r || {})).catch((e) => setMsg(e.message));
  }, []);
  if (!data) return <p className="text-sm">{msg || "Loading…"}</p>;
  const box = "mt-1 w-full rounded border border-line bg-card px-2 py-1 text-sm";
  return (
    <div className="space-y-3 rounded border border-line p-4">
      <h3 className="font-serif text-xl text-ink">Emails</h3>
      <p className="text-xs text-mute">Leave a field blank to keep the original wording.</p>
      {EMAIL_TEMPLATES.map((t) => (
        <fieldset key={t.key} className="space-y-1">
          <legend className="text-sm font-semibold">{t.label} <span className="font-normal text-mute">{t.vars}</span></legend>
          <input aria-label={`${t.label} subject`} placeholder="Subject" className={box} value={data[`${t.key}.subject`] || ""} onChange={(e) => setData({ ...data, [`${t.key}.subject`]: e.target.value })} />
          <textarea aria-label={`${t.label} message`} placeholder="Message" rows={4} className={box} value={data[`${t.key}.text`] || ""} onChange={(e) => setData({ ...data, [`${t.key}.text`]: e.target.value })} />
        </fieldset>
      ))}
      <button type="button" className="rounded border border-line px-4 py-1 text-sm font-semibold" onClick={() => {
        saveEmailTextFn({ data: { data } }).then(() => setMsg("Saved.")).catch((e) => setMsg(e.message));
      }}>Save emails</button>
      {msg ? <p role="status" className="text-sm">{msg}</p> : null}
    </div>
  );
}
