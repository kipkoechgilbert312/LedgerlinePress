import { useEffect, useState } from "react";
import { siteControlsPublicFn } from "@/lib/news/api-functions";

/** Banner when a dashboard is view-only */
export function DashboardLockBanner({ dashboardKey }: { dashboardKey: string }) {
  const [locked, setLocked] = useState(false);
  useEffect(() => {
    void siteControlsPublicFn()
      .then((c) => {
        if (c.allDashboardsDisabled) setLocked(true);
        else if ((c.disabledDashboards || []).map((k) => k.toLowerCase()).includes(dashboardKey.toLowerCase()))
          setLocked(true);
      })
      .catch(() => null);
  }, [dashboardKey]);
  if (!locked) return null;
  return (
    <div className="mb-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
      This dashboard is <strong>view-only</strong>. LedgerlinePress has disabled actions here. You can browse but not
      submit changes.
    </div>
  );
}
