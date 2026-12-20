import { useEffect, useState } from "react";
import { AutoRotatingAd } from "@/components/ad-slot";
import { adSurfacesFn, rotatingAdsFn } from "@/lib/news/api-functions";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

const STAFF = new Set(["admin", "super_admin", "editor", "support", "accountant", "desk"]);

/**
 * Optional ad on user-facing dashboards (earn, author tools).
 * Never shown to admin / super_admin / other staff roles.
 * Never shows an empty Sponsored shell when no creatives exist.
 */
export function DashboardAd({ surface = "earn" as "earn" | "author" | "dashboard" }) {
  const { user } = useCurrentUserState();
  const [ok, setOk] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        const s = await adSurfacesFn();
        if (!s.adsEnabled) {
          setOk(false);
          return;
        }
        if (surface === "earn" && !s.earn) {
          setOk(false);
          return;
        }
        if (surface === "author" && !s.author) {
          setOk(false);
          return;
        }
        if (surface === "dashboard" && !s.dashboards) {
          setOk(false);
          return;
        }
        const role = (user as any)?.role || "";
        if (STAFF.has(role)) {
          setOk(false);
          return;
        }
        const net = await rotatingAdsFn({ data: { placement: "home" } }).catch(() => ({
          items: [],
        }));
        const items = ((net as any)?.items || []).filter(
          (i: any) => i && i.kind && i.kind !== "empty",
        );
        setOk(items.length > 0);
      } catch {
        setOk(false);
      }
    })();
  }, [surface, user]);

  if (!ok) return null;
  return (
    <div className="my-4 overflow-hidden rounded-lg border border-line bg-card/80">
      <AutoRotatingAd placement="home" slotIndex={3} className="px-2 py-2" />
    </div>
  );
}
