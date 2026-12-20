import { createFileRoute } from "@tanstack/react-router";
import { RequireAuth } from "@/lib/auth/gates";
import { SiteFrame } from "@/components/site-frame";
import { HopeAdminConsole } from "@/components/hope-admin-console";

export const Route = createFileRoute("/desk/hope")({
  loader: async () => {
    const { getHome } = await import("@/lib/news/api-functions");
    const home = await getHome();
    return { chrome: home.chrome, today: home.today };
  },
  component: HopeDeskPage,
});

function HopeDeskPage() {
  const { chrome, today } = Route.useLoaderData();
  return (
    <RequireAuth redirectTo="/login/admin" loadingLabel="Opening Hope management…">
      <SiteFrame chrome={chrome} today={today}>
        <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-rose-800">Desk</p>
            <h1 className="mt-1 font-serif text-3xl font-semibold text-[#2a1518]">Hope management</h1>
            <p className="mt-2 text-sm text-slate-600">Review and edit stories, manage creators, and set engagement earnings. Only administrators and moderators can use this page.</p>
          </div>
          <HopeAdminConsole />
        </div>
      </SiteFrame>
    </RequireAuth>
  );
}
