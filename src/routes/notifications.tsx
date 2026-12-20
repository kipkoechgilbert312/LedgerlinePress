import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome } from "@/lib/news/api-functions";
import { UserNotificationsBanner } from "@/components/user-notifications";

export const Route = createFileRoute("/notifications")({
  loader: async () => {
    const home = await getHome();
    return { chrome: home.chrome };
  },
  component: function NotificationsPage() {
    const { chrome } = Route.useLoaderData();
    return (
      <SiteFrame chrome={chrome}>
        <div className="mx-auto max-w-2xl space-y-4 px-4 py-8">
          <h1 className="font-serif text-2xl text-claret">Notifications</h1>
          <p className="text-sm text-mute">
            Approvals, comments, payments, and security notices appear here when your account is signed in.
          </p>
          <UserNotificationsBanner />
          <div className="flex flex-wrap gap-3 text-sm">
            <Link to="/account" className="text-claret underline">
              Account settings
            </Link>
            <Link to="/desk" className="text-claret underline">
              Writing desk
            </Link>
            <Link to="/author/dashboard" className="text-claret underline">
              Author dashboard
            </Link>
            <Link to="/earn" className="text-claret underline">
              Earn
            </Link>
          </div>
        </div>
      </SiteFrame>
    );
  },
});
