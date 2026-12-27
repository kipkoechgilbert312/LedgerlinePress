import { FranchiseRates } from "@/components/franchise-rates";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ImageUploadField } from "@/components/image-upload-field";
import { debateSaveFn, franchiseArchiveFn, franchiseDeskFn, franchiseReviewFn, franchiseSaveFn, franchiseStoryFn } from "@/lib/news/franchise";

export const Route = createFileRoute("/franchise-desk")({ component: FranchiseDesk });

const box = "w-full rounded-lg border border-neutral-300 bg-white p-2 text-neutral-900";
const btn = "rounded-full bg-neutral-900 px-4 py-2 text-sm font-bold text-white";
const NEW = { name: "", slug: "", description: "", guidelines: "", cover: "", icon: "", accent: "#be123c", active: true, submissions: true, homepage: true, sort: 100, seo_title: "", seo_description: "" };
const BLANK = { franchise_id: "", title: "", dek: "", image: "", body: "" };
const LABEL: Record<string, string> = { draft: "Draft", pending: "Pending review", approved: "Published", revision: "Changes requested", rejected: "Rejected" };

function FranchiseDesk() {
  const [desk, setDesk] = useState<any>(null);
  const [edit, setEdit] = useState<any>(null);
  const [story, setStory] = useState<any>(BLANK);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(false);
  const [find, setFind] = useState({ franchise: "", author: "", date: "", status: "pending" });
  const [poll, setPoll] = useState({ question: "", yes: "", no: "" });
  const load = () => franchiseDeskFn().then(setDesk).catch((e) => setMsg(e.message));
  useEffect(() => {
    void load();
  }, []);
  async function act(run: () => Promise<any>, done: string) {
    setBusy(true);
    try {
      await run();
      setMsg(done);
      await load();
      return true;
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Something went wrong");
      return false;
    } finally {
      setBusy(false);
    }
  }
  const input = (obj: any, set: (v: any) => void, k: string, label: string, rows = 0) => (
    <label key={k} className="block text-sm font-semibold">
      {label}
      {rows ? (
        <textarea rows={rows} className={box} value={obj[k]} onChange={(e) => set({ ...obj, [k]: e.target.value })} />
      ) : (
        <input type={k === "accent" ? "color" : "text"} className={box + (k === "accent" ? " h-11" : "")} value={obj[k]} onChange={(e) => set({ ...obj, [k]: e.target.value })} />
      )}
    </label>
  );
  const send = async (intent: string) => {
    const ok = await act(() => franchiseStoryFn({ data: { ...story, intent } }), intent === "draft" ? "Draft saved." : desk.admin ? "Published." : "Sent for review.");
    if (ok) setStory(BLANK);
  };
  return (
    <main className="mx-auto max-w-2xl space-y-8 p-4 pb-32">
      <a href="/desk" className="text-sm font-bold">← Back to dashboard</a>
      {msg ? <p role="alert" className="fixed inset-x-3 bottom-4 z-50 rounded-xl bg-neutral-900 p-3 text-white">{msg}</p> : null}
      {!desk ? <p>Loading…</p> : (
        <>
          {desk.admin ? (
            <section className="space-y-2">
              <h1 className="font-serif text-3xl font-bold">Editorial Franchises</h1>
              <button type="button" className={btn} onClick={() => setEdit(NEW)}>Add Franchise</button>
              {edit ? (
                <div className="space-y-2 rounded-2xl border border-neutral-300 p-3">
                  {[["name", "Name"], ["slug", "Web address (optional)"], ["description", "Short description"], ["icon", "Icon (emoji)"], ["accent", "Accent colour"], ["sort", "Display order"], ["seo_title", "SEO title"], ["seo_description", "SEO description"]].map(([k, l]) => input(edit, setEdit, k, l))}
                  {input(edit, setEdit, "guidelines", "Editorial guidelines", 4)}
                  <ImageUploadField label="Cover image" value={edit.cover} onChange={(cover) => setEdit((e: any) => ({ ...e, cover }))} />
                  {[["active", "Active"], ["submissions", "Authors may submit"], ["homepage", "Show on homepage"]].map(([k, l]) => (
                    <label key={k} className="flex gap-2 text-sm"><input type="checkbox" checked={!!edit[k]} onChange={(e) => setEdit({ ...edit, [k]: e.target.checked })} />{l}</label>
                  ))}
                  <button type="button" disabled={busy} className={btn} onClick={() => void act(() => franchiseSaveFn({ data: edit }), "Franchise saved.").then((ok) => ok && setEdit(null))}>Save franchise</button>{" "}
                  <button type="button" onClick={() => setEdit(null)}>Cancel</button>
                </div>
              ) : null}
              {desk.franchises.map((f: any) => (
                <div key={f.id} className="flex items-center justify-between gap-2 border-b border-neutral-200 py-2">
                  <span><b>{f.icon} {f.name}</b><span className="block text-xs">{f.archived ? "Archived" : f.active ? "Active" : "Disabled"}, {f.published} published, {f.pending} pending</span></span>
                  <span className="flex gap-3 text-sm"><a href={`/franchises/${f.slug}`}>View</a><button type="button" onClick={() => setEdit(f)}>Edit</button><button type="button" onClick={() => void act(() => franchiseArchiveFn({ data: { id: f.id, archived: !f.archived } }), f.archived ? "Restored." : "Archived.")}>{f.archived ? "Restore" : "Archive"}</button></span>
                </div>
              ))}
              <h3 className="pt-3 font-bold">Homepage debate</h3>
              {input(poll, setPoll, "question", "Question (leave empty to close the current debate)")}
              {input(poll, setPoll, "yes", "First answer")}
              {input(poll, setPoll, "no", "Second answer")}
              <button type="button" disabled={busy} className={btn} onClick={() => void act(() => debateSaveFn({ data: poll }), "Debate updated.")}>Save debate</button>
            </section>
          ) : null}
          {desk.reviewer ? (
            <section className="space-y-3">
              <h2 className="font-serif text-2xl font-bold">Franchise Submissions</h2>
              <div className="grid grid-cols-2 gap-2">
                <select aria-label="Franchise" className={box} value={find.franchise} onChange={(e) => setFind({ ...find, franchise: e.target.value })}>
                  <option value="">All franchises</option>
                  {[...new Set<string>(desk.queue.map((s: any) => s.franchise))].map((n) => <option key={n}>{n}</option>)}
                </select>
                <select aria-label="Status" className={box} value={find.status} onChange={(e) => setFind({ ...find, status: e.target.value })}>
                  <option value="">All statuses</option>
                  {["pending", "approved", "revision", "rejected"].map((k) => <option key={k} value={k}>{LABEL[k]}</option>)}
                </select>
                <input className={box} placeholder="Author" value={find.author} onChange={(e) => setFind({ ...find, author: e.target.value })} />
                <input type="date" aria-label="Submitted since" className={box} value={find.date} onChange={(e) => setFind({ ...find, date: e.target.value })} />
              </div>
              {desk.queue.filter((s: any) => (!find.franchise || s.franchise === find.franchise) && (!find.status || s.status === find.status) && String(s.author || "").toLowerCase().includes(find.author.toLowerCase()) && (!find.date || Date.parse(s.created_at) >= Date.parse(find.date))).map((s: any) => (
                <details key={s.id} className="rounded-2xl border border-neutral-300 p-3">
                  <summary className="font-bold">{s.title} <span className="text-xs font-normal">{s.franchise}, {s.author}, {LABEL[s.status]}, {new Date(s.created_at).toLocaleDateString("en-GB")}</span></summary>
                  {s.image ? <img src={s.image} alt="" className="my-2 rounded-xl" /> : null}
                  <p className="my-2 font-semibold">{s.dek}</p>
                  <p className="whitespace-pre-wrap text-sm">{s.body}</p>
                  <div className={s.status === "pending" ? "mt-3 flex flex-wrap gap-2" : "hidden"}>
                    {[["approved", "Approve & Publish"], ["revision", "Request Changes"], ["rejected", "Reject"]].map(([d, l]) => (
                      <button key={d} type="button" disabled={busy} className={btn} onClick={() => {
                        const note = d === "approved" ? "" : (window.prompt("Feedback for the author") ?? null);
                        if (note !== null) void act(() => franchiseReviewFn({ data: { id: s.id, decision: d as any, note } }), "Decision saved.");
                      }}>{l}</button>
                    ))}
                  </div>
                </details>
              ))}
            </section>
          ) : null}
          <section className="space-y-2">
            <h2 className="font-serif text-2xl font-bold">Add Franchise Story</h2>
            <select className={box} value={story.franchise_id} onChange={(e) => setStory({ ...story, franchise_id: e.target.value })}>
              <option value="">Choose a franchise</option>
              {desk.franchises.map((f: any) => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
            <p className="text-xs">{desk.franchises.find((f: any) => f.id === story.franchise_id)?.guidelines}</p>
            {input(story, setStory, "title", "Headline")}
            {input(story, setStory, "dek", "Summary")}
            <ImageUploadField value={story.image || ""} onChange={(image) => setStory((s: any) => ({ ...s, image }))} />
            {input(story, setStory, "body", "Story", 10)}
            <button type="button" disabled={busy} className={btn} onClick={() => void send("publish")}>{desk.admin ? "Publish now" : "Submit for review"}</button>{" "}
            <button type="button" disabled={busy} onClick={() => void send("draft")}>Save draft</button>{" "}
            <button type="button" onClick={() => setPreview(!preview)}>{preview ? "Close preview" : "Preview"}</button>
            {desk.admin ? (
              <div className="flex gap-2">
                <input type="datetime-local" aria-label="Publish at" className={box} value={story.when || ""} onChange={(e) => setStory({ ...story, when: e.target.value })} />
                <button type="button" disabled={busy || !story.when} className={btn} onClick={() => { setStory((s: any) => ({ ...s, publish_at: new Date(s.when).toISOString() })); void act(() => franchiseStoryFn({ data: { ...story, intent: "schedule", publish_at: new Date(story.when).toISOString() } }), "Scheduled.").then((ok) => ok && setStory(BLANK)); }}>Schedule</button>
              </div>
            ) : null}
            {preview ? (
              <article className="rounded-2xl border border-neutral-300 bg-white p-4 text-neutral-900">
                {story.image ? <img src={story.image} alt="" className="mb-3 rounded-xl" /> : null}
                <h3 className="font-serif text-3xl font-bold">{story.title}</h3>
                <p className="my-2 font-semibold">{story.dek}</p>
                <p className="whitespace-pre-wrap">{story.body}</p>
              </article>
            ) : null}
          </section>
          <section>
            <FranchiseRates />
            <h2 className="font-serif text-2xl font-bold">My franchise stories</h2>
            {desk.mine.map((s: any) => (
              <div key={s.id} className="border-b border-neutral-200 py-2">
                <b>{s.title}</b> <span className="text-xs">{LABEL[s.status]}</span>
                {s.editor_note ? <p className="text-sm">Editor: {s.editor_note}</p> : null}
                {["draft", "revision", "rejected"].includes(s.status) ? <button type="button" className="text-sm font-bold" onClick={() => setStory(s)}>Edit</button> : null}
              </div>
            ))}
          </section>
        </>
      )}
    </main>
  );
}
