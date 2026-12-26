/**
 * Report suspicious activity — open to everyone. No account needed.
 * Signed-in reporters are linked to their account automatically; anyone else
 * can add an optional name and email so LedgerlinePress can follow up.
 */
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { submitSiteReportFn } from "@/lib/news/api-functions";
import { SiteFrame } from "@/components/site-frame";
import { btnClass, inputClass, areaClass } from "@/components/ui";

export const Route = createFileRoute("/report")({
  head: () => ({
    meta: [
      { title: "Report suspicious activity · LedgerlinePress" },
      {
        name: "description",
        content: "Report scams, impersonation, harassment or copied content on LedgerlinePress. No account needed.",
      },
    ],
  }),
  component: ReportPage,
});

function ReportPage() {
  return (
    <SiteFrame>
      <div className="mx-auto max-w-lg px-4 py-10">
        <h1 className="font-serif text-2xl text-claret">Report suspicious activity</h1>
        <p className="mt-2 text-sm text-mute">
          Anyone can report scams, impersonation, harassment, or content copied from another website.
          You do not need an account. LedgerlinePress reviews every report and may block accounts that break the rules.
        </p>
        <ReportForm />
        <section className="mt-10 rounded-xl border border-line bg-sand/40 p-4 text-sm text-mute">
          <h2 className="font-semibold text-ink">What we monitor</h2>
          <ul className="mt-2 list-inside list-disc space-y-1">
            <li>Requests for payment to get a job or shortlist</li>
            <li>Scam, fraud, and suspicious contact patterns</li>
            <li>Comments that identify posts as copied from another website</li>
            <li>Harassment, threats, and impersonation</li>
          </ul>
          <p className="mt-2">Automated checks flag matching comments for LedgerlinePress staff. Human review decides any block.</p>
        </section>
      </div>
    </SiteFrame>
  );
}

function ReportForm() {
  const [targetType, setTargetType] = useState("other");
  const [targetId, setTargetId] = useState("");
  const [targetUrl, setTargetUrl] = useState("");
  const [reason, setReason] = useState("scam");
  const [details, setDetails] = useState("");
  const [reporterName, setReporterName] = useState("");
  const [reporterEmail, setReporterEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [isError, setIsError] = useState(false);
  const [busy, setBusy] = useState(false);

  return (
    <form
      className="mt-6 space-y-3 rounded-2xl border border-line p-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setMsg("");
        setIsError(false);
        try {
          const res = await submitSiteReportFn({
            data: { targetType, targetId, targetUrl, reason, details, reporterName, reporterEmail },
          });
          setMsg(res.message);
          setDetails("");
        } catch (err) {
          setIsError(true);
          setMsg(err instanceof Error ? err.message : "Could not submit the report. Please try again.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <div>
        <label className="text-xs font-semibold text-mute">What are you reporting?</label>
        <select className={inputClass + " mt-1 w-full"} value={targetType} onChange={(e) => setTargetType(e.target.value)}>
          <option value="user">A member / account</option>
          <option value="post">A post or story</option>
          <option value="comment">A comment</option>
          <option value="profile">A HeartBridge profile</option>
          <option value="job">A job listing</option>
          <option value="other">Something else</option>
        </select>
      </div>
      <div>
        <label className="text-xs font-semibold text-mute">Page URL (if known)</label>
        <input className={inputClass + " mt-1 w-full"} value={targetUrl} onChange={(e) => setTargetUrl(e.target.value)} placeholder="https://…" />
      </div>
      <div>
        <label className="text-xs font-semibold text-mute">ID or username (optional)</label>
        <input className={inputClass + " mt-1 w-full"} value={targetId} onChange={(e) => setTargetId(e.target.value)} />
      </div>
      <div>
        <label className="text-xs font-semibold text-mute">Reason</label>
        <select className={inputClass + " mt-1 w-full"} value={reason} onChange={(e) => setReason(e.target.value)}>
          <option value="scam">Scam or fraud</option>
          <option value="suspicious">Suspicious activity</option>
          <option value="harassment">Harassment or threats</option>
          <option value="impersonation">Impersonation</option>
          <option value="copied_content">Copied from another website</option>
          <option value="spam">Spam</option>
          <option value="other">Other</option>
        </select>
      </div>
      <div>
        <label className="text-xs font-semibold text-mute">Details</label>
        <textarea
          className={areaClass + " mt-1 w-full"}
          rows={5}
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          required
          placeholder="Explain what happened. If content was copied, include the original source URL."
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="text-xs font-semibold text-mute">Your name (optional)</label>
          <input className={inputClass + " mt-1 w-full"} value={reporterName} onChange={(e) => setReporterName(e.target.value)} autoComplete="name" />
        </div>
        <div>
          <label className="text-xs font-semibold text-mute">Your email (optional, for follow-up)</label>
          <input
            className={inputClass + " mt-1 w-full"}
            type="email"
            value={reporterEmail}
            onChange={(e) => setReporterEmail(e.target.value)}
            autoComplete="email"
          />
        </div>
      </div>
      <button type="submit" disabled={busy} className={btnClass + " w-full bg-claret text-white"}>
        {busy ? "Submitting…" : "Submit to LedgerlinePress"}
      </button>
      {msg ? <p className={"text-sm " + (isError ? "text-red-800" : "text-teal-800")}>{msg}</p> : null}
    </form>
  );
}
