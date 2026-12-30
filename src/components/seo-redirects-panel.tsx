import { useEffect, useState } from "react";
import { btnClass, inputClass } from "@/components/ui";
import { seoHealthFn, seoRedirectSaveFn } from "@/lib/news/seo-redirects";

export function SeoRedirectsPanel() {
  const [data, setData] = useState<any>(null);
  const [form, setForm] = useState({ from: "", to: "" });
  const [msg, setMsg] = useState("");
  const fail = (e: any) => setMsg(e?.message || "Request failed");
  const load = () => seoHealthFn().then(setData);
  useEffect(() => { void load().catch(fail); }, []);
  const save = (from: string, to: string, remove = false) =>
    void seoRedirectSaveFn({ data: { from, to, remove } })
      .then(() => { setMsg(remove ? "Removed." : "Saved."); setForm({ from: "", to: "" }); return load(); })
      .catch(fail);

  return (
    <section className="space-y-2 border-t pt-4 text-xs">
      <h2 className="text-sm font-semibold">Redirects</h2>
      {msg && <p role="status">{msg}</p>}
      <input className={inputClass} aria-label="Old address" placeholder="Old address, e.g. /old-page" value={form.from} onChange={(e) => setForm({ ...form, from: e.target.value })} />
      <input className={inputClass} aria-label="New address" placeholder="New address, e.g. /new-page" value={form.to} onChange={(e) => setForm({ ...form, to: e.target.value })} />
      <button className={btnClass} onClick={() => save(form.from, form.to)}>Add redirect</button>
      {data?.redirects.map((r: any) => (
        <p key={r.from_path} className="break-all">{r.from_path} → {r.to_path}{" "}
          <button className="text-claret" onClick={() => save(r.from_path, r.to_path, true)}>Remove</button></p>
      ))}
      <h2 className="text-sm font-semibold">Duplicate article titles</h2>
      {data && !data.duplicates.length && <p>None found.</p>}
      {data?.duplicates.map((d: any) => <p key={d.title}>{d.title} ({d.n})</p>)}
      <h2 className="text-sm font-semibold">Redirect history</h2>
      {data?.log.map((l: any) => <p key={l.id} className="break-all">{new Date(l.at).toLocaleString()}: {l.action}, {l.detail}</p>)}
    </section>
  );
}
