import { useEffect, useState } from "react";
import { btnClass, inputClass, areaClass } from "@/components/ui";
import { seoManagerListFn, seoManagerSaveFn, seoBrokenLinksFn, seoExternalLinksFn } from "@/lib/news/seo-manager";
import { seoChecks, plainText } from "@/lib/news/seo-checks";

export function SeoManagerPanel() {
  const [search, setSearch] = useState("");
  const [data, setData] = useState<any>(null);
  const [edit, setEdit] = useState<any>(null);
  const [scan, setScan] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [ext, setExt] = useState<any>(null);
  const [checking, setChecking] = useState(false);
  async function checkExternal() {
    setChecking(true);
    try {
      const more = ext && ext.next < ext.total;
      const r = await seoExternalLinksFn({ data: more ? ext.next : 0 });
      setExt({ ...r, problems: [...(more ? ext.problems : []), ...r.problems] });
    } catch (e) { fail(e); }
    setChecking(false);
  }
  const fail = (e: any) => setMsg(e?.message || "Request failed");
  const load = () => seoManagerListFn({ data: search }).then(setData).catch(fail);
  useEffect(() => { void load(); }, []);

  async function save() {
    try {
      await seoManagerSaveFn({ data: edit });
      setEdit(null); setMsg("Saved."); await load();
    } catch (e) { fail(e); }
  }
  const field = (key: string, label: string, Tag: any = "input") => (
    <label className="block text-xs">{label}{key !== "slug" && ` (${edit[key].length} characters)`}
      <Tag className={Tag === "input" ? inputClass : areaClass} value={edit[key]}
        onChange={(e: any) => setEdit({ ...edit, [key]: e.target.value })} />
    </label>
  );

  return (
    <section className="space-y-3 border-t pt-4">
      <h2 className="text-sm font-semibold">Article SEO, redirects and referrals</h2>
      {msg && <p className="text-xs text-claret">{msg}</p>}
      <div className="flex gap-2">
        <input className={inputClass} placeholder="Search title or slug" value={search} onChange={(e) => setSearch(e.target.value)} />
        <button className={btnClass} onClick={() => void load()}>Search</button>
      </div>
      {edit ? (
        <div className="space-y-2">
          {field("seoTitle", "SEO title")}
          {field("seoDescription", "Meta description", "textarea")}
          {field("slug", "URL slug (the old address will redirect)")}
          {seoChecks({ ...edit, description: edit.seoDescription }).map((c) => <p key={c} className="text-xs">• {c}</p>)}
          <button className="text-xs underline" onClick={() => setEdit({ ...edit, seoDescription: plainText(edit.body).slice(0, 155) })}>Suggest description from the story</button>{" "}
          <button className="text-xs underline" onClick={() => void navigator.clipboard?.writeText(`${edit.seoTitle || edit.title}\n\n${edit.seoDescription}\n${window.location.origin}/story/${edit.slug}`)}>Copy social caption</button>{" "}
          <button className={btnClass} onClick={() => void save()}>Save</button>{" "}
          <button className="text-xs underline" onClick={() => setEdit(null)}>Cancel</button>
        </div>
      ) : (
        data?.articles.map((a: any) => (
          <button key={a.id} className="block text-left text-sm underline" onClick={() => setEdit(a)}>
            {a.title} ({seoChecks({ ...a, description: a.seoDescription }).length} suggestions)
          </button>
        ))
      )}
      <button className={btnClass} onClick={() => void seoBrokenLinksFn().then(setScan).catch(fail)}>Scan internal links</button>
      {scan && <p className="text-xs">{scan.checked} articles checked, {scan.broken.length} broken story links.</p>}
      {scan?.broken.map((b: any, i: number) => <p key={i} className="text-xs">{b.page} → {b.link}</p>)}
      <button className={btnClass} disabled={checking} onClick={() => void checkExternal()}>
        {checking ? "Checking…" : ext && ext.next < ext.total ? "Check next 10 links" : "Check external links"}
      </button>
      {ext && <p className="text-xs">{ext.next} of {ext.total} external links checked, {ext.problems.length} to review.</p>}
      {ext?.problems.map((p: any) => <p key={p.link} className="break-all text-xs">{p.page} → {p.link} ({p.problem})</p>)}
      <h3 className="text-xs font-semibold">Referral sources, last 30 days (visits / stayed 30s)</h3>
      {data?.sources.map((s: any) => <p key={s.source} className="text-xs">{s.source}: {s.visits} / {s.engaged}</p>)}
      <h3 className="text-xs font-semibold">Redirects</h3>
      {data?.redirects.map((r: any) => <p key={r.from} className="break-all text-xs">{r.from} → {r.to}</p>)}
    </section>
  );
}
