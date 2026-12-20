import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  myVerificationStatusFn,
  submitVerificationRequestFn,
  markVerificationPaidFn,
  setMyAvatarStyleFn,
} from "@/lib/news/api-functions";
import { SiteFrame } from "@/components/site-frame";
import { ProfileAvatar } from "@/components/profile-avatar";
import { btnClass, inputClass, areaClass } from "@/components/ui";
import { RequireAuth, SignedIn, SignedOut, RedirectToSignIn } from "@/lib/auth/gates";

export const Route = createFileRoute("/verify-account")({
  component: VerifyAccountPage,
});

function VerifyAccountPage() {
  return (
    <SiteFrame>
      <RequireAuth>
        <VerifyForm />
      </RequireAuth>
    </SiteFrame>
  );
}

function VerifyForm() {
  const [status, setStatus] = useState<any>(null);
  const [fullName, setFullName] = useState("");
  const [idDoc, setIdDoc] = useState("");
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const s = await myVerificationStatusFn();
      setStatus(s);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Could not load status");
    }
  }

  useEffect(() => {
    void load();
  }, []);

  if (!status) {
    return <div className="mx-auto max-w-lg px-4 py-12 text-sm text-mute">Loading…</div>;
  }

  const fee = status.settings?.verificationFeeCents || 0;
  const feeLabel = (fee / 100).toFixed(0);

  return (
    <div className="mx-auto max-w-lg px-4 py-8 space-y-6">
      <div>
        <h1 className="font-serif text-2xl text-claret">LedgerlinePress verification</h1>
        <p className="mt-1 text-sm text-mute">
          Your elegant dashboard stays inactive until LedgerlinePress verifies your account.
          {fee > 0 ? ` A small fee of ${feeLabel} KES applies (set by LedgerlinePress).` : ""}
        </p>
      </div>

      <div className="flex items-center gap-4 rounded-2xl border border-line p-4">
        <ProfileAvatar
          src={status.avatarUrl}
          name={status.displayName}
          style={status.avatarStyle}
          size="lg"
          verified={status.verified}
        />
        <div>
          <p className="font-semibold">{status.displayName || status.handle || "Member"}</p>
          <p className="text-xs text-mute">
            {status.verified
              ? "Verified by LedgerlinePress"
              : status.dashboardActive
                ? "Dashboard active"
                : "Dashboard inactive — verification required"}
          </p>
          <div className="mt-2 flex gap-2 text-xs">
            <button
              type="button"
              className={`rounded-full border px-2 py-0.5 ${status.avatarStyle === "half" ? "border-claret text-claret" : ""}`}
              onClick={async () => {
                await setMyAvatarStyleFn({ data: { style: "half" } });
                void load();
              }}
            >
              Half photo
            </button>
            <button
              type="button"
              className={`rounded-full border px-2 py-0.5 ${status.avatarStyle === "full" ? "border-claret text-claret" : ""}`}
              onClick={async () => {
                await setMyAvatarStyleFn({ data: { style: "full" } });
                void load();
              }}
            >
              Full photo
            </button>
          </div>
        </div>
      </div>

      {status.verified ? (
        <div className="rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-900">
          You are verified. Your elegant dashboard is active.
          <div className="mt-2">
            <Link to="/account" className="text-claret underline">
              Open dashboard
            </Link>
          </div>
        </div>
      ) : null}

      {status.latestRequest?.status === "pending" ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm">
          <p className="font-semibold text-amber-900">Request pending review</p>
          <p className="mt-1 text-amber-800">
            Payment: {status.latestRequest.paymentStatus}
            {fee > 0 ? ` · ${feeLabel} KES` : ""}
          </p>
          {status.latestRequest.paymentStatus !== "paid" && fee > 0 ? (
            <button
              type="button"
              className={btnClass + " mt-3 bg-claret text-white"}
              onClick={async () => {
                try {
                  await markVerificationPaidFn({
                    data: {
                      requestId: status.latestRequest.id,
                      method: "platform",
                      ref: "manual-confirm",
                    },
                  });
                  setMsg("Payment recorded. Awaiting LedgerlinePress review.");
                  void load();
                } catch (e) {
                  setMsg(e instanceof Error ? e.message : "Payment failed");
                }
              }}
            >
              Confirm payment of {feeLabel} KES
            </button>
          ) : null}
        </div>
      ) : null}

      {!status.verified && status.latestRequest?.status !== "pending" ? (
        <form
          className="space-y-3 rounded-2xl border border-line p-4"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setMsg("");
            try {
              const res = await submitVerificationRequestFn({
                data: {
                  fullName,
                  idDocumentUrl: idDoc || undefined,
                  proofNote: note || undefined,
                },
              });
              setMsg(res.message);
              void load();
            } catch (err) {
              setMsg(err instanceof Error ? err.message : "Could not submit");
            } finally {
              setBusy(false);
            }
          }}
        >
          <h2 className="font-semibold text-sm">Apply for verification</h2>
          {status.settings?.verificationInstructionsMd ? (
            <p className="text-xs text-mute whitespace-pre-wrap">
              {status.settings.verificationInstructionsMd}
            </p>
          ) : (
            <p className="text-xs text-mute">
              Provide your legal name and optional ID document link. LedgerlinePress reviews every
              application. {fee > 0 ? `Fee: ${feeLabel} KES.` : "No fee currently."}
            </p>
          )}
          <div>
            <label className="text-xs font-semibold text-mute">Full name</label>
            <input
              className={inputClass + " mt-1 w-full"}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              maxLength={120}
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-mute">ID document URL (optional)</label>
            <input
              className={inputClass + " mt-1 w-full"}
              value={idDoc}
              onChange={(e) => setIdDoc(e.target.value)}
              placeholder="https://…"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-mute">Note</label>
            <textarea
              className={areaClass + " mt-1 w-full"}
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Anything that helps LedgerlinePress verify you"
            />
          </div>
          <button type="submit" disabled={busy} className={btnClass + " w-full bg-claret text-white"}>
            {busy ? "Submitting…" : fee > 0 ? `Submit & pay ${feeLabel} KES` : "Submit for review"}
          </button>
        </form>
      ) : null}

      {msg ? <p className="text-sm text-teal-800">{msg}</p> : null}
    </div>
  );
}
