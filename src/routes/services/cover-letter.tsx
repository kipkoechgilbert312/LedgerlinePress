import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { btnClass, btnLine, inputClass, areaClass, Field } from "@/components/ui";
import { getPage, jobCvSettingsFn, saveCoverLetterFn } from "@/lib/news/api-functions";
import { money } from "@/lib/news/format";

export const Route = createFileRoute("/services/cover-letter")({
  loader: async () => {
    const [page, settings] = await Promise.all([getPage({ data: "about" }), jobCvSettingsFn().catch(() => null)]);
    return { chrome: page?.chrome, settings };
  },
  head: () => ({
    meta: [{ title: "Cover letter · Ledgerline" }, { name: "description", content: "Write a professional cover letter." }],
  }),
  component: CoverLetterPage,
});

function CoverLetterPage() {
  const { chrome, settings } = Route.useLoaderData();
  const [title, setTitle] = useState("Cover letter");
  const [role, setRole] = useState("");
  const [company, setCompany] = useState("");
  const [body, setBody] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  /* chrome optional — SiteFrame supplies defaults */
  if (settings && settings.coverEnabled === false) {
    return (
      <SiteFrame chrome={chrome}>
        <h1 className="font-serif text-3xl">Cover letters</h1>
        <p className="mt-2 text-mute">This feature is disabled by LedgerlinePress.</p>
        <Link to="/services" className="mt-4 inline-block text-claret">Services</Link>
      </SiteFrame>
    );
  }

  async function save() {
    setBusy(true); setErr(""); setMsg("");
    try {
      const res = await saveCoverLetterFn({
        data: { title, body, targetRole: role, company },
      });
      setMsg(res.message + (res.id ? ` (ID ${res.id.slice(0, 8)})` : ""));
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  const price = settings
    ? settings.coverFree
      ? "Free"
      : money(settings.coverPriceCents, settings.currency)
    : "";

  return (
    <SiteFrame chrome={chrome}>
      <Link to="/services" className="text-sm text-mute">← Services</Link>
      <h1 className="mt-2 font-serif text-4xl">Cover letter</h1>
      <p className="mt-2 text-mute">
        Draft a cover letter on Ledgerline. LedgerlinePress may set this free or paid ({price}).
      </p>
      <div className="mt-8 max-w-2xl space-y-4">
        <Field label="Title"><input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
        <Field label="Target role"><input className={inputClass} value={role} onChange={(e) => setRole(e.target.value)} /></Field>
        <Field label="Company"><input className={inputClass} value={company} onChange={(e) => setCompany(e.target.value)} /></Field>
        <Field label="Letter body">
          <textarea className={areaClass} rows={12} value={body} onChange={(e) => setBody(e.target.value)}
            placeholder="Dear Hiring Manager,…" />
        </Field>
        <button type="button" className={btnClass} disabled={busy || body.length < 20} onClick={() => void save()}>
          Save cover letter
        </button>
        {msg ? <p className="text-sm text-green-800">{msg}</p> : null}
        {err ? <p className="text-sm text-claret">{err}</p> : null}
      </div>
    </SiteFrame>
  );
}
