import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome } from "@/lib/news/api-functions";
import { getLeadFormPublicFn } from "@/lib/news/phase2-completion-function";
import { submitLeadFn } from "@/lib/news/daily-revenue-function";
import { btnClass, inputClass, areaClass } from "@/components/ui";

export const Route = createFileRoute("/leads/$formId")({
  loader: async ({ params }) => {
    const [home, form] = await Promise.all([
      getHome(),
      getLeadFormPublicFn({ data: { formId: params.formId } }).catch(() => ({ form: null })),
    ]);
    return { chrome: home.chrome, form: form.form, formId: params.formId };
  },
  component: LeadFormPage,
});

function LeadFormPage() {
  const { chrome, form, formId } = Route.useLoaderData();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await submitLeadFn({ data: { formId, payload: { name, phone, message } } });
      setMsg("Submitted. You will be contacted soon.");
      setName(""); setPhone(""); setMessage("");
    } catch (err: any) {
      setMsg(err?.message || "Failed");
    }
  }

  if (!form) {
    return (
      <SiteFrame chrome={chrome}>
        <div className="mx-auto max-w-md px-3 py-16 text-center text-mute">Form not found. <Link to="/" className="underline">Home</Link></div>
      </SiteFrame>
    );
  }

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-md px-3 py-8">
        <h1 className="font-serif text-2xl">{form.title}</h1>
        <form onSubmit={submit} className="mt-6 space-y-3">
          <input className={inputClass + " w-full"} required placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
          <input className={inputClass + " w-full"} required placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <textarea className={areaClass + " w-full"} rows={3} placeholder="Message" value={message} onChange={(e) => setMessage(e.target.value)} />
          <button type="submit" className={btnClass}>{form.cta_label || "Submit"}</button>
        </form>
        {msg ? <p className="mt-3 text-sm">{msg}</p> : null}
      </div>
    </SiteFrame>
  );
}
