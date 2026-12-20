import type { ReactElement } from "react";
import { Link } from "@tanstack/react-router";
import { btnClass } from "@/components/ui";
import { DashboardSignOutButton } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { serviceKeyFromAuthEmail } from "@/lib/auth/service-identity";

function emailOf(user: unknown): string {
  return String((user as any)?.primaryEmail || (user as any)?.email || "");
}

/** Shown to visitors who are not signed in to the affiliate service. */
export function AffiliateSignInCard() {
  return (
    <div className="mx-auto max-w-sm px-4 py-12 text-center">
      <p className="text-xs font-bold uppercase tracking-wider text-indigo-700">Affiliate programme</p>
      <h1 className="mt-2 font-serif text-2xl text-ink">Sign in to your affiliate account</h1>
      <p className="mt-2 text-sm text-mute">
        Affiliates have a separate account from your reader, author and other services.
      </p>
      <div className="mt-6 flex flex-col gap-2">
        <Link to="/login/affiliate" className={btnClass + " bg-claret text-white"}>
          Affiliate sign in
        </Link>
        <Link to="/register/affiliate" className={btnClass}>
          Register as affiliate
        </Link>
      </div>
    </div>
  );
}

/** Shown when the signed-in account belongs to a different service. */
export function WrongAffiliateService({ service }: { service: string }) {
  return (
    <div className="mx-auto max-w-sm px-4 py-12 text-center">
      <p className="text-xs font-bold uppercase tracking-wider text-indigo-700">Affiliate programme</p>
      <h1 className="mt-2 font-serif text-2xl text-ink">This account is for {service}</h1>
      <p className="mt-2 text-sm text-mute">
        Sign out, then sign in with your affiliate account to open the affiliate dashboard.
      </p>
      <div className="mt-6 flex flex-col gap-2">
        <DashboardSignOutButton className="w-full" />
        <Link to="/login/affiliate" className={btnClass}>
          Affiliate sign in
        </Link>
      </div>
    </div>
  );
}

/**
 * Affiliate pages render a sign-in card or a wrong-service card when needed,
 * otherwise null. Call this before any other affiliate content.
 */
export function useAffiliateServiceGuard(): ReactElement | null {
  const { user, isPending } = useCurrentUserState();
  if (isPending) return null;
  if (!user) return <AffiliateSignInCard />;
  const service = serviceKeyFromAuthEmail(emailOf(user));
  if (service && service !== "affiliate") return <WrongAffiliateService service={service} />;
  return null;
}
