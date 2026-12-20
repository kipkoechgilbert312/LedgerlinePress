import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  sellerMiniShopDashboardFn,
  sellerSaveProductFn,
  sellerSetTrackingFn,
  submitSellerVerificationFn,
  saveSellerPayoutFn,
  getMiniShopTermsFn,
} from "@/lib/news/minishop-complete-function";
import { SiteFrame } from "@/components/site-frame";
import { btnClass, inputClass } from "@/components/ui";

export const Route = createFileRoute("/market/seller")({
  component: SellerHub,
});

function SellerHub() {
  const [data, setData] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [tab, setTab] = useState<"overview" | "verify" | "products" | "orders" | "payout">("overview");
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [desc, setDesc] = useState("");
  const [disc, setDisc] = useState("0");
  const [deliveryMode, setDeliveryMode] = useState("free");
  const [deliveryFee, setDeliveryFee] = useState("0");
  const [deliveryNote, setDeliveryNote] = useState("We deliver countrywide");

  async function load() {
    setData(await sellerMiniShopDashboardFn().catch(() => null));
  }
  useEffect(() => {
    void load();
  }, []);

  const verified = !!data?.profile?.market_verified;
  const s = data?.stats || {};

  return (
    <SiteFrame>
      <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
        <div className="flex flex-wrap justify-between gap-2">
          <div>
            <h1 className="font-serif text-2xl text-claret">Seller dashboard</h1>
            <p className="text-xs text-mute">
              {data?.profile?.market_shop_name || "Your shop"} ·{" "}
              {verified ? (
                <span className="text-teal-800">Verified</span>
              ) : (
                <span className="text-amber-700">Verification required to list</span>
              )}
            </p>
          </div>
          <Link to="/market" className="text-sm underline">
            Mini shop
          </Link>
        </div>
        {msg ? <p className="text-sm text-teal-800">{msg}</p> : null}

        <div className="flex flex-wrap gap-1">
          {(["overview", "verify", "products", "orders", "payout"] as const).map((t) => (
            <button
              key={t}
              type="button"
              className={
                "rounded-full px-3 py-1 text-xs capitalize " +
                (tab === t ? "bg-claret text-white" : "bg-muted")
              }
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>

        {tab === "overview" ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              ["Products", s.products],
              ["Views", s.views],
              ["Clicks", s.clicks],
              ["Shares", s.shares],
            ].map(([k, v]) => (
              <div key={String(k)} className="rounded-xl border p-3">
                <p className="text-xs text-mute">{k}</p>
                <p className="text-2xl font-semibold tabular-nums">{v ?? 0}</p>
              </div>
            ))}
          </div>
        ) : null}

        {tab === "verify" ? (
          <section className="rounded-2xl border p-4 space-y-2 text-sm">
            <p className="text-xs text-mute">
              LedgerlinePress reviews business details, KRA PIN, registration, and ID when enabled.
            </p>
            <SellerVerifyForm onDone={(m) => { setMsg(m); void load(); }} />
          </section>
        ) : null}

        {tab === "products" ? (
          <section className="rounded-2xl border p-4 space-y-3">
            {!verified ? (
              <p className="text-sm text-amber-800">Complete verification before listing.</p>
            ) : (
              <>
                <input className={inputClass} placeholder="Product title" value={title} onChange={(e) => setTitle(e.target.value)} />
                <textarea className={inputClass + " min-h-[80px]"} placeholder="Description" value={desc} onChange={(e) => setDesc(e.target.value)} />
                <div className="grid grid-cols-2 gap-2">
                  <input className={inputClass} placeholder="Price (KES)" value={price} onChange={(e) => setPrice(e.target.value)} />
                  <input className={inputClass} placeholder="Discount %" value={disc} onChange={(e) => setDisc(e.target.value)} />
                </div>
                <select className={inputClass} value={deliveryMode} onChange={(e) => setDeliveryMode(e.target.value)}>
                  <option value="none">No delivery info</option>
                  <option value="free">Free delivery</option>
                  <option value="paid">Buyer pays delivery fee</option>
                  <option value="seller_arranged">Seller arranges</option>
                </select>
                {deliveryMode === "paid" ? (
                  <input className={inputClass} placeholder="Delivery fee (KES)" value={deliveryFee} onChange={(e) => setDeliveryFee(e.target.value)} />
                ) : null}
                <input className={inputClass} placeholder="Delivery note e.g. countrywide" value={deliveryNote} onChange={(e) => setDeliveryNote(e.target.value)} />
                <button
                  type="button"
                  className={btnClass}
                  onClick={() =>
                    void sellerSaveProductFn({
                      data: {
                        title,
                        description: desc,
                        priceCents: Math.round(Number(price) * 100) || 0,
                        discountPercent: Number(disc) || 0,
                        deliveryMode,
                        deliveryFeeCents: Math.round(Number(deliveryFee) * 100) || 0,
                        deliveryNote,
                        imagesJson: "[]",
                      },
                    })
                      .then(() => {
                        setMsg("Product saved");
                        setTitle("");
                        return load();
                      })
                      .catch((e) => setMsg(e?.message || "Failed"))
                  }
                >
                  Save product
                </button>
              </>
            )}
            <ul className="mt-4 text-sm space-y-1">
              {(data?.products || []).map((p: any) => (
                <li key={p.id} className="border-b py-1 flex justify-between gap-2">
                  <span>
                    {p.title} · {(p.price_cents / 100).toFixed(0)} KES
                    {p.discount_percent ? ` (−${p.discount_percent}%)` : ""}
                  </span>
                  <span className="text-xs text-mute">
                    {p.views}v · {p.clicks}c · {p.shares}s
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {tab === "orders" ? (
          <section className="rounded-2xl border p-4 space-y-3">
            {(data?.orders || []).map((o: any) => (
              <OrderShipCard key={o.id} order={o} onDone={() => { setMsg("Tracking saved"); void load(); }} />
            ))}
            {!data?.orders?.length ? <p className="text-xs text-mute">No orders yet.</p> : null}
          </section>
        ) : null}

        {tab === "payout" ? (
          <section className="rounded-2xl border p-4 space-y-2 text-sm">
            <p className="text-xs text-mute">
              Buyers pay LedgerlinePress. We credit your M-Pesa phone, till, or paybill after the platform fee — not a direct buyer-to-you checkout.
            </p>
            <PayoutForm
              profile={data?.profile}
              onDone={() => {
                setMsg("Payout details saved");
                void load();
              }}
            />
          </section>
        ) : null}
      </div>
    </SiteFrame>
  );
}

function SellerVerifyForm({ onDone }: { onDone: (m: string) => void }) {
  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [kra, setKra] = useState("");
  const [reg, setReg] = useState("");
  const [loc, setLoc] = useState("");
  const [phone, setPhone] = useState("");
  const [idFront, setIdFront] = useState("");
  return (
    <div className="space-y-2">
      <input className={inputClass} placeholder="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
      <input className={inputClass} placeholder="Business name" value={businessName} onChange={(e) => setBusinessName(e.target.value)} />
      <input className={inputClass} placeholder="KRA PIN" value={kra} onChange={(e) => setKra(e.target.value)} />
      <input className={inputClass} placeholder="Business registration number" value={reg} onChange={(e) => setReg(e.target.value)} />
      <input className={inputClass} placeholder="Business location" value={loc} onChange={(e) => setLoc(e.target.value)} />
      <input className={inputClass} placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
      <input className={inputClass} placeholder="ID document URL (front)" value={idFront} onChange={(e) => setIdFront(e.target.value)} />
      <button
        type="button"
        className={btnClass}
        onClick={() =>
          void submitSellerVerificationFn({
            data: {
              fullName,
              businessName,
              kraPin: kra,
              businessRegNo: reg,
              businessLocation: loc,
              phone,
              idFrontUrl: idFront,
            },
          })
            .then((r) => onDone(r.message))
            .catch((e) => onDone(e?.message || "Failed"))
        }
      >
        Submit verification
      </button>
    </div>
  );
}

function PayoutForm({ profile, onDone }: { profile: any; onDone: () => void }) {
  const [method, setMethod] = useState(profile?.market_pay_method || "mpesa_phone");
  const [phone, setPhone] = useState(profile?.market_pay_phone || "");
  const [till, setTill] = useState(profile?.market_pay_till || "");
  const [account, setAccount] = useState(profile?.market_pay_account || "");
  return (
    <div className="space-y-2">
      <select className={inputClass} value={method} onChange={(e) => setMethod(e.target.value)}>
        <option value="mpesa_phone">M-Pesa phone</option>
        <option value="till">Till number</option>
        <option value="paybill">Paybill</option>
      </select>
      <input className={inputClass} placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
      <input className={inputClass} placeholder="Till / Paybill" value={till} onChange={(e) => setTill(e.target.value)} />
      <input className={inputClass} placeholder="Account (paybill)" value={account} onChange={(e) => setAccount(e.target.value)} />
      <button
        type="button"
        className={btnClass}
        onClick={() =>
          void saveSellerPayoutFn({
            data: { method, phone, till, account, paybill: till },
          }).then(onDone)
        }
      >
        Save payout
      </button>
    </div>
  );
}

function OrderShipCard({ order, onDone }: { order: any; onDone: () => void }) {
  const [courier, setCourier] = useState("");
  const [cphone, setCphone] = useState("");
  const [driver, setDriver] = useState("");
  const [dphone, setDphone] = useState("");
  const [vehicle, setVehicle] = useState("");
  const [track, setTrack] = useState(order.tracking_number || "");
  return (
    <div className="border rounded-xl p-3 text-sm space-y-1">
      <p className="font-medium">
        {order.order_number} · {order.status} · {(order.total_cents / 100).toFixed(0)} KES
      </p>
      <p className="text-xs text-mute">
        Ship to {order.buyer_name} · {order.ship_address} · {order.buyer_phone}
      </p>
      {["preparing", "paid_held", "in_transit"].includes(order.status) ? (
        <div className="grid sm:grid-cols-2 gap-1 mt-2">
          <input className={inputClass} placeholder="Courier" value={courier} onChange={(e) => setCourier(e.target.value)} />
          <input className={inputClass} placeholder="Courier phone" value={cphone} onChange={(e) => setCphone(e.target.value)} />
          <input className={inputClass} placeholder="Driver" value={driver} onChange={(e) => setDriver(e.target.value)} />
          <input className={inputClass} placeholder="Driver phone" value={dphone} onChange={(e) => setDphone(e.target.value)} />
          <input className={inputClass} placeholder="Vehicle reg" value={vehicle} onChange={(e) => setVehicle(e.target.value)} />
          <input className={inputClass} placeholder="Tracking number" value={track} onChange={(e) => setTrack(e.target.value)} />
          <button
            type="button"
            className={btnClass}
            onClick={() =>
              void sellerSetTrackingFn({
                data: {
                  orderId: order.id,
                  courierName: courier,
                  courierPhone: cphone,
                  driverName: driver,
                  driverPhone: dphone,
                  vehicleReg: vehicle,
                  trackingNumber: track,
                  markInTransit: true,
                },
              }).then(onDone)
            }
          >
            Save tracking & notify buyer
          </button>
        </div>
      ) : null}
    </div>
  );
}
