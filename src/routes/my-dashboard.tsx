import { EarningsEligibilityNotice } from "@/components/earnings-eligibility-notice";
/**
 * Smart post-login home: resolve role and hard-redirect to the correct dashboard.
 * Never leaves a blank page — always shows progress + manual links.
 */
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass } from "@/components/ui";
import { personalGreeting } from "@/lib/greeting";
import { navigateToResolvedDashboard, resolveDashboardDestination } from "@/lib/auth/resolve-dashboard";
import { serviceKeyFromAuthEmail, isServiceAuthEmail } from "@/lib/auth/service-identity";

export const Route = createFileRoute("/my-dashboard")({
  head: () => ({
    meta: [
      { title: "Your dashboard · LedgerlinePress" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: MyDashboardRedirect,
});

const ROLE_HOME: Record<string, { href: string; label: string; blurb: string }> = {
  subscriber: { href: "/earn", label: "Reader dashboard", blurb: "Saved stories, invites, and reader rewards." },
  author: { href: "/author/dashboard", label: "Author studio", blurb: "Stories, earnings, payouts." },
  columnist: { href: "/author/dashboard", label: "Author studio", blurb: "Stories and columns." },
  specialist: { href: "/author/dashboard", label: "Author studio", blurb: "Specialist publishing." },
  recipe_chef: { href: "/author/dashboard", label: "Author studio", blurb: "Recipes and stories." },
  community_reporter: { href: "/reporters/dashboard", label: "Reporter desk", blurb: "Tips and field updates." },
  reporter: { href: "/reporters/dashboard", label: "Reporter desk", blurb: "Tips and field updates." },
  hope_contributor: { href: "/hope/dashboard", label: "Hope desk", blurb: "Hope story workspace." },
  hope: { href: "/hope/dashboard", label: "Hope desk", blurb: "Hope story workspace." },
  heartbridge: { href: "/heartbridge/dashboard", label: "HeartBridge", blurb: "Care workspace." },
  soko_seller: { href: "/classifieds/dashboard", label: "SokoHub", blurb: "Listings and orders." },
  seller: { href: "/classifieds/dashboard", label: "SokoHub", blurb: "Listings and orders." },
  employer: { href: "/employer/dashboard", label: "Employer", blurb: "Jobs and applicants." },
  career_seeker: { href: "/seeker/dashboard", label: "Seeker", blurb: "Applications and CV." },
  seeker: { href: "/seeker/dashboard", label: "Seeker", blurb: "Applications and CV." },
  business_connect: { href: "/directory/dashboard", label: "BizConnect", blurb: "Business directory." },
  savings: { href: "/savings", label: "Money Lockers", blurb: "Savings workspace." },
  editor: { href: "/desk", label: "Newsroom desk", blurb: "Editorial control." },
  admin: { href: "/desk", label: "Newsroom desk", blurb: "Full control plane." },
  super_admin: { href: "/desk", label: "Newsroom desk", blurb: "Full control plane." },
  superadmin: { href: "/desk", label: "Newsroom desk", blurb: "Full control plane." },
  accountant: { href: "/desk", label: "Staff desk", blurb: "Payouts and ledger." },
  support: { href: "/desk", label: "Staff desk", blurb: "Support queue." },
  marketer: { href: "/desk", label: "Staff desk", blurb: "Growth and ads." },
  staff: { href: "/staff/dashboard", label: "Staff", blurb: "Staff tools." },
  technical: { href: "/desk", label: "Staff desk", blurb: "Technical tools." },
  event_organizer: { href: "/events/dashboard", label: "EventsHub studio", blurb: "Events, tickets, attendees and payouts." },
  organizer: { href: "/events/dashboard", label: "EventsHub studio", blurb: "Events, tickets, attendees and payouts." },
};

function MyDashboardRedirect() {
  const { user, isPending } = useCurrentUserState();
  const [role, setRole] = useState("");
  const [err, setErr] = useState("");
  const [tried, setTried] = useState(false);

  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    void (async () => {
      try {
        let preferred = "";
        try {
          preferred = (sessionStorage.getItem("ll-preferred-role") || "").toLowerCase();
        } catch { /* */ }
        // EventsHub synthetic email → always organizer studio
        const em = String((user as any)?.primaryEmail || "");
        if (isServiceAuthEmail(em) && serviceKeyFromAuthEmail(em) === "events") {
          preferred = "event_organizer";
          try {
            sessionStorage.setItem("ll-preferred-role", "event_organizer");
          } catch { /* */ }
        }
        const path = await navigateToResolvedDashboard({
          preferredRole: preferred || undefined,
          stayIfThere: true,
          fallbackPath:
            preferred === "event_organizer" || preferred === "events" || preferred === "organizer"
              ? "/events/dashboard"
              : "/my-dashboard",
        });
        if (cancelled) return;
        setRole(path.includes("/desk") ? "admin" : path);
        setTried(true);
      } catch (e) {
        if (!cancelled) {
          setErr(e instanceof Error ? e.message : "Could not resolve dashboard");
          setTried(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  if (isPending) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#f5f8fa] px-4">
        <div className="w-full max-w-sm rounded-2xl border border-[#eff2f5] bg-white p-6 text-center shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-widest text-claret">LedgerlinePress</p>
          <h1 className="mt-2 font-serif text-xl text-ink">Your dashboard</h1>
          <div className="mx-auto mt-4 h-2 w-full overflow-hidden rounded-full bg-[#eff2f5]">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-claret" />
          </div>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <SiteFrame>
        <div className="mx-auto max-w-md px-4 py-16 text-center">
          <h1 className="font-serif text-2xl">Sign in for your dashboard</h1>
          <p className="mt-2 text-sm text-mute">Each role has its own home.</p>
          <Link to="/login" className={btnClass + " mt-6 inline-block bg-claret text-white"}>
            Sign in
          </Link>
        </div>
      </SiteFrame>
    );
  }

  const info = ROLE_HOME[role];
  const greetLine = personalGreeting(user?.displayName);

  return (
    <SiteFrame>
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-claret">Welcome back</p>
        <h1 className="mt-2 font-serif text-2xl sm:text-3xl">{greetLine}</h1>
        <p className="mt-2 text-sm text-mute">Your dashboard</p>
        {err ? <p className="mt-2 text-sm text-red-700">{err}</p> : null}
        {info ? (
          <p className="mt-3 text-sm text-mute">
            {info.label}: {info.blurb}
          </p>
        ) : (
          <p className="mt-3 text-sm text-mute">
            Role “{role || "member"}” — pick a home below if redirect does not fire.
          </p>
        )}
        <div className="mt-8 grid gap-3 text-left">
          {Object.entries(ROLE_HOME)
            .filter(([k], i, arr) => arr.findIndex(([k2]) => ROLE_HOME[k2].href === ROLE_HOME[k].href) === i)
            .map(([k, v]) => (
              <a
                key={k}
                href={v.href}
                className="rounded-xl border border-line bg-card px-4 py-3 hover:border-claret"
              >
                <p className="font-semibold text-ink">{v.label}</p>
                <p className="text-xs text-mute">{v.blurb}</p>
              </a>
            ))}
        </div>
        {info ? (
          <a href={info.href} className={btnClass + " mt-6 inline-block bg-claret text-white"}>
            Go to {info.label}
          </a>
        ) : null}
        {tried && !info ? (
          <a href="/desk" className={btnClass + " mt-6 inline-block bg-claret text-white"}>
            Open desk
          </a>
        ) : null}
      </div>
    </SiteFrame>
  );
}
