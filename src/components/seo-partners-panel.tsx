import { useEffect, useState } from "react";
import { areaClass, btnClass, inputClass } from "@/components/ui";
import { jobFiguresFn, partnerDeleteFn, partnerSaveFn, partnersListFn, researchSaveFn } from "@/lib/news/seo-partners";

const STATUSES = ["to contact", "contacted", "replied", "agreed", "declined"];
const newPartner = { name: "", email: "", status: STATUSES[0], notes: "" };
const outline = {
  title: "What Kenyan employers are asking for",
  body: "Questions: Which roles and skills appear most? How much experience is required? How many adverts state pay or allow remote work?\nData: job adverts from a fixed period, without personal details.\nMethod: tag adverts, then have a second person check a sample.\nLimits: online adverts miss informal hiring.\nOutputs: short report, news story, explainer for job seekers.\n",
};
const EMAILS: [string, string, string][] = [
  ["Research email", "Joint research on Kenya’s job market", "I’m [Your name] from LedgerlinePress. We’re planning a short report on what employers ask for in job adverts. Would you be open to contributing expert comment or reviewing our method? We would credit you and share the findings before publication."],
  ["Column email", "Invitation to write for LedgerlinePress", "I’m [Your name] from LedgerlinePress. Would you be interested in writing a guest article of about 800 words for our readers, with a byline? Our editors would agree any changes with you."],
];
const mailto = (p: any, subject: string, text: string) =>
  `mailto:${encodeURIComponent(p.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`Hello ${p.name},\n\n${text}\n\nKind regards,\n[Your name]`)}`;

export function SeoPartnersPanel() {
  const [data, setData] = useState<any>(null);
  const [partner, setPartner] = useState<any>(newPartner);
  const [doc, setDoc] = useState<any>(outline);
  const [msg, setMsg] = useState("");
  const fail = (e: any) => setMsg(e?.message || "Request failed");
  const load = () => partnersListFn().then(setData);
  useEffect(() => { void load().catch(fail); }, []);

  const remove = (kind: "partner" | "research", id: number) =>
    void partnerDeleteFn({ data: { kind, id } }).then(() => { setPartner(newPartner); setDoc(outline); setMsg("Deleted."); return load(); }).catch(fail);

  return (
    <section className="space-y-2 border-t pt-4 text-xs">
      {msg && <p className="text-claret">{msg}</p>}
      <h2 className="text-sm font-semibold">Partnerships</h2>
      {(["name", "email", "notes"] as const).map((k) => (
        <input key={k} className={inputClass} aria-label={k} placeholder={k[0].toUpperCase() + k.slice(1)} value={partner[k]} onChange={(e) => setPartner({ ...partner, [k]: e.target.value })} />
      ))}
      <select className={inputClass} aria-label="Status" value={partner.status} onChange={(e) => setPartner({ ...partner, status: e.target.value })}>
        {STATUSES.map((s) => <option key={s}>{s}</option>)}
      </select>
      <button className={btnClass} onClick={() => void partnerSaveFn({ data: partner }).then(() => { setPartner(newPartner); setMsg("Saved."); return load(); }).catch(fail)}>Save partner</button>{" "}
      {partner.id && <><button className="underline" onClick={() => setPartner(newPartner)}>New</button>{" "}<button className="text-claret" onClick={() => remove("partner", partner.id)}>Delete</button></>}
      {data?.partners.map((p: any) => (
        <p key={p.id}>
          <button className="font-semibold underline" onClick={() => setPartner(p)}>{p.name}</button> ({p.status}){" "}
          {p.email && EMAILS.map(([label, subject, text]) => <a key={label} className="mr-2 underline" href={mailto(p, subject, text)}>{label}</a>)}
        </p>
      ))}

      <h2 className="text-sm font-semibold">Research</h2>
      <input className={inputClass} aria-label="Research title" value={doc.title} onChange={(e) => setDoc({ ...doc, title: e.target.value })} />
      <textarea className={areaClass} aria-label="Research notes" rows={10} value={doc.body} onChange={(e) => setDoc({ ...doc, body: e.target.value })} />
      <button className={btnClass} onClick={() => void jobFiguresFn({ data: 3 }).then((t) => setDoc((d: any) => ({ ...d, body: `${d.body}\n${t}` }))).catch(fail)}>Add job figures (3 months)</button>{" "}
      <button className={btnClass} onClick={() => void researchSaveFn({ data: doc }).then(() => { setMsg("Saved."); if (!doc.id) setDoc(outline); return load(); }).catch(fail)}>Save research</button>{" "}
      {doc.id && <><button className="underline" onClick={() => setDoc(outline)}>New</button>{" "}<button className="text-claret" onClick={() => remove("research", doc.id)}>Delete</button></>}
      {data?.research.map((r: any) => <button key={r.id} className="block underline" onClick={() => setDoc(r)}>{r.title}</button>)}
    </section>
  );
}
