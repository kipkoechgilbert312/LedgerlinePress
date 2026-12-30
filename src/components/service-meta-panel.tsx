import { useEffect, useState } from "react";
import { listPublicNavFn } from "@/lib/news/nav-layout-function";
import { listServiceMetaFn, saveServiceMetaFn } from "@/lib/news/service-meta-function";
import { buildServiceDirectory, type ServiceEntry } from "@/lib/news/service-directory";

const STATUSES = ["active", "planned", "in development", "paused", "restricted", "retired", "unavailable"];
const field = "block w-full rounded-md border border-neutral-300 px-2 py-1";

export function ServiceMetaPanel() {
  const [services, setServices] = useState<ServiceEntry[]>([]);
  const [meta, setMeta] = useState<any[]>([]);
  const [draft, setDraft] = useState({ href: "", status: "active", keywords: "" });
  const [msg, setMsg] = useState("");
  useEffect(() => {
    void Promise.all(["top", "footer"].map((location) => listPublicNavFn({ data: { location } as any }).catch(() => [])))
      .then((all: any[]) => setServices(buildServiceDirectory(all.flatMap((r) => (Array.isArray(r) ? r : r?.links || [])))));
    void listServiceMetaFn().then((m: any) => setMeta(m));
  }, []);
  const save = async () => {
    try {
      await saveServiceMetaFn({ data: draft });
      setMeta((await listServiceMetaFn()) as any);
      setMsg("Saved.");
    } catch (e: any) {
      setMsg(e?.message || "Could not save.");
    }
  };

  return (
    <section className="mt-6 space-y-2 border-t pt-4 text-sm">
      <h2 className="font-semibold">Service status and search words</h2>
      <select className={field} aria-label="Service" value={draft.href} onChange={(e) => {
        const found = meta.find((m) => m.href === e.target.value);
        setDraft({ href: e.target.value, status: found?.status || "active", keywords: found?.keywords || "" });
        setMsg("");
      }}>
        <option value="">Choose a service</option>
        {services.map((s) => <option key={s.href} value={s.href}>{s.label}</option>)}
      </select>
      <select className={field} aria-label="Status" value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value })}>
        {STATUSES.map((s) => <option key={s}>{s}</option>)}
      </select>
      <input className={field} aria-label="Search words" placeholder="Extra search words, separated by commas" value={draft.keywords} onChange={(e) => setDraft({ ...draft, keywords: e.target.value })} />
      <button type="button" disabled={!draft.href} onClick={() => void save()} className="rounded-md border px-3 py-1 font-semibold">Save</button>
      {msg && <p role="status">{msg}</p>}
    </section>
  );
}
