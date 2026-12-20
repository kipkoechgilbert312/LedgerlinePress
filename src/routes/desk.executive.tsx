/**
 * Executive command centre (feature 39)
 */
import { createFileRoute } from "@tanstack/react-router";
import { executiveCommandCentreFn } from "@/lib/news/publisher-finance-function";
import { useState } from "react";
import { btnClass } from "@/components/ui";

export const Route = createFileRoute("/desk/executive")({
  head: () => ({ meta: [{ title: "Executive command · Desk" }, { name: "robots", content: "noindex" }] }),
  component: ExecutivePage,
});

function ExecutivePage() {
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState("");

  async function load() {
    try {
      setData(await executiveCommandCentreFn());
    } catch (e) {
      setErr((e as Error).message);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold">Executive command centre</h1>
      <p className="mt-2 text-sm text-slate-600">Revenue, disputes, anomalies, publisher readiness — operational view.</p>
      <button type="button" className={btnClass + " mt-4"} onClick={() => void load()}>
        Load metrics
      </button>
      {err && <p className="mt-2 text-sm text-red-700">{err}</p>}
      {data && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border p-4">
            <div className="text-sm text-slate-500">Revenue today (KES)</div>
            <div className="text-2xl font-bold">{(data.revenueToday / 100).toLocaleString()}</div>
          </div>
          <div className="rounded-xl border p-4">
            <div className="text-sm text-slate-500">Open disputes</div>
            <div className="text-2xl font-bold">{data.openDisputes}</div>
          </div>
          <div className="rounded-xl border p-4">
            <div className="text-sm text-slate-500">Open financial anomalies</div>
            <div className="text-2xl font-bold">{data.anomalies}</div>
          </div>
          <div className="rounded-xl border p-4">
            <div className="text-sm text-slate-500">Publisher readiness score</div>
            <div className="text-2xl font-bold">{data.readinessScore}%</div>
          </div>
          <p className="sm:col-span-2 text-xs text-slate-500">{data.disclaimer}</p>
        </div>
      )}
    </div>
  );
}
