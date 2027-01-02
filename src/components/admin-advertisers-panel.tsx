import { useEffect, useState } from "react";
import { listAdvertisersFn, setAdvertiserFlagFn, setAdvertiserActivationFeeFn, getAdvertiserDepositFn, setAdvertiserDepositFn } from "@/lib/news/ad-campaigns";
import { adminListPlacementsFn, adminSavePlacementFn, adminEditorialQueueFn, adminMarkDeliveredFn } from "@/lib/news/ad-placements-admin";
import { PLACEMENT_KEYS, FULFILMENT_OPTIONS, priceLabel } from "@/lib/news/ad-placement-config";

export function AdvertisersPanel() {
  const [rows, setRows] = useState<any[]>([]);
  const [fees, setFees] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const [deposit, setDeposit] = useState("");
  const load = () => listAdvertisersFn().then((r: any) => setRows(r)).catch((e: any) => setMsg(e.message));
  useEffect(() => {
    void load();
    getAdvertiserDepositFn().then((r) => setDeposit(String(r.kes))).catch((e: any) => setMsg(e.message));
  }, []);

  const saveDeposit = () => {
    setMsg("");
    void setAdvertiserDepositFn({ data: { kes: Number(deposit) } })
      .then(() => setMsg("Deposit saved."))
      .catch((e: any) => setMsg(e.message));
  };

  const set = (userId: string, flag: "verified" | "suspended", value: boolean) =>
    void setAdvertiserFlagFn({ data: { userId, flag, value } }).then(load).catch((e: any) => setMsg(e.message));

  const saveFee = (userId: string, current: number) => {
    const raw = fees[userId] ?? String(Math.round(current / 100));
    setMsg("");
    void setAdvertiserActivationFeeFn({ data: { userId, kes: Number(raw) } })
      .then(() => {
        setFees((f) => ({ ...f, [userId]: "" }));
        return load();
      })
      .catch((e: any) => setMsg(e.message));
  };

  return (
    <section className="space-y-2 border border-line bg-card p-4 text-sm">
      <h3 className="font-serif text-xl">Advertisers</h3>
      <p className="text-mute">An advertiser is active once the email is verified or you approve the account. If a deposit is set, it must also be paid.</p>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2">
          Activation deposit for all advertisers (KSh)
          <input type="number" min={0} className="w-28 border border-line bg-paper px-2 py-1" value={deposit} onChange={(e) => setDeposit(e.target.value)} />
        </label>
        <button type="button" className="underline" disabled={deposit === ""} onClick={saveDeposit}>Save deposit</button>
      </div>
      <p className="text-mute">0 means email verification is enough. An amount set on one advertiser below overrides this; 0 there uses this one.</p>
      {!rows.length ? <p className="text-mute">No advertisers yet.</p> : null}
      {rows.map((r) => {
        const fee = Number(r.activation_fee_cents || 0);
        const feeState = r.activation_paid_at ? "deposit paid" : (fee || Number(deposit) * 100) > 0 ? `deposit due: KSh ${(fee || Number(deposit) * 100) / 100}` : "no deposit required";
        return (
          <div key={r.user_id} className="border-t border-line pt-2">
            <p>
              <strong>{r.business_name}</strong> · {r.account_type}
              {r.verified ? " · approved" : ""}
              {r.suspended ? " · SUSPENDED" : ""} · <span className="text-mute">{feeState} · wallet KSh {Number(r.wallet_cents || 0) / 100}</span>
            </p>
            <p className="text-mute">{r.contact_person} · {r.contact_email} · {r.contact_phone}</p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <button type="button" className="underline" onClick={() => set(r.user_id, "verified", !r.verified)}>
                {r.verified ? "Remove approval" : "Approve account"}
              </button>
              <button type="button" className="underline" onClick={() => window.confirm(`${r.suspended ? "Restore" : "Suspend"} ${r.business_name}?`) && set(r.user_id, "suspended", !r.suspended)}>
                {r.suspended ? "Restore" : "Suspend"}
              </button>
              <label className="flex items-center gap-2">
                Own deposit (KSh)
                <input
                  type="number"
                  min={0}
                  className="w-28 border border-line bg-paper px-2 py-1"
                  value={fees[r.user_id] ?? String(Math.round(fee / 100))}
                  onChange={(e) => setFees((f) => ({ ...f, [r.user_id]: e.target.value }))}
                />
              </label>
              <button type="button" className="underline" onClick={() => saveFee(r.user_id, fee)}>Set amount</button>
            </div>
          </div>
        );
      })}
      {msg ? <p className="text-claret">{msg}</p> : null}
    </section>
  );
}

type Draft = {
  id: string;
  name: string;
  icon: string;
  description: string;
  keys: string[];
  fulfilment: "auto" | "editorial";
  baseKes: string;
  perDayKes: string;
  minDays: string;
  maxDays: string;
  premium: boolean;
  enabled: boolean;
  sortOrder: string;
  features: string;
};

const blankDraft = (): Draft => ({
  id: "pl_",
  name: "",
  icon: "📢",
  description: "",
  keys: ["home"],
  fulfilment: "auto",
  baseKes: "0",
  perDayKes: "0",
  minDays: "1",
  maxDays: "30",
  premium: false,
  enabled: true,
  sortOrder: "100",
  features: "",
});

const draftFrom = (p: any): Draft => ({
  id: p.id,
  name: p.name,
  icon: p.icon || "📢",
  description: p.description || "",
  keys: p.placement_keys || [],
  fulfilment: p.fulfilment === "editorial" ? "editorial" : "auto",
  baseKes: String((p.base_price_cents || 0) / 100),
  perDayKes: String((p.price_per_day_cents || 0) / 100),
  minDays: String(p.min_days),
  maxDays: String(p.max_days),
  premium: !!p.premium,
  enabled: p.enabled !== false,
  sortOrder: String(p.sort_order ?? 100),
  features: (p.features || []).join("\n"),
});

/** Converts a form draft into the payload the server expects (prices in cents). */
function payloadFrom(d: Draft) {
  return {
    id: d.id.trim(),
    name: d.name.trim(),
    icon: d.icon.trim() || "📢",
    description: d.description.trim(),
    placementKeys: d.keys,
    fulfilment: d.fulfilment,
    basePriceCents: Math.round(Number(d.baseKes || 0) * 100),
    pricePerDayCents: Math.round(Number(d.perDayKes || 0) * 100),
    minDays: Number(d.minDays),
    maxDays: Number(d.maxDays),
    premium: d.premium,
    enabled: d.enabled,
    sortOrder: Number(d.sortOrder || 100),
    features: d.features.split("\n").map((f) => f.trim()).filter(Boolean),
  };
}

/** Placement management: every placement's place on the site, price, days and status, plus the editor queue. */
export function PlacementsPanel() {
  const [rows, setRows] = useState<any[]>([]);
  const [queue, setQueue] = useState<any[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [msg, setMsg] = useState("");
  const [urls, setUrls] = useState<Record<string, string>>({});

  const load = () => {
    adminListPlacementsFn()
      .then((r: any) => setRows(r.placements))
      .catch((e: any) => setMsg(e.message));
    adminEditorialQueueFn()
      .then((r: any) => setQueue(r))
      .catch(() => setQueue([]));
  };
  useEffect(() => {
    load();
  }, []);

  const save = (payload: any, done: string) => {
    setMsg("");
    adminSavePlacementFn({ data: payload })
      .then(() => {
        setMsg(done);
        setDraft(null);
        load();
      })
      .catch((e: any) => setMsg(e.message));
  };

  const keyLabel = (k: string) => PLACEMENT_KEYS.find((x) => x.key === k)?.label || k;

  return (
    <section className="space-y-3 border border-line bg-card p-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-serif text-xl">Ad placements</h3>
        <button type="button" className="underline" onClick={() => { setDraft(blankDraft()); setIsNew(true); setMsg(""); }}>+ Add placement</button>
      </div>
      <p className="text-mute">
        Prices here are what advertisers see on the New campaign page. A price change applies to new campaigns only. Campaigns already paid keep their price.
      </p>

      {draft ? (
        <div className="space-y-2 border border-line bg-paper p-3">
          <div className="grid gap-2 sm:grid-cols-2">
            <label>ID (pl_…)<input className="w-full border border-line bg-card px-2 py-1" disabled={!isNew} value={draft.id} onChange={(e) => setDraft({ ...draft, id: e.target.value })} /></label>
            <label>Name<input className="w-full border border-line bg-card px-2 py-1" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></label>
            <label>Icon<input className="w-full border border-line bg-card px-2 py-1" value={draft.icon} onChange={(e) => setDraft({ ...draft, icon: e.target.value })} /></label>
            <label>Sort order<input type="number" className="w-full border border-line bg-card px-2 py-1" value={draft.sortOrder} onChange={(e) => setDraft({ ...draft, sortOrder: e.target.value })} /></label>
            <label className="sm:col-span-2">Description<input className="w-full border border-line bg-card px-2 py-1" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} /></label>
            <label>Base price (KSh)<input type="number" min={0} className="w-full border border-line bg-card px-2 py-1" value={draft.baseKes} onChange={(e) => setDraft({ ...draft, baseKes: e.target.value })} /></label>
            <label>Price per day (KSh)<input type="number" min={0} className="w-full border border-line bg-card px-2 py-1" value={draft.perDayKes} onChange={(e) => setDraft({ ...draft, perDayKes: e.target.value })} /></label>
            <label>Minimum days<input type="number" min={1} className="w-full border border-line bg-card px-2 py-1" value={draft.minDays} onChange={(e) => setDraft({ ...draft, minDays: e.target.value })} /></label>
            <label>Maximum days<input type="number" min={1} className="w-full border border-line bg-card px-2 py-1" value={draft.maxDays} onChange={(e) => setDraft({ ...draft, maxDays: e.target.value })} /></label>
            <label className="sm:col-span-2">How it is delivered
              <select className="w-full border border-line bg-card px-2 py-1" value={draft.fulfilment} onChange={(e) => setDraft({ ...draft, fulfilment: e.target.value as "auto" | "editorial" })}>
                {FULFILMENT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </label>
            <fieldset className="sm:col-span-2">
              <legend>Shown on (tick every place)</legend>
              <div className="flex flex-wrap gap-3">
                {PLACEMENT_KEYS.map((k) => (
                  <label key={k.key} className="flex items-center gap-1">
                    <input type="checkbox" checked={draft.keys.includes(k.key)} onChange={(e) => setDraft({ ...draft, keys: e.target.checked ? [...draft.keys, k.key] : draft.keys.filter((x) => x !== k.key) })} />
                    {k.label}
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="sm:col-span-2">Features (one per line)<textarea rows={3} className="w-full border border-line bg-card px-2 py-1" value={draft.features} onChange={(e) => setDraft({ ...draft, features: e.target.value })} /></label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={draft.premium} onChange={(e) => setDraft({ ...draft, premium: e.target.checked })} />Premium badge</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={draft.enabled} onChange={(e) => setDraft({ ...draft, enabled: e.target.checked })} />Enabled (shown to advertisers)</label>
          </div>
          <div className="flex gap-3">
            <button type="button" className="underline" onClick={() => save(payloadFrom(draft), "Placement saved. Advertisers see the new price on their next visit.")}>Save placement</button>
            <button type="button" className="underline text-mute" onClick={() => setDraft(null)}>Cancel</button>
          </div>
        </div>
      ) : null}

      {rows.map((p) => (
        <div key={p.id} className="border-t border-line pt-2">
          <p>
            <span aria-hidden="true">{p.icon}</span> <strong>{p.name}</strong>{" "}
            <span className="text-mute">· {priceLabel(p)} · {p.min_days} to {p.max_days} days · {p.fulfilment === "editorial" ? "editor-delivered" : "served on site"}</span>
            {p.enabled ? "" : <span className="text-claret"> · disabled</span>}
          </p>
          <p className="text-mute">Shown on: {(p.placement_keys || []).map(keyLabel).join(", ") || "nowhere yet"}</p>
          <div className="mt-1 flex gap-3">
            <button type="button" className="underline" onClick={() => { setDraft(draftFrom(p)); setIsNew(false); setMsg(""); }}>Edit</button>
            <button type="button" className="underline" onClick={() => save({ ...payloadFrom(draftFrom(p)), enabled: !p.enabled }, p.enabled ? "Placement disabled." : "Placement enabled.")}>
              {p.enabled ? "Disable" : "Enable"}
            </button>
          </div>
        </div>
      ))}

      <div className="border-t border-line pt-3">
        <h4 className="font-semibold">Editor queue (paid sponsored articles and newsletters)</h4>
        {!queue.length ? <p className="text-mute">Nothing is waiting for delivery.</p> : null}
        {queue.map((q) => (
          <div key={q.id} className="mt-2 flex flex-wrap items-center gap-2 border-t border-line pt-2">
            <span><strong>{q.title}</strong> · {q.advertiser_name || "advertiser"} · {q.starts || "?"} to {q.ends || "?"} · {q.status === "delivered" ? "delivered" : "in production"}</span>
            {q.status === "in_production" ? (
              <>
                <input
                  className="w-64 border border-line bg-paper px-2 py-1"
                  placeholder="Published link (https://…)"
                  value={urls[q.id] || ""}
                  onChange={(e) => setUrls({ ...urls, [q.id]: e.target.value })}
                />
                <button
                  type="button"
                  className="underline"
                  onClick={() => adminMarkDeliveredFn({ data: { id: q.id, url: urls[q.id] || "" } }).then(() => { setMsg("Marked as delivered."); load(); }).catch((e: any) => setMsg(e.message))}
                >
                  Mark delivered
                </button>
              </>
            ) : (
              <a className="underline" href={q.delivery_url} target="_blank" rel="noreferrer">View link</a>
            )}
          </div>
        ))}
      </div>

      {msg ? <p className="text-claret">{msg}</p> : null}
    </section>
  );
}
