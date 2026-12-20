import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { btnClass, inputClass, areaClass, Field } from "@/components/ui";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { listOpenCommunityCategoriesFn, submitCommunityUpdateFn } from "@/lib/news/community-updates-function";
import { listActiveLocationsFn, listMyLocationsFn, setMyLocationsFn } from "@/lib/news/community-locations-function";
import { pageMeta } from "@/lib/news/seo-engine";

export const Route = createFileRoute("/community/submit")({
  head: () => pageMeta({ title: "Share a community update · LedgerlinePress", description: "Share news from your community. Every update is reviewed before it is published.", path: "/community/submit" }),
  component: SubmitPage,
});

function SubmitPage() {
  const { user, isPending } = useCurrentUserState();
  const [cats, setCats] = useState<any[]>([]);
  const [locs, setLocs] = useState<any[]>([]);
  const [mine, setMine] = useState<string[]>([]);
  const [categoryId, setCategoryId] = useState("");
  const [body, setBody] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void listOpenCommunityCategoriesFn().then((r: any) => setCats(Array.isArray(r) ? r : [])).catch(() => undefined);
    void listActiveLocationsFn().then((r: any) => setLocs(Array.isArray(r) ? r : [])).catch(() => undefined);
  }, []);
  useEffect(() => {
    if (!user) return;
    void listMyLocationsFn().then((r: any) => setMine(Array.isArray(r) ? r.map((x: any) => x.locationId) : [])).catch(() => undefined);
  }, [user]);

  async function submit() {
    setErr(""); setMsg("");
    if (!categoryId) return setErr("Choose a category.");
    setBusy(true);
    try {
      const r: any = await submitCommunityUpdateFn({ data: { categoryId, body, imageUrl } });
      setMsg(r?.status === "published" ? "Published." : "Thank you. Your update is waiting for review.");
      setBody(""); setImageUrl("");
    } catch (e: any) {
      setErr(e?.message || "Could not send your update.");
    } finally {
      setBusy(false);
    }
  }

  async function saveLocations(next: string[]) {
    setMine(next);
    try { await setMyLocationsFn({ data: { ids: next } }); }
    catch (e: any) { setErr(e?.message || "Could not save your locations."); }
  }

  if (isPending) return <SiteFrame><p className="p-8 text-sm text-slate-500">Loading…</p></SiteFrame>;
  if (!user) {
    return (
      <SiteFrame>
        <div className="mx-auto max-w-md px-4 py-16 text-center">
          <h1 className="font-serif text-2xl text-[#07152D]">Sign in to share an update</h1>
          <Link to="/login" className={btnClass + " mt-6 inline-block bg-[#176BFF] text-white"}>Sign in</Link>
        </div>
      </SiteFrame>
    );
  }

  return (
    <SiteFrame>
      <div className="mx-auto max-w-2xl space-y-8 px-4 py-8 sm:px-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#176BFF]">Community</p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-[#07152D]">Share a community update</h1>
          <p className="mt-1 text-sm text-slate-500">Every update is reviewed before it is published. Please share only what you have confirmed.</p>
        </div>

        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
          <Field label="Category">
            <select className={inputClass + " w-full"} value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              <option value="">Choose a category</option>
              {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Your update">
            <textarea className={areaClass + " w-full"} rows={5} maxLength={1000} value={body} onChange={(e) => setBody(e.target.value)} placeholder="What is happening in your community? Who, what, where and when." />
            <p className="mt-1 text-xs text-slate-500">{body.length}/1000</p>
          </Field>
          <Field label="Photo link (optional, https only)">
            <input className={inputClass + " w-full"} value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://…" />
          </Field>
          {err ? <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800">{err}</p> : null}
          {msg ? <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-900">{msg}</p> : null}
          <button type="button" disabled={busy} onClick={submit} className={btnClass + " bg-[#176BFF] text-white"}>{busy ? "Sending…" : "Send for review"}</button>
        </section>

        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
          <div>
            <h2 className="font-semibold text-[#07152D]">Your communities</h2>
            <p className="text-xs text-slate-500">Optional. Choose the areas you follow. You can change or withdraw this at any time.</p>
          </div>
          <ul className="flex flex-wrap gap-2">
            {locs.map((l) => {
              const on = mine.includes(l.id);
              return (
                <li key={l.id}>
                  <button type="button" aria-pressed={on}
                    onClick={() => saveLocations(on ? mine.filter((x) => x !== l.id) : [...mine, l.id])}
                    className={"rounded-full px-3 py-1.5 text-xs font-semibold " + (on ? "bg-[#07152D] text-white" : "border border-slate-200 text-[#12366A]")}>
                    {l.name}
                  </button>
                </li>
              );
            })}
          </ul>
          {!locs.length ? <p className="text-sm text-slate-500">No areas are available yet.</p> : null}
        </section>
      </div>
    </SiteFrame>
  );
}
