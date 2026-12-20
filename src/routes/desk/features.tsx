import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  adminListFeatureRegistryFn,
  adminSaveFeatureRegistryFn,
  adminReorderNavFn,
  adminSaveFeatureTermsFn,
  adminSetFeaturePaymentFn,
  adminSaveAlertProviderFn,
  adminListPartnerFeedsFn,
  adminSavePartnerFeedFn,
  adminFetchPartnerFeedFn,
  processAlertQueueFn,
  processEmailOutboxFn,
  runAutoRenewFn,
} from "@/lib/news/phase2-completion-function";
import { listDailyRevenueSettingsFn, adminSetDailyRevenueSettingFn } from "@/lib/news/daily-revenue-function";
import { btnClass, inputClass, areaClass } from "@/components/ui";

export const Route = createFileRoute("/desk/features")({
  component: DeskFeaturesPage,
});

function DeskFeaturesPage() {
  const [features, setFeatures] = useState<any[]>([]);
  const [nav, setNav] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [daily, setDaily] = useState<any[]>([]);
  const [feeds, setFeeds] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [termKey, setTermKey] = useState("");
  const [termTitle, setTermTitle] = useState("");
  const [termSummary, setTermSummary] = useState("");
  const [feedName, setFeedName] = useState("");
  const [feedUrl, setFeedUrl] = useState("");

  async function reload() {
    const r = await adminListFeatureRegistryFn();
    setFeatures(r.features || []);
    setNav(r.nav || []);
    setPayments(r.payments || []);
    const d = await listDailyRevenueSettingsFn().catch(() => ({ settings: [] }));
    setDaily(d.settings || []);
    const f = await adminListPartnerFeedsFn().catch(() => ({ feeds: [] }));
    setFeeds(f.feeds || []);
  }

  useEffect(() => {
    void reload().catch(() => undefined);
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-serif text-2xl">Features control plane</h1>
          <p className="text-sm text-mute">Enable features, reorder nav, payment methods, daily revenue, partners, runners.</p>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          <Link to="/desk/offers" className="underline text-teal-800">Discounts & coupons</Link>
          <Link to="/desk/daily-revenue" className="underline text-teal-800">Daily revenue</Link>
          <Link to="/desk/polls" className="underline text-teal-800">Polls</Link>
        </div>
      </div>
      {msg ? <p className="text-sm text-green-800">{msg}</p> : null}

      <section>
        <h2 className="font-serif text-xl">Feature registry</h2>
        <ul className="mt-3 space-y-2">
          {features.map((f) => (
            <li key={f.key} className="flex flex-wrap items-center justify-between gap-2 rounded border border-line p-3 text-sm">
              <div>
                <strong>{f.label || f.key}</strong>
                <span className="text-mute"> · {f.href}</span>
              </div>
              <div className="flex gap-2">
                <button type="button" className={btnClass + " text-xs"} onClick={() => void adminSaveFeatureRegistryFn({ data: { key: f.key, enabled: !f.enabled } }).then(() => reload()).then(() => setMsg("Saved " + f.key))}>
                  {f.enabled ? "Disable" : "Enable"}
                </button>
                <button type="button" className={btnClass + " text-xs"} onClick={() => void adminSaveFeatureRegistryFn({ data: { key: f.key, navShow: !f.nav_show } }).then(() => reload())}>
                  Nav {f.nav_show ? "on" : "off"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="font-serif text-xl">Nav order</h2>
        <ul className="mt-3 space-y-1">
          {nav.map((n, i) => (
            <li key={n.id} className="flex items-center gap-2 text-sm">
              <span className="w-8 text-mute">{n.sort_order}</span>
              <span className="flex-1">{n.label} → {n.href}</span>
              <button type="button" className="text-xs underline" disabled={i === 0} onClick={() => {
                const items = nav.map((x: any, idx: number) => ({
                  id: x.id,
                  sortOrder: idx === i ? nav[i - 1].sort_order : idx === i - 1 ? n.sort_order : x.sort_order,
                }));
                void adminReorderNavFn({ data: { items } }).then(() => reload());
              }}>↑</button>
              <button type="button" className="text-xs underline" disabled={i === nav.length - 1} onClick={() => {
                const items = nav.map((x: any, idx: number) => ({
                  id: x.id,
                  sortOrder: idx === i ? nav[i + 1].sort_order : idx === i + 1 ? n.sort_order : x.sort_order,
                }));
                void adminReorderNavFn({ data: { items } }).then(() => reload());
              }}>↓</button>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="font-serif text-xl">Payment matrix</h2>
        <ul className="mt-3 space-y-1 text-sm">
          {payments.map((p) => (
            <li key={p.feature_key + p.method} className="flex justify-between border-b border-line py-1">
              <span>{p.feature_key} · {p.method}</span>
              <button type="button" className="underline" onClick={() => void adminSetFeaturePaymentFn({ data: { featureKey: p.feature_key, method: p.method, enabled: !p.enabled } }).then(() => reload())}>
                {p.enabled ? "On" : "Off"}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="font-serif text-xl">Daily revenue toggles</h2>
        <ul className="mt-3 space-y-2">
          {daily.map((s) => (
            <li key={s.feature_key} className="flex justify-between text-sm rounded border border-line p-2">
              <span>{s.label || s.feature_key}</span>
              <button type="button" className={btnClass + " text-xs"} onClick={() => void adminSetDailyRevenueSettingFn({ data: { featureKey: s.feature_key, enabled: !s.enabled } }).then(() => reload())}>
                {s.enabled ? "Disable" : "Enable"}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="font-serif text-xl">Feature terms</h2>
        <div className="mt-2 space-y-2">
          <input className={inputClass + " w-full"} placeholder="feature key" value={termKey} onChange={(e) => setTermKey(e.target.value)} />
          <input className={inputClass + " w-full"} placeholder="title" value={termTitle} onChange={(e) => setTermTitle(e.target.value)} />
          <textarea className={areaClass + " w-full"} rows={2} placeholder="summary" value={termSummary} onChange={(e) => setTermSummary(e.target.value)} />
          <button type="button" className={btnClass} onClick={() => void adminSaveFeatureTermsFn({ data: { featureKey: termKey, title: termTitle, summary: termSummary } }).then(() => setMsg("Terms saved"))}>Save terms</button>
        </div>
      </section>

      <section>
        <h2 className="font-serif text-xl">SMS / WhatsApp provider</h2>
        <p className="text-xs text-mute">Paste API URL + key. Process queue from runners below.</p>
        <button type="button" className={btnClass + " mt-2 text-sm"} onClick={() => void adminSaveAlertProviderFn({ data: { smsEnabled: true, whatsappEnabled: true } }).then(() => setMsg("Provider flags enabled — set URLs in DB/settings as needed"))}>
          Enable SMS + WhatsApp flags
        </button>
      </section>

      <section>
        <h2 className="font-serif text-xl">Partner feeds</h2>
        <div className="flex flex-wrap gap-2 mt-2">
          <input className={inputClass} placeholder="Name" value={feedName} onChange={(e) => setFeedName(e.target.value)} />
          <input className={inputClass + " min-w-[16rem]"} placeholder="Feed URL" value={feedUrl} onChange={(e) => setFeedUrl(e.target.value)} />
          <button type="button" className={btnClass} onClick={() => void adminSavePartnerFeedFn({ data: { name: feedName, feedUrl } }).then(() => reload())}>Add</button>
        </div>
        <ul className="mt-3 space-y-1 text-sm">
          {feeds.map((f) => (
            <li key={f.id} className="flex justify-between gap-2">
              <span>{f.name} · {f.last_status || "—"} · {f.item_count || 0} items</span>
              <button type="button" className="underline" onClick={() => void adminFetchPartnerFeedFn({ data: { id: f.id } }).then(() => reload())}>Fetch</button>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="font-serif text-xl">Runners</h2>
        <div className="flex flex-wrap gap-2 mt-2">
          <button type="button" className={btnClass} onClick={() => void processAlertQueueFn().then((r) => setMsg(`Alerts sent ${r.sent}/${r.processed}`))}>Process alert queue</button>
          <button type="button" className={btnClass} onClick={() => void processEmailOutboxFn().then((r) => setMsg(`Email processed ${r.processed}`))}>Process email outbox</button>
          <button type="button" className={btnClass} onClick={() => void runAutoRenewFn().then((r) => setMsg(`Auto-renew queued ${r.queued}`))}>Run auto-renew</button>
        </div>
      </section>
    </div>
  );
}
