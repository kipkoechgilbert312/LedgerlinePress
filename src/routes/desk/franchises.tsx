import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { franchiseDeskFn, franchiseSaveFn as saveFranchiseFn, franchiseStoryFn as saveFranchiseStoryFn } from "@/lib/news/franchise";

export const Route = createFileRoute("/desk/franchises")({ component: Page });

const box = "w-full rounded-lg border border-line bg-card p-2";
const btn = "rounded-lg bg-slate-900 px-4 py-2 text-sm font-bold text-white";
const emptyF = { id: "", name: "", slug: "", description: "", guidelines: "", cover_image: "", icon: "", accent: "#be123c", sort_order: 100, active: true, author_submissions: true, show_on_home: true, seo_title: "", seo_description: "" };
const emptyS = { franchiseId: "", title: "", dek: "", image: "", body: "" };

function Page() {
  const [data, setData] = useState<any>(null);
  const [f, setF] = useState<any>(null);
  const [s, setS] = useState(emptyS);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const load = () => franchiseDeskFn().then(setData).catch((e) => setMsg(e.message));
  useEffect(() => void load(), []);
  async function run(job: () => Promise<any>, after: () => void) {
    setBusy(true);
    try {
      const r = await job();
      setMsg(r?.message || "Saved.");
      after();
      await load();
    } catch (e: any) {
      setMsg(e?.message || "Could not save");
    }
    setBusy(false);
  }
  const chosen = data?.franchises.find((x: any) => x.id === s.franchiseId);
  return (
    <main className="mx-auto max-w-2xl space-y-4 p-4 pb-24">
      <a href="/desk" className="text-sm font-bold">← Back to dashboard</a>
      <h1 className="font-serif text-3xl font-bold">Editorial Franchises</h1>
      {msg ? <p role="status" className="sticky top-2 rounded-lg bg-amber-100 p-3 text-neutral-900">{msg}</p> : null}
      {data?.staff ? (
        <section className="space-y-2">
          <button className={btn} onClick={() => setF(emptyF)}>Add Franchise</button>
          {data.franchises.map((x: any) => (
            <div key={x.id} className="flex items-center justify-between gap-2 rounded-lg border border-line p-3">
              <span>
                <b>{x.icon} {x.name}</b>
                <span className="block text-xs">{x.active ? "Active" : "Disabled"} · {x.published} published · {x.pending} pending</span>
              </span>
              <span className="flex gap-3 text-sm">
                <Link to="/franchises/$slug" params={{ slug: x.slug }}>View</Link>
                <button onClick={() => setF(x)}>Edit</button>
              </span>
            </div>
          ))}
        </section>
      ) : null}
      {f ? (
        <section className="space-y-2 rounded-xl border-2 border-slate-900 p-3">
          {([["name", "Franchise name"], ["slug", "Slug (leave blank to create from name)"], ["description", "Short description"], ["guidelines", "Editorial guidelines"], ["cover_image", "Cover image link"], ["icon", "Icon (emoji)"], ["accent", "Accent colour"], ["sort_order", "Display order"], ["seo_title", "SEO title"], ["seo_description", "SEO description"]] as const).map(([k, label]) => (
            <label key={k} className="block text-sm">{label}
              <input className={box} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
            </label>
          ))}
          {([["active", "Active"], ["author_submissions", "Allow author submissions"], ["show_on_home", "Show on homepage"]] as const).map(([k, label]) => (
            <label key={k} className="flex gap-2 text-sm"><input type="checkbox" checked={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.checked })} />{label}</label>
          ))}
          <button disabled={busy} className={btn} onClick={() => void run(() => saveFranchiseFn({ data: f }), () => setF(null))}>Save franchise</button>{" "}
          <button onClick={() => setF(null)}>Cancel</button>
        </section>
      ) : null}
      <section className="space-y-2">
        <h2 className="text-xl font-bold">Add Franchise Story</h2>
        <select className={box} value={s.franchiseId} onChange={(e) => setS({ ...s, franchiseId: e.target.value })}>
          <option value="">Select franchise</option>
          {data?.franchises.map((x: any) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
        {chosen?.guidelines ? <p className="text-sm">{chosen.guidelines}</p> : null}
        <input className={box} placeholder="Story title" value={s.title} onChange={(e) => setS({ ...s, title: e.target.value })} />
        <textarea className={box} rows={2} placeholder="Short summary" value={s.dek} onChange={(e) => setS({ ...s, dek: e.target.value })} />
        <input className={box} placeholder="Featured image link" value={s.image} onChange={(e) => setS({ ...s, image: e.target.value })} />
        <textarea className={box} rows={12} placeholder="Story" value={s.body} onChange={(e) => setS({ ...s, body: e.target.value })} />
        <button disabled={busy} className={btn} onClick={() => void run(() => saveFranchiseStoryFn({ data: { ...s, submit: false } }), () => setS(emptyS))}>Save draft</button>{" "}
        <button disabled={busy} className={btn} onClick={() => void run(() => saveFranchiseStoryFn({ data: { ...s, submit: true } }), () => setS(emptyS))}>{data?.staff ? "Publish now" : "Submit for review"}</button>
      </section>
      {data?.mine.length ? (
        <section>
          <h2 className="text-xl font-bold">My franchise stories</h2>
          {data.mine.map((m: any, i: number) => <p key={i} className="border-b border-line py-2 text-sm">{m.title}: {m.franchise}, {m.status === "approved" ? "published" : m.status}</p>)}
        </section>
      ) : null}
    </main>
  );
}
