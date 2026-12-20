import { useEffect, useState } from "react";
import {
  listDetectedPaymentsFn,
  bulkApproveDetectedPaymentsFn,
  recordDetectedPaymentFn,
  listPaymentMethodsPublicFn,
  adminSavePaymentMethodFn,
  listActivityRewardRulesFn,
  adminSaveActivityRuleFn,
  getAdPolicyFn,
  adminSaveAdPolicyFn,
} from "@/lib/news/engagement-payments-rewards.server";
import { btnClass, inputClass } from "@/components/ui";

export function AdminPaymentsBulkPanel() {
  const [detected, setDetected] = useState<any[]>([]);
  const [methods, setMethods] = useState<any[]>([]);
  const [rules, setRules] = useState<any[]>([]);
  const [adPolicy, setAdPolicy] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [ref, setRef] = useState("");
  const [method, setMethod] = useState("bank");
  const [amount, setAmount] = useState("");
  const [orderId, setOrderId] = useState("");
  const [featureKey, setFeatureKey] = useState("");

  async function load() {
    setDetected((await listDetectedPaymentsFn().catch(() => [])) as any[]);
    const m = await listPaymentMethodsPublicFn();
    setMethods(m.methods || []);
    setRules((await listActivityRewardRulesFn().catch(() => [])) as any[]);
    setAdPolicy(await getAdPolicyFn().catch(() => null));
  }
  useEffect(() => {
    void load();
  }, []);

  return (
    <div className="space-y-10">
      <section>
        <h2 className="text-lg font-semibold">Detected payments → bulk approve</h2>
        <p className="text-xs text-mute mt-1">
          Only payments with a real external reference (bank ref, PayPal ID, M-Pesa receipt, tx hash) can be
          approved in bulk. The system does not guess.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className={btnClass}
            onClick={() =>
              void bulkApproveDetectedPaymentsFn({ data: { autoFulfill: true } }).then((r) => {
                setMsg(r.message);
                void load();
              })
            }
          >
            Approve all detected & fulfill
          </button>
        </div>
        {msg ? <p className="text-sm mt-2 text-teal-800">{msg}</p> : null}

        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <input className={inputClass} placeholder="External ref (required)" value={ref} onChange={(e) => setRef(e.target.value)} />
          <select className={inputClass} value={method} onChange={(e) => setMethod(e.target.value)}>
            {methods.map((m) => (
              <option key={m.code} value={m.code}>
                {m.label}
              </option>
            ))}
          </select>
          <input className={inputClass} placeholder="Amount (KES)" value={amount} onChange={(e) => setAmount(e.target.value)} />
          <input className={inputClass} placeholder="Order id (optional)" value={orderId} onChange={(e) => setOrderId(e.target.value)} />
          <input className={inputClass} placeholder="Feature key (optional)" value={featureKey} onChange={(e) => setFeatureKey(e.target.value)} />
          <button
            type="button"
            className={btnClass}
            onClick={() =>
              void recordDetectedPaymentFn({
                data: {
                  methodCode: method,
                  externalRef: ref,
                  amountCents: Math.round(Number(amount) * 100),
                  orderId,
                  featureKey,
                },
              })
                .then(() => {
                  setMsg("Payment recorded as detected");
                  setRef("");
                  void load();
                })
                .catch((e) => setMsg(e?.message || "Failed"))
            }
          >
            Record detected payment
          </button>
        </div>

        <ul className="mt-4 text-xs space-y-1 max-h-48 overflow-auto">
          {detected.map((d) => (
            <li key={d.id} className="border-b border-line py-1">
              {d.method_code} · {d.external_ref} · {(d.amount_cents / 100).toFixed(0)} · {d.status}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-semibold">Payment methods (Bybit, Cashia, …)</h2>
        <p className="text-xs text-mute">Enable methods, set daily limits; full methods auto-rotate off the primary list.</p>
        <div className="mt-2 space-y-1">
          {methods.map((m) => (
            <div key={m.code} className="flex flex-wrap items-center gap-2 text-xs border rounded-lg px-2 py-1">
              <input
                type="checkbox"
                checked={m.enabled !== false}
                onChange={(e) =>
                  void adminSavePaymentMethodFn({
                    data: { code: m.code, enabled: e.target.checked },
                  }).then(load)
                }
              />
              <span className="font-medium min-w-[7rem]">{m.label}</span>
              {m.is_full ? <span className="text-amber-700">FULL</span> : null}
              <input
                className={inputClass + " w-28"}
                type="number"
                placeholder="Daily limit KES"
                defaultValue={m.daily_limit_cents ? Math.round(m.daily_limit_cents / 100) : ""}
                onBlur={(e) =>
                  void adminSavePaymentMethodFn({
                    data: {
                      code: m.code,
                      dailyLimitCents: e.target.value ? Math.round(Number(e.target.value) * 100) : 0,
                    },
                  }).then(load)
                }
              />
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold">Activity rewards (earn for every action)</h2>
        <div className="mt-2 space-y-1">
          {rules.map((r) => (
            <div key={r.activity_key} className="flex flex-wrap gap-2 items-center text-xs border rounded px-2 py-1">
              <input
                type="checkbox"
                checked={r.enabled !== false}
                onChange={(e) =>
                  void adminSaveActivityRuleFn({
                    data: { activityKey: r.activity_key, enabled: e.target.checked },
                  }).then(load)
                }
              />
              <span className="min-w-[9rem] font-medium">{r.label}</span>
              <input
                className={inputClass + " w-24"}
                type="number"
                defaultValue={Math.round(Number(r.reward_cents || 0) / 100)}
                onBlur={(e) =>
                  void adminSaveActivityRuleFn({
                    data: {
                      activityKey: r.activity_key,
                      rewardCents: Math.round(Number(e.target.value) * 100),
                    },
                  }).then(load)
                }
              />
              <span>KES · cap {r.daily_cap}/day</span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold">Ads on every page</h2>
        {adPolicy ? (
          <div className="mt-2 flex flex-wrap gap-3 text-xs">
            {(
              [
                ["ads_enabled", "Ads master"],
                ["ads_on_homepage", "Homepage"],
                ["ads_on_articles", "Articles"],
                ["ads_on_jobs", "Jobs"],
                ["ads_sidebar", "Sidebar"],
                ["respect_premium_no_ads", "No ads for premium"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex items-center gap-1 border rounded px-2 py-1">
                <input
                  type="checkbox"
                  checked={!!adPolicy[key]}
                  onChange={(e) => {
                    const next = { ...adPolicy, [key]: e.target.checked };
                    setAdPolicy(next);
                    void adminSaveAdPolicyFn({
                      data: {
                        adsEnabled: next.ads_enabled,
                        adsOnHomepage: next.ads_on_homepage,
                        adsOnArticles: next.ads_on_articles,
                        adsOnJobs: next.ads_on_jobs,
                        adsSidebar: next.ads_sidebar,
                        respectPremiumNoAds: next.respect_premium_no_ads,
                        adsBetweenParagraphs: next.ads_between_paragraphs,
                      },
                    });
                  }}
                />
                {label}
              </label>
            ))}
          </div>
        ) : null}
      </section>
    </div>
  );
}
