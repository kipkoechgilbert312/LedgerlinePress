/**
 * Publisher Readiness Centre — local compliance audit only.
 * Never claims official AdSense/network approval.
 */
import { createFileRoute } from "@tanstack/react-router";
import {
  getPublisherReadinessFn,
  runPublisherReadinessFn,
  setPartnerApplicationStatusFn,
} from "@/lib/news/publisher-finance-function";
import { useState } from "react";
import { btnClass } from "@/components/ui";

export const Route = createFileRoute("/desk/publisher-readiness")({
  head: () => ({ meta: [{ title: "Publisher readiness · Desk" }, { name: "robots", content: "noindex" }] }),
  component: PublisherReadinessPage,
});

function PublisherReadinessPage() {
  const [report, setReport] = useState<Awaited<ReturnType<typeof runPublisherReadinessFn>> | null>(null);
  const [history, setHistory] = useState<Awaited<ReturnType<typeof getPublisherReadinessFn>> | null>(null);
  const [err, setErr] = useState("");
  const [note, setNote] = useState("");

  async function scan() {
    setErr("");
    try {
      const r = await runPublisherReadinessFn({ data: { partnerKey: "adsense" } });
      setReport(r);
      const h = await getPublisherReadinessFn();
      setHistory(h);
    } catch (e) {
      setErr((e as Error).message);
    }
  }

  async function setStatus(status: string) {
    try {
      const res = await setPartnerApplicationStatusFn({
        data: { partnerKey: "adsense", applicationStatus: status, note },
      });
      setErr(res.disclaimer);
      const h = await getPublisherReadinessFn();
      setHistory(h);
    } catch (e) {
      setErr((e as Error).message);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold">Publisher Readiness Centre</h1>
      <p className="mt-2 text-sm text-slate-600">
        Whole-site compliance checks for advertising partners. A high local score means Ledgerline is better prepared
        for review — it is <strong>not</strong> an official approval from Google or any network. Reviews can take days
        to weeks.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className={btnClass} onClick={() => void scan()}>
          Run scan
        </button>
      </div>
      {err && <p className="mt-3 text-sm text-amber-800">{err}</p>}
      {report && (
        <div className="mt-6">
          <p className="text-lg font-semibold">
            Local score: {report.score}% · pass {report.pass} · fail {report.fail} · warn/manual {report.warn}
          </p>
          <ul className="mt-4 space-y-2">
            {report.results.map((r) => (
              <li key={r.checkKey} className="rounded border border-slate-200 px-3 py-2 text-sm">
                <span
                  className={
                    r.status === "pass"
                      ? "text-green-700"
                      : r.status === "fail"
                        ? "text-red-700"
                        : "text-amber-700"
                  }
                >
                  [{r.status}]
                </span>{" "}
                <strong>{r.checkKey}</strong> — {r.detail}
                {r.evidenceUrl && (
                  <a className="ml-2 text-teal-800 underline" href={r.evidenceUrl} target="_blank" rel="noreferrer">
                    evidence
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="mt-8 rounded-xl border border-slate-200 p-4">
        <h2 className="font-semibold">Application workflow (internal only)</h2>
        <input
          className="mt-2 w-full rounded border px-2 py-1 text-sm"
          placeholder="Note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        <div className="mt-2 flex flex-wrap gap-2">
          {["not_applied", "pending", "approved", "rejected", "appealed"].map((s) => (
            <button key={s} type="button" className={btnClass} onClick={() => void setStatus(s)}>
              Mark {s}
            </button>
          ))}
        </div>
        {(history as any)?.partnerStatus && (
          <pre className="mt-3 overflow-auto rounded bg-slate-50 p-2 text-xs">
            {JSON.stringify((history as any).partnerStatus, null, 2)}
          </pre>
        )}
      </div>
    </div>
  );
}
