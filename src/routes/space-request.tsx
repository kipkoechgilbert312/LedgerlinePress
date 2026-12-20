import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome, getFeatureTermsFn } from "@/lib/news/api-functions";
import { listSpaceCategoriesFn, listSpacePlansFn, submitSpaceRequestPaidFn } from "@/lib/news/spaces-function";
import { btnClass, inputClass, areaClass } from "@/components/ui";

export const Route = createFileRoute("/space-request")({
  validateSearch: (s: Record<string, any>) => ({ plan: typeof s.plan === "string" ? s.plan : undefined }),
  loader: async () => {
    const [home, terms, categories, plans] = await Promise.all([
      getHome(),
      getFeatureTermsFn({ data: { key: "spaces" } }).catch(() => ({ terms: null })),
      listSpaceCategoriesFn(),
      listSpacePlansFn(),
    ]);
    return { chrome: home.chrome, terms: terms?.terms ?? null, categories, plans };
  },
  head: () => ({ meta: [{ title: "Request a service space · Ledgerline" }] }),
  component: Page,
});

function money(cents: number, c = "KES") { return `${c} ${(cents / 100).toLocaleString()}`; }

function Page() {
  const { chrome, terms, categories: rawCategories, plans: rawPlans } = Route.useLoaderData();
  const categories = Array.isArray(rawCategories) ? rawCategories : [];
  const plans = Array.isArray(rawPlans) ? rawPlans : [];
  const search = Route.useSearch();
  const [form, setForm] = useState({
    contactName: "", contactEmail: "", contactPhone: "", businessName: "", serviceDescription: "",
    desiredFeatures: "", categoryId: "", planKey: search.plan || plans[0]?.key || "basic",
    paymentMethod: "mpesa", mpesaPhone: "",
  });
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const plan = plans.find((p) => p.key === form.planKey);
  const topCats = categories.filter((c) => !c.parentId);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setNote("");
    try {
      const r = await submitSpaceRequestPaidFn({ data: { ...form, budgetNote: "" } });
      setNote(r.message + (r.status === "awaiting_payment" ? " After payment, use password reset on login, then open Space dashboard." : ""));
    } catch (err: any) { setNote(String(err?.message || err)); }
    finally { setBusy(false); }
  }

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-2xl px-3 py-8">
        <h1 className="font-serif text-3xl text-claret">Request a service space</h1>
        <p className="mt-1 text-sm text-mute">Dashboard to publish services after payment (M-Pesa or LedgerlinePress confirmation).</p>
        <p className="mt-2 text-sm"><Link to="/spaces" className="text-claret underline">Browse services</Link> · <Link to="/how-it-works/$key" params={{ key: "spaces" }} className="text-claret underline">How it works</Link> · <Link to="/earn" className="text-claret underline">Earn by reading</Link></p>
        {terms?.summary ? <p className="mt-3 rounded-lg border border-line bg-card px-3 py-2 text-sm text-mute">{String((terms as any).summary)}</p> : null}
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {plans.map((p) => (
            <button key={p.key} type="button" onClick={() => set("planKey", p.key)} className={"rounded-xl border p-3 text-left " + (form.planKey === p.key ? "border-claret bg-claret/5" : "border-line bg-card")}>
              <div className="font-semibold">{p.name}</div>
              <div className="text-sm font-medium">{money(p.priceCents, p.currency)}</div>
            </button>
          ))}
        </div>
        <form onSubmit={submit} className="mt-6 space-y-3 rounded-xl border border-line bg-card p-4">
          <input className={inputClass} required placeholder="Your name" value={form.contactName} onChange={(e) => set("contactName", e.target.value)} />
          <input className={inputClass} type="email" required placeholder="Email (login)" value={form.contactEmail} onChange={(e) => set("contactEmail", e.target.value)} />
          <input className={inputClass} placeholder="Phone" value={form.contactPhone} onChange={(e) => set("contactPhone", e.target.value)} />
          <input className={inputClass} placeholder="Business name" value={form.businessName} onChange={(e) => set("businessName", e.target.value)} />
          <select className={inputClass} value={form.categoryId} onChange={(e) => set("categoryId", e.target.value)}>
            <option value="">Category</option>
            {topCats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <textarea className={areaClass} rows={4} required placeholder="Services you offer" value={form.serviceDescription} onChange={(e) => set("serviceDescription", e.target.value)} />
          <fieldset className="space-y-2 rounded-lg border border-line p-3">
            <legend className="px-1 text-sm font-medium">Payment {plan ? `— ${money(plan.priceCents, plan.currency)}` : ""}</legend>
            <label className="flex items-center gap-2 text-sm"><input type="radio" checked={form.paymentMethod === "mpesa"} onChange={() => set("paymentMethod", "mpesa")} /> M-Pesa STK</label>
            {form.paymentMethod === "mpesa" ? <input className={inputClass} placeholder="M-Pesa phone" value={form.mpesaPhone} onChange={(e) => set("mpesaPhone", e.target.value)} /> : null}
            <label className="flex items-center gap-2 text-sm"><input type="radio" checked={form.paymentMethod === "bank"} onChange={() => set("paymentMethod", "bank")} /> Bank / other (LedgerlinePress confirmations)</label>
          </fieldset>
          <button type="submit" className={btnClass} disabled={busy}>{busy ? "…" : form.paymentMethod === "mpesa" ? "Pay with M-Pesa" : "Submit"}</button>
        </form>
        {note ? <p className="mt-3 text-sm text-green-800 whitespace-pre-wrap">{note}</p> : null}
        <p className="mt-4 text-xs text-mute">After payment: <Link to="/reset-password" search={{} as any} className="underline">reset password</Link> · <Link to="/space-dashboard" className="underline">dashboard</Link></p>
      </div>
    </SiteFrame>
  );
}
