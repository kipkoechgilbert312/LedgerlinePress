import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome, getCareerPositionFn, submitCareerApplicationFn } from "@/lib/news/api-functions";
import { btnClass, inputClass, areaClass } from "@/components/ui";
import { PageAd } from "@/components/page-ad";

export const Route = createFileRoute("/careers/$slug")({
  loader: async ({ params }) => {
    const [home, data] = await Promise.all([
      getHome(),
      getCareerPositionFn({ data: { slug: params.slug } }),
    ]);
    return { chrome: home.chrome, position: data.position };
  },
  head: ({ loaderData }) => ({
    meta: [{ title: `${loaderData?.position?.title || "Role"} · Careers · Ledgerline` }],
  }),
  component: CareerDetail,
});

function CareerDetail() {
  const { chrome, position } = Route.useLoaderData();
  const [form, setForm] = useState({
    fullName: "", email: "", phone: "", city: "", country: "",
    skills: "", qualificationsMd: "", experienceMd: "", coverMd: "", portfolioUrl: "",
  });
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  if (!position) {
    return (
      <SiteFrame chrome={chrome}>
        <p className="py-12 text-center text-mute">Position not found or closed.</p>
    </SiteFrame>
    );
  }
  function set(k: string, v: string) { setForm((f) => ({ ...f, [k]: v })); }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const r = await submitCareerApplicationFn({ data: { positionId: position.id, ...form } });
      setNote(r.message);
    } catch (err: any) {
      setNote(String(err?.message || err));
    } finally { setBusy(false); }
  }
  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-2xl px-3 py-8">
        <PageAd pageKey="careers" className="mb-4" />
        <Link to="/careers" className="text-sm text-claret">← All careers</Link>
        <h1 className="mt-2 font-serif text-3xl text-claret">{position.title}</h1>
        <p className="mt-1 text-sm text-mute">{position.department} · {position.location} · {position.employment_type}</p>
        <p className="mt-3 text-sm">{position.summary}</p>
        <h2 className="mt-6 font-semibold">Requirements</h2>
        <div className="prose mt-2 whitespace-pre-wrap text-sm">{position.requirements_md}</div>
        <h2 className="mt-6 font-semibold">Responsibilities</h2>
        <div className="prose mt-2 whitespace-pre-wrap text-sm">{position.responsibilities_md}</div>
        <h2 className="mt-10 font-serif text-xl text-ink">Apply</h2>
        <form onSubmit={submit} className="mt-4 space-y-3 rounded-xl border border-line bg-card p-4">
          <input className={inputClass} required placeholder="Full name" value={form.fullName} onChange={(e) => set("fullName", e.target.value)} />
          <input className={inputClass} required type="email" placeholder="Email" value={form.email} onChange={(e) => set("email", e.target.value)} />
          <input className={inputClass} placeholder="Phone" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
          <div className="grid gap-2 sm:grid-cols-2">
            <input className={inputClass} placeholder="City" value={form.city} onChange={(e) => set("city", e.target.value)} />
            <input className={inputClass} placeholder="Country" value={form.country} onChange={(e) => set("country", e.target.value)} />
          </div>
          <input className={inputClass} placeholder="Skills (comma-separated)" value={form.skills} onChange={(e) => set("skills", e.target.value)} />
          <textarea className={areaClass} rows={3} placeholder="Qualifications" value={form.qualificationsMd} onChange={(e) => set("qualificationsMd", e.target.value)} />
          <textarea className={areaClass} rows={3} placeholder="Experience" value={form.experienceMd} onChange={(e) => set("experienceMd", e.target.value)} />
          <textarea className={areaClass} rows={3} placeholder="Cover note" value={form.coverMd} onChange={(e) => set("coverMd", e.target.value)} />
          <input className={inputClass} placeholder="Portfolio URL (optional)" value={form.portfolioUrl} onChange={(e) => set("portfolioUrl", e.target.value)} />
          <button type="submit" className={btnClass} disabled={busy}>{busy ? "Sending…" : "Submit application"}</button>
        </form>
        {note ? <p className="mt-3 text-sm text-green-800">{note}</p> : null}
      </div>
    </SiteFrame>
  );
}
