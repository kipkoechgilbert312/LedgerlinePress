import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome } from "@/lib/news/api-functions";
import {
  createLeadOfferFn,
  listOpenLeadsFn,
  purchaseLeadFn,
} from "@/lib/news/growth-revenue-seo-function";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass, inputClass, areaClass } from "@/components/ui";

export const Route = createFileRoute("/leads")({
  loader: async () => {
    const home = await getHome();
    return { chrome: home.chrome };
  },
  head: () => ({
    meta: [
      { title: "Qualified leads · Ledgerline" },
      {
        name: "description",
        content: "Consent-based customer enquiries for providers. Pay only for leads you accept.",
      },
    ],
  }),
  component: LeadsPage,
});

function LeadsPage() {
  const { chrome } = Route.useLoaderData();
  const user = useCurrentUserState();
  const [tab, setTab] = useState<"buy" | "submit">("buy");
  const [leads, setLeads] = useState<Record<string, any>[]>([]);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    category: "",
    city: "",
    message: "",
    consent: false,
    priceCents: "0",
  });
  const [msg, setMsg] = useState("");

  async function refresh() {
    if (!user.user) return;
    try {
      const rows = await listOpenLeadsFn({ data: {} });
      setLeads(rows as Record<string, any>[]);
    } catch {
      setLeads([]);
    }
  }

  useEffect(() => {
    void refresh();
  }, [user.user]);

  async function submitLead(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    try {
      const res = await createLeadOfferFn({
        data: {
          name: form.name,
          phone: form.phone,
          email: form.email,
          category: form.category,
          city: form.city,
          message: form.message,
          consent: form.consent,
          priceCents: Math.round(Number(form.priceCents) || 0),
        },
      });
      setMsg(`Lead submitted (${res.id}). Providers can purchase it when priced.`);
      setForm({ ...form, message: "" });
    } catch (err) {
      setMsg((err as Error).message || "Failed");
    }
  }

  async function buy(id: string) {
    setMsg("");
    try {
      const res = await purchaseLeadFn({ data: { leadId: id } });
      setMsg(`Lead unlocked: ${res.lead.name} · ${res.lead.phone || res.lead.email}`);
      await refresh();
    } catch (err) {
      setMsg((err as Error).message || "Purchase failed");
    }
  }

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="text-3xl font-bold">Qualified lead marketplace</h1>
        <p className="mt-2 text-slate-600">
          Customers share enquiries with consent. Providers purchase leads — contact details are revealed only
          after payment. Invalid or fraudulent leads can be disputed with the desk.
        </p>

        <div className="mt-6 flex gap-2">
          <button type="button" className={btnClass} onClick={() => setTab("buy")}>
            Browse leads
          </button>
          <button type="button" className={btnClass} onClick={() => setTab("submit")}>
            Submit an enquiry
          </button>
        </div>

        {msg && <p className="mt-4 text-sm text-teal-900">{msg}</p>}

        {tab === "buy" && (
          <div className="mt-6 space-y-3">
            {!user.user && (
              <p className="text-sm">
                <Link to="/join" className="underline">
                  Sign in
                </Link>{" "}
                as a provider to purchase leads.
              </p>
            )}
            {leads.map((l) => (
              <div key={String(l.id)} className="rounded-xl border border-slate-200 p-4">
                <div className="text-sm text-slate-500">
                  {String(l.category || "General")}
                  {l.city ? ` · ${String(l.city)}` : ""} · quality {String(l.quality_score)}
                </div>
                <p className="mt-1 text-sm">{String(l.preview)}</p>
                <div className="mt-2 flex items-center justify-between">
                  <span className="font-medium">
                    {Number(l.price_cents || 0) / 100} {String(l.currency || "KES")}
                  </span>
                  {user.user && (
                    <button type="button" className={btnClass} onClick={() => void buy(String(l.id))}>
                      Unlock lead
                    </button>
                  )}
                </div>
              </div>
            ))}
            {!leads.length && <p className="text-sm text-slate-500">No open leads right now.</p>}
          </div>
        )}

        {tab === "submit" && (
          <form onSubmit={submitLead} className="mt-6 space-y-3 rounded-xl border border-slate-200 p-5">
            <input
              className={inputClass + " w-full"}
              placeholder="Your name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <input
              className={inputClass + " w-full"}
              placeholder="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            <input
              className={inputClass + " w-full"}
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <input
              className={inputClass + " w-full"}
              placeholder="Category (e.g. plumbing)"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
            <input
              className={inputClass + " w-full"}
              placeholder="City"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
            />
            <textarea
              className={areaClass + " w-full"}
              rows={4}
              placeholder="What do you need?"
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              required
            />
            <label className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.consent}
                onChange={(e) => setForm({ ...form, consent: e.target.checked })}
              />
              I consent to share my contact details with a matched provider on Ledgerline.
            </label>
            <button disabled={!form.consent} type="submit" className={btnClass}>
              Submit enquiry
            </button>
          </form>
        )}
      </div>
    </SiteFrame>
  );
}
