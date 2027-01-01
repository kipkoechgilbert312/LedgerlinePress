import { useEffect, useState } from "react";
import { getAdBillingFn, saveAdBillingFn } from "@/lib/news/ad-billing";
import { btnClass, inputClass } from "@/components/ui";

const NAMES: Record<string, string> = { cpm: "per 1,000 views", cpc: "per click", daily: "per day shown" };

export function AdBilling({ admin = false }: { admin?: boolean }) {
  const [data, setData] = useState<any>({ rate: null, ads: [] });
  const [model, setModel] = useState("cpm");
  const [kes, setKes] = useState("");
  const [msg, setMsg] = useState("");
  const load = () => getAdBillingFn().then((r: any) => {
    setData(r);
    if (r.rate) { setModel(r.rate.model); setKes(String(Number(r.rate.rate_cents) / 100)); }
  }).catch((e: any) => setMsg(e.message));
  useEffect(() => { void load(); }, []);
  const save = (d: any) => saveAdBillingFn({ data: d }).then(() => { setMsg("Saved."); return load(); }).catch((e: any) => setMsg(e.message));
  const now = data.rate ? `KES ${Number(data.rate.rate_cents) / 100} ${NAMES[data.rate.model]}` : "not set yet";
  return (
    <section className="space-y-2 rounded-xl border border-line bg-card p-4 text-sm">
      <h3 className="font-semibold">Wallet advert rate: {now}</h3>
      {admin ? (
        <>
          <select aria-label="Charging model" className={inputClass} value={model} onChange={(e) => setModel(e.target.value)}>
            {Object.entries(NAMES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <input aria-label="Rate in KES" placeholder="Rate in KES" type="number" className={inputClass} value={kes} onChange={(e) => setKes(e.target.value)} />
          <button type="button" className={btnClass} onClick={() => void save({ model, kes: Number(kes) })}>Save rate</button>
          {data.ads.map((a: any) => (
            <p key={a.id + a.wallet}>{a.title} → {a.name}{" "}
              {a.fin_campaign_id === a.wallet ? <b>linked</b> : <button type="button" className="underline" onClick={() => window.confirm("Bill this advert to the wallet budget? It goes live if awaiting payment.") && void save({ adId: a.id, wallet: a.wallet })}>Link</button>}
            </p>
          ))}
        </>
      ) : null}
      {msg ? <p role="status">{msg}</p> : null}
    </section>
  );
}
