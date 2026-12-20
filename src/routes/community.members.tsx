import { createFileRoute } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { CommunityMembers } from "@/components/community-members";

export const Route = createFileRoute("/community/members")({
  loader: async () => {
    const { getHome } = await import("@/lib/news/api-functions");
    const home = await getHome();
    return { chrome: home.chrome, today: home.today };
  },
  component: MembersPage,
});

function MembersPage() {
  const { chrome, today } = Route.useLoaderData();
  return (
    <SiteFrame chrome={chrome} today={today}>
      <div className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="font-serif text-4xl text-[#07152D]">Meet Your Community</h1>
        <p className="mt-2 text-sm text-slate-500">Members who chose to be listed. Only a name and profile photo are shown.</p>
        <div className="mt-8">
          <CommunityMembers />
        </div>
      </div>
    </SiteFrame>
  );
}
