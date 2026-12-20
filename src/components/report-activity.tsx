/**
 * Sitewide “Report suspicious activity” control.
 * Anyone signed in can report scams, harassment, copied content, etc.
 * LedgerlinePress reviews and may block the account.
 */
import { useState } from "react";
import { submitSiteReportFn } from "@/lib/news/api-functions";
import { RequireAuthGate } from "@/components/require-auth-action";
import { btnClass, areaClass, inputClass } from "@/components/ui";

const REASONS = [
  { id: "scam", label: "Scam or fraud" },
  { id: "suspicious", label: "Suspicious activity" },
  { id: "harassment", label: "Harassment or threats" },
  { id: "impersonation", label: "Impersonation" },
  { id: "copied_content", label: "Copied from another website" },
  { id: "spam", label: "Spam" },
  { id: "other", label: "Other" },
];

type Props = {
  targetType: string;
  targetId?: string;
  targetUrl?: string;
  className?: string;
  label?: string;
};

export function ReportActivityButton({
  targetType,
  targetId,
  targetUrl,
  className = "",
  label = "Report",
}: Props) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("scam");
  const [details, setDetails] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <div className={className}>
      <button
        type="button"
        className="text-xs text-mute underline hover:text-claret"
        onClick={() => setOpen((v) => !v)}
      >
        {label}
      </button>
      {open ? (
        <RequireAuthGate
          fallback={
            <p className="mt-2 text-xs text-mute">Sign in to submit a report to LedgerlinePress.</p>
          }
        >
          <form
            className="mt-2 space-y-2 rounded-xl border border-line bg-white p-3 text-sm shadow-sm"
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              setMsg("");
              try {
                const res = await submitSiteReportFn({
                  data: {
                    targetType,
                    targetId,
                    targetUrl: targetUrl || (typeof window !== "undefined" ? window.location.href : ""),
                    reason,
                    details,
                  },
                });
                setMsg(res.message);
                setDetails("");
                setTimeout(() => setOpen(false), 2000);
              } catch (err) {
                setMsg(err instanceof Error ? err.message : "Could not submit report");
              } finally {
                setBusy(false);
              }
            }}
          >
            <p className="text-xs font-semibold text-ink">Report to LedgerlinePress</p>
            <select
              className={inputClass + " w-full text-xs"}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            >
              {REASONS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
            <textarea
              className={areaClass + " w-full text-xs"}
              rows={3}
              placeholder="Describe what happened. Include links if content was copied from another site."
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              required
            />
            <div className="flex gap-2">
              <button type="submit" disabled={busy} className={btnClass + " text-xs bg-claret text-white"}>
                {busy ? "Sending…" : "Submit report"}
              </button>
              <button type="button" className="text-xs text-mute underline" onClick={() => setOpen(false)}>
                Cancel
              </button>
            </div>
            {msg ? <p className="text-xs text-teal-800">{msg}</p> : null}
          </form>
        </RequireAuthGate>
      ) : null}
    </div>
  );
}
