import { AdvertiserCampaigns } from "@/components/finance-operations";
import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome } from "@/lib/news/api-functions";
import {
  createAdCampaignFn,
  listMyCampaignsFn,
  upsertAdvertiserAccountFn,
} from "@/lib/news/growth-revenue-seo-function";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass, inputClass, areaClass } from "@/components/ui";

export const Route = createFileRoute("/advertiser")({
  loader: async () => {
    const home = await getHome();
    return { chrome: home.chrome };
  },
  head: () => ({
    meta: [
      { title: "Advertiser portal · Ledgerline" },
      {
        name: "description",
        content: "Self-service campaigns: create, budget and manage clearly labelled ads on Ledgerline.",
      },
    ],
  }),
  component: AdvertiserPortal,
});

function AdvertiserPortal() {
  const { chrome } = Route.useLoaderData();
  const user = useCurrentUserState();
  const [name, setName] = useState("");
  const [headline, setHeadline] = useState("");
  const [body, setBody] = useState("");
  const [cta, setCta] = useState("");
  const [budget, setBudget] = useState("5000");
  const [msg, setMsg] = useState("");
  const [campaigns, setCampaigns] = useState<Record<string, any>[]>([]);

  async function ensureAccount() {
    await upsertAdvertiserAccountFn({
      data: { businessName: name || "My business", contactEmail: "" },
    });
  }

  async function loadCampaigns() {
    try {
      const rows = await listMyCampaignsFn();
      setCampaigns(rows as Record<string, any>[]);
    } catch {
      setCampaigns([]);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    try {
      await ensureAccount();
      const res = await createAdCampaignFn({
        data: {
          name: name || "Campaign",
          headline,
          body,
          ctaUrl: cta,
          budgetCents: Math.round(Number(budget) * 100) || 0,
          placements: ["home", "story"],
        },
      });
      setMsg(`Campaign submitted for review (${res.campaignId}).`);
      await loadCampaigns();
    } catch (err) {
      setMsg((err as Error).message || "Failed");
    }
  }

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="text-3xl font-bold tracking-tight">Advertiser portal</h1>
        <p className="mt-2 text-slate-600">
          Buy and manage campaigns. Placements are always labelled as advertising — never mixed into
          editorial content. Prefer{" "}
          <Link to="/advertise" className="text-teal-800 underline">
            package plans
          </Link>{" "}
          for simple self-serve ads.
        </p>

        {!user.user && (
          <p className="mt-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm">
            <Link to="/join" className="font-medium text-teal-800 underline">
              Sign in
            </Link>{" "}
            to create campaigns.
          </p>
        )}

        {user.user && (
          <>
            <form onSubmit={submit} className="mt-8 space-y-4 rounded-xl border border-slate-200 p-5">
              <div>
                <label className="text-sm font-medium">Campaign / business name</label>
                <input className={inputClass + " mt-1 w-full"} value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div>
                <label className="text-sm font-medium">Headline</label>
                <input className={inputClass + " mt-1 w-full"} value={headline} onChange={(e) => setHeadline(e.target.value)} />
              </div>
              <div>
                <label className="text-sm font-medium">Body</label>
                <textarea className={areaClass + " mt-1 w-full"} rows={3} value={body} onChange={(e) => setBody(e.target.value)} />
              </div>
              <div>
                <label className="text-sm font-medium">Destination URL</label>
                <input className={inputClass + " mt-1 w-full"} value={cta} onChange={(e) => setCta(e.target.value)} placeholder="https://" />
              </div>
              <div>
                <label className="text-sm font-medium">Budget (KES)</label>
                <input className={inputClass + " mt-1 w-full"} value={budget} onChange={(e) => setBudget(e.target.value)} type="number" min={0} />
              </div>
              <button type="submit" className={btnClass}>
                Submit for review
              </button>
              {msg && <p className="text-sm text-slate-700">{msg}</p>}
            </form>

            <AdvertiserCampaigns />

            <div className="mt-8">
              <button type="button" className={btnClass} onClick={() => void loadCampaigns()}>
                Refresh my campaigns
              </button>
              <ul className="mt-4 space-y-2">
                {campaigns.map((c) => (
                  <li key={String(c.id)} className="rounded-lg border border-slate-100 px-3 py-2 text-sm">
                    <strong>{String(c.name)}</strong> · {String(c.status)} · budget{" "}
                    {Number(c.budget_cents || 0) / 100} KES
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>
    </SiteFrame>
  );
}
