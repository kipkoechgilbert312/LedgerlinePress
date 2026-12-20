import { createFileRoute } from "@tanstack/react-router";
import { controlPlaneDashboardFn, openControlIncidentFn, resolveControlIncidentFn } from "@/lib/news/control-plane-function";
import { useState } from "react";
import { btnClass, inputClass } from "@/components/ui";

export const Route = createFileRoute("/desk/control-plane")({
  head: () => ({ meta: [{ title: "Control plane · Desk" }, { name: "robots", content: "noindex" }] }),
  component: ControlPlanePage,
});

function ControlPlanePage() {
  const [data, setData] = useState<any>(null);
  const [title, setTitle] = useState("");
  const [domain, setDomain] = useState("seo");
  const [err, setErr] = useState("");

  async function load() {
    try {
      setData(await controlPlaneDashboardFn());
    } catch (e) {
      setErr((e as Error).message);
    }
  }

  async function openIncident() {
    try {
      await openControlIncidentFn({ data: { domain, title, severity: "medium" } });
      setTitle("");
      await load();
    } catch (e) {
      setErr((e as Error).message);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold">Quality &amp; Revenue Control Plane</h1>
      <p className="mt-2 text-sm text-slate-600">
        Cross-domain incidents across SEO, ads, finance, and growth. Prioritized issues, owners, evidence — not automatic partner approval or ranking guarantees.
      </p>
      <button type="button" className={btnClass + " mt-4"} onClick={() => void load()}>
        Refresh
      </button>
      {err && <p className="mt-2 text-sm text-red-700">{err}</p>}
      {data && (
        <div className="mt-6 space-y-4">
          <div className="grid gap-3 sm:grid-cols-3 text-sm">
            <div className="rounded border p-3">SEO gaps: <strong>{data.summary.seoGaps}</strong></div>
            <div className="rounded border p-3">Finance anomalies: <strong>{data.summary.finAnomalies}</strong></div>
            <div className="rounded border p-3">Publisher readiness: <strong>{data.summary.readinessScore}%</strong></div>
          </div>
          <ul className="space-y-2">
            {data.incidents.map((i) => (
              <li key={String(i.id)} className="rounded border px-3 py-2 text-sm">
                <strong>[{String(i.domain)}]</strong> {String(i.title)} · {String(i.status)} · {String(i.severity)}
                {String(i.status) !== "verified" && (
                  <button
                    type="button"
                    className={btnClass + " ml-2"}
                    onClick={() => void resolveControlIncidentFn({ data: { id: String(i.id), status: "resolved" } }).then(load)}
                  >
                    Resolve
                  </button>
                )}
              </li>
            ))}
          </ul>
          <p className="text-xs text-slate-500">{data.note}</p>
        </div>
      )}
      <div className="mt-8 flex flex-wrap gap-2">
        <select className={inputClass} value={domain} onChange={(e) => setDomain(e.target.value)}>
          <option value="seo">seo</option>
          <option value="ads">ads</option>
          <option value="finance">finance</option>
          <option value="growth">growth</option>
          <option value="system">system</option>
        </select>
        <input className={inputClass + " min-w-[12rem] flex-1"} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Incident title" />
        <button type="button" className={btnClass} onClick={() => void openIncident()}>
          Open incident
        </button>
      </div>
    </div>
  );
}
