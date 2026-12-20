import { createFileRoute } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { RedirectToSignIn } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { ContributorStudio } from "@/components/contributor-studio";

export const Route = createFileRoute("/community/studio")({
  loader: async () => {
    const { getHome } = await import("@/lib/news/api-functions");
    const home = await getHome();
    return { chrome: home.chrome, today: home.today };
  },
  component: StudioPage,
});

function StudioPage() {
  const { chrome, today } = Route.useLoaderData();
  const { user, isPending } = useCurrentUserState();
  if (isPending) return <SiteFrame chrome={chrome} today={today}><p className="p-8 text-sm text-mute">Loading…</p></SiteFrame>;
  if (!user) return <RedirectToSignIn />;
  return (
    <SiteFrame chrome={chrome} today={today}>
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
        <div>
          <h1 className="font-serif text-4xl text-[#07152D]">Contributor Studio</h1>
          <p className="mt-2 text-sm text-slate-500">Write, schedule and follow your community updates. Earnings and reward eligibility are on your creator dashboard.</p>
        </div>
        <ContributorStudio />
      </div>
    </SiteFrame>
  );
}
