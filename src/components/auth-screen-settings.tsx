import { EmailWording } from "@/components/email-wording";
import { AUTH_TEXT } from "@/lib/auth/auth-text-catalog";
import { useEffect, useState } from "react";
import { AUTH_SCREEN_FIELDS, authScreenFn, authTextFn, saveAuthScreenFn, saveAuthTextFn, type AuthScreen } from "@/lib/news/auth-screen";

function FormWording() {
  const [saved, setSaved] = useState<Record<string, string> | null>(null);
  const [changes, setChanges] = useState<Record<string, string>>({});
  const [find, setFind] = useState("");
  const [msg, setMsg] = useState("");
  useEffect(() => {
    authTextFn().then((r) => setSaved(r || {})).catch(() => setMsg("Could not load the form wording."));
  }, []);
  if (!saved) return <p className="text-sm">{msg || "Loading…"}</p>;
  const rows = AUTH_TEXT.filter((k) => `${k} ${saved[k] || ""}`.toLowerCase().includes(find.toLowerCase()));
  return (
    <div className="space-y-2 rounded border border-line p-4">
      <h3 className="font-serif text-xl text-ink">Form labels, buttons, terms and notes</h3>
      <input aria-label="Search wording" placeholder="Search wording" className="w-full rounded border border-line bg-card px-2 py-1 text-sm" value={find} onChange={(e) => setFind(e.target.value)} />
      <div className="max-h-96 space-y-2 overflow-y-auto">
        {rows.map((k) => (
          <label key={k} className="block text-xs text-mute">{k}
            <textarea rows={1} maxLength={600} className="mt-1 w-full rounded border border-line bg-card px-2 py-1 text-sm text-ink" value={changes[k] ?? saved[k] ?? ""} placeholder="Original wording" onChange={(e) => setChanges({ ...changes, [k]: e.target.value })} />
          </label>
        ))}
      </div>
      <button type="button" className="rounded border border-line px-4 py-1 text-sm font-semibold" onClick={() => {
        saveAuthTextFn({ data: { changes } }).then(() => { setSaved({ ...saved, ...changes }); setChanges({}); setMsg("Saved. Reload the page to see it."); }).catch((e) => setMsg(e.message));
      }}>Save wording</button>
      {msg ? <p role="status" className="text-sm">{msg}</p> : null}
    </div>
  );
}

export function AuthScreenSettings() {
  const [data, setData] = useState<AuthScreen | null>(null);
  const [msg, setMsg] = useState("");
  useEffect(() => {
    authScreenFn().then((r) => setData(r || {})).catch(() => setMsg("Could not load the popup settings."));
  }, []);
  if (!data) return <p className="text-sm">{msg || "Loading…"}</p>;
  return (
    <>
    <form className="space-y-2 rounded border border-line p-4" onSubmit={(e) => {
      e.preventDefault();
      saveAuthScreenFn({ data }).then(() => setMsg("Saved.")).catch((err) => setMsg(err.message));
    }}>
      <h3 className="font-serif text-xl text-ink">Sign in / Create account popup</h3>
      {AUTH_SCREEN_FIELDS.map(([k, label]) => (
        <label key={k} className="block text-sm">{label}
          <textarea rows={k === "trust" || k.endsWith("Text") ? 3 : 1} maxLength={400} className="mt-1 w-full rounded border border-line bg-card px-2 py-1" value={data[k] || ""} onChange={(e) => setData({ ...data, [k]: e.target.value })} />
        </label>
      ))}
      <button className="rounded border border-line px-4 py-1 text-sm font-semibold">Save popup text</button>
      {msg ? <p role="status" className="text-sm">{msg}</p> : null}
    </form>
    <FormWording />
    <EmailWording />
    </>
  );
}
