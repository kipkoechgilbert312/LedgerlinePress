import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AdvertiserCampaigns } from "@/components/finance-operations";
import { SiteFrame } from "@/components/site-frame";
import { btnClass, inputClass } from "@/components/ui";
import { getHome } from "@/lib/news/api-functions";
import { getMyAdsFn, myAdActionFn, saveBusinessFn, submitMyAdFn, uploadAdImageFn } from "@/lib/news/ad-advertiser";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

export const Route = createFileRoute("/advertiser")({
  loader: async () => ({ chrome: (await getHome()).chrome }),
  head: () => ({ meta: [{ title: "Advertiser portal · Ledgerline" }] }),
  component: AdvertiserPortal,
});

const blank = { title: "", body: "", image: "", link: "", places: ["home"], starts: "", ends: "" };
const PLACES = ["home", "story", "jobs", "community", "polls"];

function AdvertiserPortal() {
  const { chrome } = Route.useLoaderData();
  const { user, isPending } = useCurrentUserState();
  const [biz, setBiz] = useState({ name: "", email: "", phone: "", type: "business", person: "", accept: false });
  const [registered, setRegistered] = useState(false);
  const [ads, setAds] = useState<any[]>([]);
  const [f, setF] = useState<any>(blank);
  const [msg, setMsg] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    const r: any = await getMyAdsFn();
    setAds(r.ads);
    setRegistered(Boolean(r.account?.terms_version));
    setNotice(r.account?.suspended ? "Your account is suspended. Your ads are not showing." : r.account?.verified ? "Verified advertiser" : "");
    if (r.account) setBiz({ name: r.account.business_name, email: r.account.contact_email || "", phone: r.account.contact_phone || "", type: r.account.account_type, person: r.account.contact_person, accept: Boolean(r.account.terms_version) });
  }
  useEffect(() => {
    if (user) void load().catch((e) => setMsg(e.message));
  }, [Boolean(user)]);

  async function run(action: () => Promise<unknown>, done: string) {
    try {
      await action();
      await load();
      setMsg(done);
    } catch (e: any) {
      setMsg(e.message);
    }
  }
  async function upload(file: File) {
    if (file.size > 2 * 1024 * 1024) return setMsg("Image must be 2 MB or smaller.");
    setMsg("Uploading…");
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Could not read the file."));
        reader.readAsDataURL(file);
      });
      const { url } = await uploadAdImageFn({ data: { base64: dataUrl.split(",")[1] || "" } });
      setF((current: any) => ({ ...current, image: url }));
      setMsg("Image attached. Save or submit to keep it.");
    } catch (e: any) {
      setMsg(e.message);
    }
  }
  const input = (value: string, set: (v: string) => void, label: string, type = "text") => (
    <label className="block text-sm">{label}
      <input className={inputClass} type={type} value={value} onChange={(e) => set(e.target.value)} />
    </label>
  );

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-2xl space-y-6 px-4 py-8">
        <h1 className="font-serif text-3xl">Advertiser portal</h1>
        {isPending ? <p>Loading…</p> : !user ? (
          <p className="text-sm">
            <Link to="/join" className="underline">Create an account</Link> or <Link to="/login" className="underline">sign in</Link>, then come back to this page.
          </p>
        ) : (
          <>
            <section className="space-y-2">
              <h2 className="font-semibold">1. Your business</h2>
              {notice ? <p role="status" className="text-sm font-semibold">{notice}</p> : null}
              <label className="block text-sm">Account type
                <select className={inputClass} value={biz.type} onChange={(e) => setBiz({ ...biz, type: e.target.value })}>
                  {["individual", "business", "agency", "nonprofit", "institution"].map((t) => <option key={t}>{t}</option>)}
                </select>
              </label>
              {input(biz.person, (person) => setBiz({ ...biz, person }), "Contact person")}
              {input(biz.name, (name) => setBiz({ ...biz, name }), "Business name")}
              {input(biz.email, (email) => setBiz({ ...biz, email }), "Email", "email")}
              {input(biz.phone, (phone) => setBiz({ ...biz, phone }), "Phone", "tel")}
              <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" checked={biz.accept} onChange={(e) => setBiz({ ...biz, accept: e.target.checked })} />
                <span>I accept the <a href="/terms" target="_blank" className="underline">terms</a> and <a href="/privacy" target="_blank" className="underline">privacy policy</a>.</span>
              </label>
              <button type="button" className={btnClass} onClick={() => void run(() => saveBusinessFn({ data: biz }), "Business saved.")}>
                {registered ? "Update details" : "Register as advertiser"}
              </button>
            </section>
            {registered ? (
              <section className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-5">
                {(() => {
                  const sum = (k: string) => ads.reduce((n, a) => n + Number(a[k] || 0), 0);
                  const views = sum("impressions");
                  return [
                    ["Views", views],
                    ["Clicks", sum("clicks")],
                    ["CTR", views ? `${((sum("clicks") / views) * 100).toFixed(2)}%` : "0%"],
                    ["Live", ads.filter((a) => a.status === "live").length],
                    ["Paid", `KSh ${(ads.filter((a) => a.paid).reduce((n, a) => n + a.price_cents, 0) / 100).toLocaleString()}`],
                  ].map(([label, value]) => (
                    <div key={label} className="border border-line bg-card p-2"><p className="text-mute">{label}</p><strong>{value}</strong></div>
                  ));
                })()}
              </section>
            ) : null}
            {registered ? (
              <section className="space-y-2">
                <h2 className="font-semibold">2. {f.id ? "Edit campaign" : "New campaign"}</h2>
                {input(f.title, (title) => setF({ ...f, title }), "Headline")}
                {input(f.body, (body) => setF({ ...f, body }), "Short text")}
                <label className="block text-sm">Image (JPG, PNG, WebP or GIF, up to 2 MB, at least 300×150)
                  <input className={inputClass} type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (file) void upload(file);
                  }} />
                </label>
                {f.image ? (
                  <div>
                    <img src={f.image} alt="Your advert preview" className="max-h-40" />
                    <button type="button" className="text-sm underline" onClick={() => setF({ ...f, image: "" })}>Remove image</button>
                  </div>
                ) : null}
                {input(f.link, (link) => setF({ ...f, link }), "Destination link (https://)")}
                {input(f.starts, (starts) => setF({ ...f, starts }), "Start date", "date")}
                {input(f.ends, (ends) => setF({ ...f, ends }), "End date", "date")}
                <div className="flex flex-wrap gap-3 text-sm">
                  {PLACES.map((p) => (
                    <label key={p} className="flex items-center gap-1">
                      <input type="checkbox" checked={f.places.includes(p)} onChange={(e) => setF({ ...f, places: e.target.checked ? [...f.places, p] : f.places.filter((x: string) => x !== p) })} />
                      {p}
                    </label>
                  ))}
                </div>
                <button type="button" className={btnClass} onClick={() => void run(async () => { await submitMyAdFn({ data: f }); setF(blank); }, "Sent for approval.")}>
                  Submit for approval
                </button>{" "}
                <button type="button" className="text-sm underline" onClick={() => void run(async () => { await submitMyAdFn({ data: { ...f, draft: true } }); setF(blank); }, "Draft saved.")}>
                  Save draft
                </button>
              </section>
            ) : null}
            {msg ? <p role="status" className="text-sm">{msg}</p> : null}
            {ads.map((a) => (
              <div key={a.id} className="border-t border-line pt-3 text-sm">
                <p><strong>{a.title}</strong> · {a.status === "pending" ? "waiting for approval" : a.status.replaceAll("_", " ")}</p>
                <p className="text-mute">{a.starts} to {a.ends} · {a.impressions} views · {a.clicks} clicks</p>
                {a.status === "rejected" && a.admin_notes ? <p>Reason: {a.admin_notes}</p> : null}
                {a.status === "live" || a.status === "paused_by_owner" ? (
                  <button type="button" className="underline" onClick={() => void run(() => myAdActionFn({ data: { id: a.id, action: a.status === "live" ? "pause" : "resume" } }), "Updated.")}>
                    {a.status === "live" ? "Pause" : "Resume"}
                  </button>
                ) : null}
                {a.status === "awaiting_payment" ? (
                  <p>
                    Amount due: KSh {(a.price_cents / 100).toLocaleString()}.{" "}
                    {a.payment_ref ? `Code ${a.payment_ref} is being checked. ` : ""}
                    <button type="button" className="underline" onClick={() => {
                      const ref = window.prompt("Pay using the M-Pesa details we sent you, then enter the confirmation code");
                      if (ref) void run(() => myAdActionFn({ data: { id: a.id, action: "pay", ref } }), "Payment code sent for checking.");
                    }}>Enter M-Pesa code</button>
                  </p>
                ) : null}
                {a.status === "draft" || a.status === "pending" || a.status === "rejected" ? (
                  <button type="button" className="underline" onClick={() => {
                    let places: string[] = [];
                    try { places = typeof a.placements === "string" ? JSON.parse(a.placements) : a.placements; } catch { /* choose again */ }
                    setF({ id: a.id, title: a.title, body: a.body, image: a.image_url, link: a.link_url, places, starts: a.starts || "", ends: a.ends || "" });
                  }}>Edit and resubmit</button>
                ) : null}
              </div>
            ))}
            <AdvertiserCampaigns />
          </>
        )}
      </div>
    </SiteFrame>
  );
}
