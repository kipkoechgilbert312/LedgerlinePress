import { useEffect, useState } from "react";
import { getUpdateStatusFn, markCodeDeployedFn } from "@/lib/news/api-functions";
import { btnClass } from "@/components/ui";

/** Shows on Desk when package version differs from deployed stamp */
export function UpdateAvailableBanner() {
  const [st, setSt] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    void getUpdateStatusFn().then(setSt).catch(() => null);
  }, []);
  if (!st?.updateAvailable) return null;
  return (
    <div className="mb-4 rounded-xl border border-amber-400 bg-amber-50 px-4 py-3 text-sm text-amber-950">
      <p className="font-semibold">New update available</p>
      <p className="mt-1 text-xs">
        Package <strong>{st.packageVersion}</strong> · Deployed <strong>{st.deployedVersion}</strong>
        {st.updateNotes ? ` — ${st.updateNotes}` : ""}
      </p>
      <button
        type="button"
        className={btnClass + " mt-2"}
        disabled={busy}
        onClick={() => {
          setBusy(true);
          void markCodeDeployedFn({ data: { version: st.packageVersion } })
            .then(() => {
              setSt({ ...st, updateAvailable: false });
              setBusy(false);
            })
            .catch(() => setBusy(false));
        }}
      >
        Mark update applied
      </button>
      <p className="mt-1 text-[11px] opacity-80">
        Does not wipe data. Use Desk → System → Update website after deploying new code.
      </p>
    </div>
  );
}
