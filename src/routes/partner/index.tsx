import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  getPartnerTermsFn,
  submitPartnerAgreementFn,
  startPartnerDirectSubFn,
  savePublicPayDetailsFn,
} from "@/lib/news/partner-direct-function";
import { SiteFrame } from "@/components/site-frame";
import { btnClass, inputClass } from "@/components/ui";

export const Route = createFileRoute("/partner/")({
  component: PartnerPage,
});

const ACTIVITIES = ["tips", "jobs", "courses", "classifieds", "shop", "other"];

function PartnerPage() {
  const [meta, setMeta] = useState<any>(null);
  const [acts, setActs] = useState<string[]>([]);
  const [msg, setMsg] = useState("");
  const [agreementId, setAgreementId] = useState("");
  const [phone, setPhone] = useState("");
  const [till, setTill] = useState("");

  useEffect(() => {
    void getPartnerTermsFn().then(setMeta);
  }, []);

  function toggle(a: string) {
    setActs((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));
  }

  return (
    <SiteFrame>
      <div className="mx-auto max-w-2xl px-4 py-8 space-y-6">
        <h1 className="font-serif text-2xl text-claret">LedgerlinePress partner</h1>
        <p className="text-sm text-mute">
          By default all payments go through LedgerlinePress. Partners who pay the agreed fee and get approval may
          publish a personal till or phone as a LedgerlinePress partner on selected activities. Buyers still see caution terms.
        </p>
        {msg ? <p className="text-sm text-teal-800">{msg}</p> : null}

        <section className="rounded-2xl border p-4 text-sm">
          <h2 className="font-semibold">Partner fee</h2>
          <p>
            {(Number(meta?.partnerFeeCents || 0) / 100).toFixed(0)} KES · valid{" "}
            {meta?.validityDays || 30} days ·{" "}
            {meta?.requireApproval ? "requires LedgerlinePress approval" : "activates after payment"}
          </p>
        </section>

        <section className="rounded-2xl border p-4 space-y-2">
          <h2 className="font-semibold text-sm">1. Activities you want to run</h2>
          <div className="flex flex-wrap gap-2">
            {ACTIVITIES.map((a) => (
              <label key={a} className="text-xs flex items-center gap-1 border rounded-full px-3 py-1">
                <input type="checkbox" checked={acts.includes(a)} onChange={() => toggle(a)} />
                {a}
              </label>
            ))}
          </div>
          <button
            type="button"
            className={btnClass}
            onClick={() =>
              void submitPartnerAgreementFn({
                data: {
                  activities: acts,
                  termsVersion: String(meta?.terms?.version || "1"),
                },
              })
                .then((r) => {
                  setAgreementId(r.agreementId);
                  setMsg(r.message);
                })
                .catch((e) => setMsg(e?.message || "Failed"))
            }
          >
            Submit partner agreement
          </button>
          <details className="text-xs text-mute">
            <summary>Partner terms</summary>
            <pre className="whitespace-pre-wrap mt-1">{meta?.terms?.body_md}</pre>
          </details>
        </section>

        <section className="rounded-2xl border p-4 space-y-2">
          <h2 className="font-semibold text-sm">2. Pay partner subscription</h2>
          <button
            type="button"
            className={btnClass}
            onClick={() =>
              void startPartnerDirectSubFn({ data: { agreementId } })
                .then((r) =>
                  setMsg(
                    `Order ${r.subscriptionId}: pay ${(r.amountCents / 100).toFixed(0)} KES to LedgerlinePress (${r.featureKey})`,
                  ),
                )
                .catch((e) => setMsg(e?.message || "Failed"))
            }
          >
            Start payment
          </button>
        </section>

        <section className="rounded-2xl border p-4 space-y-2">
          <h2 className="font-semibold text-sm">3. Publish personal till/phone (after approval)</h2>
          <input className={inputClass} placeholder="M-Pesa phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <input className={inputClass} placeholder="Till number" value={till} onChange={(e) => setTill(e.target.value)} />
          <button
            type="button"
            className={btnClass}
            onClick={() =>
              void savePublicPayDetailsFn({
                data: { method: till ? "till" : "mpesa_phone", phone, till },
              })
                .then((r) => setMsg(r.message))
                .catch((e) => setMsg(e?.message || "Failed"))
            }
          >
            Publish public pay details
          </button>
        </section>

        <section className="rounded-2xl border p-4 text-xs">
          <h2 className="font-semibold text-sm">Buyer caution</h2>
          <pre className="whitespace-pre-wrap mt-1 text-mute">{meta?.buyerCautionMd}</pre>
        </section>
      </div>
    </SiteFrame>
  );
}
