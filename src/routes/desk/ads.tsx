import { createFileRoute } from "@tanstack/react-router";
import { RequireAuth } from "@/lib/auth/gates";
import { SiteFrame } from "@/components/site-frame";
import { AdsManager } from "@/components/ads-manager";

export const Route = createFileRoute("/desk/ads")({
  loader: async () => {
    const { getHome } = await import("@/lib/news/api-functions");
    const home = await getHome();
    return { chrome: home.chrome, today: home.today };
  },
  component: AdsDeskPage,
});

function AdsDeskPage() {
  const { chrome, today } = Route.useLoaderData();
  return (
    <RequireAuth redirectTo="/login/admin" loadingLabel="Opening the ads manager…">
      <SiteFrame chrome={chrome} today={today}>
        <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500">Desk</p>
            <h1 className="mt-1 font-serif text-3xl font-semibold text-slate-900">Ads manager</h1>
            <p className="mt-2 text-sm text-slate-600">Turn places on or off, add partner code, and choose which creators may run ads. Administrators only.</p>
          </div>
          <AdsManager />
        </div>
      </SiteFrame>
    </RequireAuth>
  );
}
