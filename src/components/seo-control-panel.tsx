import { useEffect, useState } from "react";
import { btnClass, inputClass } from "@/components/ui";
import { seoPlanFn, seoPlanSaveFn, seoRuleSaveFn } from "@/lib/news/seo-manager";

const KEY_PAGES = ["/", "/jobs", "/events", "/recipes", "/services", "/hope", "/explore-services", "/about"];
const blank = { path: "", title: "", description: "", noindex: false };

/** Reads the server HTML, so it shows what a crawler gets. */
async function inspect(path: string) {
  const res = await fetch(path, { credentials: "omit" });
  const doc = new DOMParser().parseFromString(await res.text(), "text/html");
  const has = (s: string) => (doc.querySelector(s) ? "yes" : "NO");
  const blocked = /noindex/.test(`${res.headers.get("x-robots-tag")} ${doc.querySelector('meta[name="robots"]')?.getAttribute("content")}`);
  return `${path}: ${res.status}, ${blocked ? "noindex" : "indexable"}, title ${has("title")}, description ${has('meta[name="description"]')}, canonical ${has('link[rel="canonical"]')}, structured data ${has('script[type="application/ld+json"]')}, heading ${has("h1")}`;
}

export function SeoControlPanel() {
  const [data, setData] = useState<any>(null);
  const [rule, setRule] = useState(blank);
  const [item, setItem] = useState({ topic: "", title: "", due: "" });
  const [path, setPath] = useState("");
  const [report, setReport] = useState<string[]>([]);
  const [msg, setMsg] = useState("");
  const load = () => seoPlanFn().then(setData);
  const run = (p: Promise<unknown>) => p.then(load).then(() => setMsg("Saved.")).catch((e) => setMsg(e?.message || "Failed"));
  useEffect(() => { void load().catch((e) => setMsg(e?.message || "Failed")); }, []);
  const check = async (paths: string[]) => {
    setReport(["Checking…"]);
    const out: string[] = [];
    for (const p of paths) out.push(await inspect(p).catch(() => `${p}: could not load`));
    setReport(out);
  };
  const input = (value: string, placeholder: string, set: (v: string) => void, type = "text") => (
    <input type={type} className={inputClass} aria-label={placeholder} placeholder={placeholder} value={value} onChange={(e) => set(e.target.value)} />
  );

  return (
    <section className="space-y-2 border-t pt-4 text-xs">
      {msg && <p className="text-claret">{msg}</p>}
      <h2 className="text-sm font-semibold">Page check</h2>
      {input(path, "Path, e.g. /jobs", setPath)}
      <button className={btnClass} onClick={() => path.startsWith("/") && !path.startsWith("//") && void check([path])}>Check page</button>{" "}
      <button className={btnClass} onClick={() => void check(KEY_PAGES)}>Check key pages</button>
      {report.map((r) => <p key={r} className="break-all">{r}</p>)}

      <h2 className="text-sm font-semibold">Page rules</h2>
      <p>Use "*" to set the site name and default description.</p>
      {input(rule.path, "Path", (v) => setRule({ ...rule, path: v }))}
      {input(rule.title, "Title", (v) => setRule({ ...rule, title: v }))}
      {input(rule.description, "Description", (v) => setRule({ ...rule, description: v }))}
      <label className="block"><input type="checkbox" checked={rule.noindex} onChange={(e) => setRule({ ...rule, noindex: e.target.checked })} /> Hide from search engines</label>
      <button className={btnClass} onClick={() => void run(seoRuleSaveFn({ data: rule }))}>Save rule</button>
      {data?.rules.map((r: any) => (
        <p key={r.path}>
          <button className="underline" onClick={() => setRule(r)}>{r.path}{r.noindex ? " (noindex)" : ""}</button>{" "}
          <button className="text-claret" onClick={() => void run(seoRuleSaveFn({ data: { ...r, remove: true } }))}>Remove</button>
        </p>
      ))}

      <h2 className="text-sm font-semibold">Editorial calendar by topic</h2>
      {input(item.topic, "Topic cluster", (v) => setItem({ ...item, topic: v }))}
      {input(item.title, "Story idea", (v) => setItem({ ...item, title: v }))}
      {input(item.due, "Due date", (v) => setItem({ ...item, due: v }), "date")}
      <button className={btnClass} onClick={() => void run(seoPlanSaveFn({ data: item }))}>Add</button>
      {data?.plan.map((p: any) => (
        <label key={p.id} className="block">
          <input type="checkbox" checked={p.done} onChange={() => void run(seoPlanSaveFn({ data: { id: p.id } }))} /> {p.topic}: {p.title} {p.due}
        </label>
      ))}

      <h2 className="text-sm font-semibold">Article visits by device and country (30 days)</h2>
      {data?.audience.map((rows: any[], i: number) => (
        <p key={i}>{rows.map((r) => `${r.name}: ${r.visits}`).join(", ") || "No data yet"}</p>
      ))}

      {[["Topics", data?.topics], ["Authors", data?.authors]].map(([label, rows]: any) => (
        <div key={label}>
          <h2 className="text-sm font-semibold">{label}: external visits / stayed 30s (30 days)</h2>
          {rows?.map((r: any) => <p key={r.name}>{r.name}: {r.visits} / {r.engaged}</p>)}
        </div>
      ))}
    </section>
  );
}
