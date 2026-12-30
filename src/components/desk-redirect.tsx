import { useEffect } from "react";

/**
 * Legacy desk addresses (for example /desk/franchises) open the matching panel inside the
 * desk shell instead of a stand-alone page. The desk reads this tab on load.
 */
export function RedirectToDeskTab({ tab }: { tab: string }) {
  useEffect(() => {
    try {
      sessionStorage.setItem("ll-desk-tab", tab);
    } catch {
      /* storage blocked: the desk still opens on Overview */
    }
    window.location.replace("/desk");
  }, [tab]);
  return <main className="p-6 text-sm text-slate-500">Opening the desk…</main>;
}
