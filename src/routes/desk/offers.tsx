import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  adminListServiceOffersFn,
  adminSaveDiscountFn,
  adminSaveCouponFn,
  adminSaveTrialFn,
  adminSaveFreeGrantFn,
  adminDeactivateOfferFn,
  adminUpsertCatalogPriceFn,
} from "@/lib/news/service-offers-function";
import { btnClass, inputClass } from "@/components/ui";

export const Route = createFileRoute("/desk/offers")({
  component: DeskOffersPage,
});

function DeskOffersPage() {
  const [catalog, setCatalog] = useState<any[]>([]);
  const [discounts, setDiscounts] = useState<any[]>([]);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [trials, setTrials] = useState<any[]>([]);
  const [freeGrants, setFreeGrants] = useState<any[]>([]);
  const [msg, setMsg] = useState("");

  // forms
  const [svc, setSvc] = useState("premium");
  const [dType, setDType] = useState<"percent" | "fixed" | "free">("percent");
  const [dVal, setDVal] = useState("20");
  const [dName, setDName] = useState("Launch offer");
  const [dEnd, setDEnd] = useState("");
  const [cCode, setCCode] = useState("");
  const [cType, setCType] = useState<"percent" | "fixed" | "free">("percent");
  const [cVal, setCVal] = useState("15");
  const [cSvc, setCSvc] = useState("");
  const [cEnd, setCEnd] = useState("");
  const [tDays, setTDays] = useState("7");
  const [tSvc, setTSvc] = useState("premium");
  const [fSvc, setFSvc] = useState("premium");
  const [fUser, setFUser] = useState("");
  const [fEnd, setFEnd] = useState("");

  async function reload() {
    const r = await adminListServiceOffersFn();
    setCatalog(r.catalog || []);
    setDiscounts(r.discounts || []);
    setCoupons(r.coupons || []);
    setTrials(r.trials || []);
    setFreeGrants(r.freeGrants || []);
    if (!svc && r.catalog?.[0]) setSvc(r.catalog[0].service_key);
  }

  useEffect(() => {
    void reload().catch(() => undefined);
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-10">
      <div className="flex flex-wrap justify-between gap-2">
        <div>
          <h1 className="font-serif text-2xl">Discounts, coupons &amp; trials</h1>
          <p className="text-sm text-mute">
            Admin-only: % or fixed discounts with end date, coupon codes, free trials, free access.
            Checkout shows original price struck through and the discounted amount.
          </p>
        </div>
        <Link to="/desk/features" className="text-sm text-teal-800 underline">Features</Link>
      </div>
      {msg ? <p className="text-sm text-green-800">{msg}</p> : null}

      <section>
        <h2 className="font-serif text-xl">Services catalog</h2>
        <ul className="mt-3 space-y-1 text-sm">
          {catalog.map((c) => (
            <li key={c.service_key} className="flex flex-wrap items-center gap-2 border-b border-line py-1">
              <span className="w-40 font-medium">{c.label}</span>
              <code className="text-xs text-mute">{c.service_key}</code>
              <input
                className={inputClass + " w-28"}
                type="number"
                defaultValue={Number(c.base_price_cents || 0) / 100}
                onBlur={(e) =>
                  void adminUpsertCatalogPriceFn({
                    data: {
                      serviceKey: c.service_key,
                      basePriceCents: Math.round(parseFloat(e.target.value || "0") * 100),
                    },
                  }).then(() => setMsg("Price updated"))
                }
              />
              <span className="text-xs text-mute">KES</span>
              {c.is_premium ? <span className="text-[10px] bg-amber-100 text-amber-900 px-1 rounded">premium</span> : null}
              {c.requires_deposit ? <span className="text-[10px] bg-slate-100 px-1 rounded">deposit</span> : null}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-line p-4 space-y-3">
        <h2 className="font-serif text-xl">New discount (period offer)</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          <select className={inputClass} value={svc} onChange={(e) => setSvc(e.target.value)}>
            {catalog.map((c) => (
              <option key={c.service_key} value={c.service_key}>{c.label}</option>
            ))}
          </select>
          <input className={inputClass} placeholder="Offer name" value={dName} onChange={(e) => setDName(e.target.value)} />
          <select className={inputClass} value={dType} onChange={(e) => setDType(e.target.value as any)}>
            <option value="percent">Percent off</option>
            <option value="fixed">Fixed KES off</option>
            <option value="free">Make free</option>
          </select>
          <input className={inputClass} type="number" value={dVal} onChange={(e) => setDVal(e.target.value)} placeholder={dType === "fixed" ? "KES" : "%"} disabled={dType === "free"} />
          <input className={inputClass} type="datetime-local" value={dEnd} onChange={(e) => setDEnd(e.target.value)} title="Ends at" />
        </div>
        <button
          type="button"
          className={btnClass}
          onClick={() =>
            void adminSaveDiscountFn({
              data: {
                serviceKey: svc,
                name: dName,
                discountType: dType,
                discountValue: dType === "fixed" ? Math.round(parseFloat(dVal || "0") * 100) : parseInt(dVal || "0", 10),
                endsAt: dEnd ? new Date(dEnd).toISOString() : null,
                active: true,
              },
            }).then(() => { setMsg("Discount saved"); return reload(); })
          }
        >
          Save discount
        </button>
        <ul className="text-sm space-y-1 max-h-40 overflow-y-auto">
          {discounts.filter((d) => d.active).map((d) => (
            <li key={d.id} className="flex justify-between gap-2">
              <span>
                {d.service_key}: {d.name || d.discount_type}{" "}
                {d.discount_type === "percent" ? `${d.discount_value}%` : d.discount_type === "free" ? "FREE" : `KSh ${d.discount_value / 100}`}
                {d.ends_at ? ` · until ${new Date(d.ends_at).toLocaleString()}` : ""}
              </span>
              <button type="button" className="text-xs underline" onClick={() => void adminDeactivateOfferFn({ data: { kind: "discount", id: d.id } }).then(() => reload())}>Off</button>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-line p-4 space-y-3">
        <h2 className="font-serif text-xl">Coupon codes</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          <input className={inputClass} placeholder="CODE" value={cCode} onChange={(e) => setCCode(e.target.value.toUpperCase())} />
          <select className={inputClass} value={cSvc} onChange={(e) => setCSvc(e.target.value)}>
            <option value="">Any service</option>
            {catalog.map((c) => (
              <option key={c.service_key} value={c.service_key}>{c.label}</option>
            ))}
          </select>
          <select className={inputClass} value={cType} onChange={(e) => setCType(e.target.value as any)}>
            <option value="percent">Percent</option>
            <option value="fixed">Fixed KES</option>
            <option value="free">Free</option>
          </select>
          <input className={inputClass} type="number" value={cVal} onChange={(e) => setCVal(e.target.value)} disabled={cType === "free"} />
          <input className={inputClass} type="datetime-local" value={cEnd} onChange={(e) => setCEnd(e.target.value)} />
        </div>
        <button
          type="button"
          className={btnClass}
          onClick={() =>
            void adminSaveCouponFn({
              data: {
                code: cCode,
                serviceKey: cSvc,
                discountType: cType,
                discountValue: cType === "fixed" ? Math.round(parseFloat(cVal || "0") * 100) : parseInt(cVal || "0", 10),
                endsAt: cEnd ? new Date(cEnd).toISOString() : null,
                name: cCode,
              },
            }).then((r) => { setMsg("Coupon " + r.code); return reload(); })
          }
        >
          Create coupon
        </button>
        <ul className="text-sm space-y-1 max-h-40 overflow-y-auto">
          {coupons.filter((c) => c.active).map((c) => (
            <li key={c.id} className="flex justify-between gap-2">
              <span>
                <strong>{c.code}</strong> · {c.service_key || "any"} · {c.discount_type} {c.discount_value}
                {c.ends_at ? ` · until ${new Date(c.ends_at).toLocaleDateString()}` : ""} · used {c.used_count}
              </span>
              <button type="button" className="text-xs underline" onClick={() => void adminDeactivateOfferFn({ data: { kind: "coupon", id: c.id } }).then(() => reload())}>Off</button>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-line p-4 space-y-3">
        <h2 className="font-serif text-xl">Trial period</h2>
        <div className="flex flex-wrap gap-2">
          <select className={inputClass} value={tSvc} onChange={(e) => setTSvc(e.target.value)}>
            {catalog.map((c) => (
              <option key={c.service_key} value={c.service_key}>{c.label}</option>
            ))}
          </select>
          <input className={inputClass + " w-24"} type="number" value={tDays} onChange={(e) => setTDays(e.target.value)} title="Days" />
          <button
            type="button"
            className={btnClass}
            onClick={() =>
              void adminSaveTrialFn({
                data: { serviceKey: tSvc, trialDays: parseInt(tDays || "7", 10), name: `${tDays}-day trial` },
              }).then(() => { setMsg("Trial offer saved"); return reload(); })
            }
          >
            Offer trial
          </button>
        </div>
        <ul className="text-sm space-y-1">
          {trials.filter((t) => t.active).map((t) => (
            <li key={t.id} className="flex justify-between">
              <span>{t.service_key}: {t.trial_days} days · started {t.started_count}</span>
              <button type="button" className="text-xs underline" onClick={() => void adminDeactivateOfferFn({ data: { kind: "trial", id: t.id } }).then(() => reload())}>Off</button>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-line p-4 space-y-3">
        <h2 className="font-serif text-xl">Free access grant</h2>
        <p className="text-xs text-mute">Leave user ID empty for sitewide free while active.</p>
        <div className="flex flex-wrap gap-2">
          <select className={inputClass} value={fSvc} onChange={(e) => setFSvc(e.target.value)}>
            {catalog.map((c) => (
              <option key={c.service_key} value={c.service_key}>{c.label}</option>
            ))}
          </select>
          <input className={inputClass} placeholder="User ID (optional)" value={fUser} onChange={(e) => setFUser(e.target.value)} />
          <input className={inputClass} type="datetime-local" value={fEnd} onChange={(e) => setFEnd(e.target.value)} />
          <button
            type="button"
            className={btnClass}
            onClick={() =>
              void adminSaveFreeGrantFn({
                data: {
                  serviceKey: fSvc,
                  userId: fUser || "",
                  name: "Complimentary access",
                  endsAt: fEnd ? new Date(fEnd).toISOString() : null,
                },
              }).then(() => { setMsg("Free grant saved"); return reload(); })
            }
          >
            Grant free
          </button>
        </div>
        <ul className="text-sm space-y-1">
          {freeGrants.filter((g) => g.active).map((g) => (
            <li key={g.id} className="flex justify-between">
              <span>{g.service_key} · {g.user_id || "everyone"}{g.ends_at ? ` · until ${new Date(g.ends_at).toLocaleDateString()}` : ""}</span>
              <button type="button" className="text-xs underline" onClick={() => void adminDeactivateOfferFn({ data: { kind: "free", id: g.id } }).then(() => reload())}>Off</button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
