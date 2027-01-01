import { AdBilling } from "@/components/ad-billing";
import { useEffect, useState } from "react";
import { confirmPaymentFn, listCampaignsFn, rejectCampaignFn, saveCampaignFn } from "@/lib/news/ad-campaigns";
import { adPlacements, adStage, reportFor } from "@/lib/news/ad-lifecycle";

const box = "w-full border border-line bg-paper p-2 text-sm";
const PLACES = ["all", "home", "story", "jobs", "community", "polls", "advertise"];
const blank = { advertiser: "", title: "", body: "", image: "", link: "", status: "pending", places: ["home"], price: 0, cap: 0, starts: "", ends: "" };

const toForm = (r: any) => {
  let places = ["all"];
  try {
    const p = typeof r.placements === "string" ? JSON.parse(r.placements) : r.placements;
    if (p?.length) places = p;
  } catch { /* keep everywhere */ }
  return { id: r.id, advertiser: r.advertiser_name, title: r.title, body: r.body, image: r.image_url, link: r.link_url,
    status: r.status, places, price: r.price_cents / 100, cap: r.max_impressions, starts: r.starts || "", ends: r.ends || "" };
};

export function AdCampaignsPanel() {
  const [rows, setRows] = useState<any[]>([]);
  const [f, setF] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const load = () => listCampaignsFn().then((r: any) => setRows(r)).catch((e: any) => setMsg(e.message));
  useEffect(() => { void load(); }, []);

  async function save(data: any) {
    try {
      await saveCampaignFn({ data });
      setF(null);
      setMsg("Saved.");
      await load();
    } catch (e: any) {
      setMsg(e.message);
    }
  }
  const field = (key: string, label: string, type = "text") => (
    <label className="block text-sm">{label}
      <input className={box} type={type} value={f[key]} onChange={(e) => setF({ ...f, [key]: type === "number" ? Number(e.target.value) : e.target.value })} />
    </label>
  );

  return (
    <section className="space-y-3 border border-line bg-card p-4">
      <h3 className="font-serif text-xl">Direct advertiser campaigns</h3>
      <AdBilling admin />
      {rows.map((r) => (
        <div key={r.id} className="border-t border-line pt-2 text-sm">
          <p><strong>{r.advertiser_name || "House"}</strong> · {r.title}{r.advertiser_user_id ? " · submitted by advertiser" : ""}</p>
          {r.image_url ? <img src={r.image_url} alt="" className="max-h-28" /> : null}
          <p className="text-mute">
            {adStage(r.status).label} · {r.starts || "now"} to {r.ends || "no end"} · {r.impressions}{r.max_impressions ? `/${r.max_impressions}` : ""} views · {r.clicks} clicks
            {r.impressions ? ` · ${((r.clicks / r.impressions) * 100).toFixed(2)}% CTR` : ""} · KSh {(r.price_cents / 100).toLocaleString()}
          </p>
          {r.advertiser_user_id ? (
            <p className="text-mute">
              Requested placement: {adPlacements(r.placements).join(", ") || "none"}
              {r.payment_ref ? ` · Payment ref ${r.payment_ref}` : ""}
            </p>
          ) : null}
          {adStage(r.status).key === "completed" ? (
            <p className="text-mute">Final report: {reportFor(r).views} views · {reportFor(r).clicks} clicks · {reportFor(r).ctr} click-through</p>
          ) : null}
          {r.status === "cancelled" ? null : (<>
          <button type="button" className="mr-3 underline" onClick={() => {
            const data = { ...toForm(r), status: r.status === "live" ? "paused" : "live" };
            if (r.status === "pending" && r.advertiser_user_id) {
              const price = window.prompt("Price in KSh (0 = free)", String(data.price));
              if (price === null || !(Number(price) >= 0)) return;
              data.price = Number(price);
            }
            void save(data);
          }}>
            {r.status === "live" ? "Pause" : r.status === "pending" ? "Approve" : "Go live"}
          </button>
          {r.status === "awaiting_payment" && r.payment_ref ? (
            <button type="button" className="mr-3 font-semibold underline" onClick={() => window.confirm(`Have you seen ${r.payment_ref} in your M-Pesa statement?`) && void confirmPaymentFn({ data: { id: r.id } }).then(load).catch((e: any) => setMsg(e.message))}>
              Confirm payment {r.payment_ref}
            </button>
          ) : null}
          {r.status === "pending" ? (
            <>
              <a className="mr-3 underline" href={r.link_url} target="_blank" rel="noopener noreferrer">Check link</a>
              <button type="button" className="mr-3 underline" onClick={() => {
                const reason = window.prompt("Reason for rejecting");
                if (reason) void rejectCampaignFn({ data: { id: r.id, reason } }).then(load).catch((e: any) => setMsg(e.message));
              }}>Reject</button>
            </>
          ) : null}
          <button type="button" className="underline" onClick={() => setF(toForm(r))}>Edit</button>
          </>)}
        </div>
      ))}
      <button type="button" className="border border-line px-3 py-2 text-sm font-semibold" onClick={() => setF({ ...blank })}>+ New campaign</button>
      {f ? (
        <div className="space-y-2 border-t border-line pt-3">
          {field("advertiser", "Advertiser")}
          {field("title", "Headline")}
          {field("body", "Short text")}
          {field("image", "Image link (https://)")}
          {field("link", "Destination link")}
          {field("starts", "Start date", "date")}
          {field("ends", "End date", "date")}
          {field("price", "Agreed price (KSh)", "number")}
          {field("cap", "Maximum views (0 = no limit)", "number")}
          <div className="flex flex-wrap gap-3 text-sm">
            {PLACES.map((p) => (
              <label key={p} className="flex items-center gap-1">
                <input type="checkbox" checked={f.places.includes(p)} onChange={(e) => setF({ ...f, places: e.target.checked ? [...f.places, p] : f.places.filter((x: string) => x !== p) })} />
                {p === "all" ? "everywhere" : p}
              </label>
            ))}
          </div>
          <select className={box} value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}>
            {["pending", "awaiting_payment", "paused_by_owner", "live", "paused", "rejected", "expired"].map((s) => <option key={s}>{s}</option>)}
          </select>
          <button type="button" className="border border-line px-3 py-2 text-sm font-semibold" onClick={() => void save(f)}>Save campaign</button>{" "}
          <button type="button" className="text-sm underline" onClick={() => setF(null)}>Cancel</button>
        </div>
      ) : null}
      {msg ? <p className="text-sm">{msg}</p> : null}
    </section>
  );
}
