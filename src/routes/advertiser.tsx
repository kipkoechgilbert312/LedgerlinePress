import { AdBilling } from "@/components/ad-billing";
import { AdNav, AdOverview } from "@/components/ad-dashboard";
import { AdRefunds } from "@/components/ad-refunds";
import { SupportThreads } from "@/components/support-threads";
import { EmailVerifyBanner } from "@/components/email-verify-banner";
import { AdDelivery } from "@/components/ad-delivery";
import { AdCreatives } from "@/components/ad-creatives";
import { listPackagesFn } from "@/lib/news/ad-packages";
import { AdInvoices } from "@/components/ad-invoices";
import { AdPayBox, AdPaymentHistory } from "@/components/ad-pay-box";
import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AdvertiserCampaigns } from "@/components/finance-operations";
import { AdvertiserShell } from "@/components/advertiser-shell";
import { btnClass, inputClass } from "@/components/ui";
import { getMyAdsFn, myAdActionFn, saveBusinessFn, submitMyAdFn, campaignOpFn, uploadAdImageFn } from "@/lib/news/ad-advertiser";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { adPlacements, adStage, reportFor } from "@/lib/news/ad-lifecycle";

/**
 * Advertiser dashboard. Signed-out visitors are sent to sign in, and the page
 * never shows the homepage. Advertisers can still open the homepage from the
 * "View homepage" link in the shell.
 */
export const Route = createFileRoute("/advertiser")({
  head: () => ({ meta: [{ title: "Advertiser dashboard · LedgerlinePress" }, { name: "robots", content: "noindex" }] }),
  component: AdvertiserPortal,
});

const TABS = [["overview", "Overview"], ["campaigns", "Campaigns"], ["create", "New campaign"], ["creatives", "Creatives"], ["analytics", "Analytics"], ["billing", "Billing"], ["support", "Support"], ["profile", "Business"]];
const blank = { title: "", body: "", image: "", link: "", places: ["home"], starts: "", ends: "" };
const PLACES = ["home", "story", "jobs", "community", "polls"];

function AdvertiserPortal() {
  const { user, isPending } = useCurrentUserState();
  const [biz, setBiz] = useState({ name: "", email: "", phone: "", type: "business", person: "", accept: false });
  const [registered, setRegistered] = useState(false);
  const [ads, setAds] = useState<any[]>([]);
  const [f, setF] = useState<any>(blank);
  const [msg, setMsg] = useState("");
  const [notice, setNotice] = useState("");
  const [tab, setTab] = useState("overview");
  const go = (key: string) => { window.location.hash = key; setTab(key); };
  const [packages, setPackages] = useState<any[]>([]);

  useEffect(() => {
    const read = () => {
      const key = window.location.hash.slice(1);
      setTab(TABS.some(([k]) => k === key) ? key : "overview");
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  // Not signed in: go to the advertiser sign-in page, never to the homepage.
  useEffect(() => {
    if (!isPending && !user) window.location.replace("/login/advertiser");
  }, [isPending, user]);

  async function load(keepForm = false) {
    const r: any = await getMyAdsFn();
    if (!r?.ads) throw new Error("We could not load your account. Refresh the page, or sign out and sign in again.");
    setAds(r.ads);
    setPackages((await listPackagesFn()).filter((p: any) => p.active));
    setRegistered(Boolean(r.account?.terms_version));
    setNotice(r.account?.suspended ? "Your account is suspended. Your ads are not showing." : r.account?.verified ? "Verified advertiser" : "");
    if (r.account && !keepForm) setBiz({ name: r.account.business_name, email: r.account.contact_email || "", phone: r.account.contact_phone || "", type: r.account.account_type, person: r.account.contact_person, accept: Boolean(r.account.terms_version) });
  }
  useEffect(() => {
    if (user) void load().catch((e) => setMsg(e.message));
  }, [Boolean(user)]);

  // Pick up admin approvals, rejections and package changes when the advertiser returns.
  useEffect(() => {
    if (!user) return;
    const refresh = () => { if (document.visibilityState === "visible") void load(true).catch(() => {}); };
    document.addEventListener("visibilitychange", refresh);
    return () => document.removeEventListener("visibilitychange", refresh);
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
  // Places come from the admin's active packages.
  const adminPlaces = [...new Set<string>(packages.flatMap((p: any) => adPlacements(p.places)))];
  const openPlaces = adminPlaces.length ? adminPlaces : PLACES;
  const countOf = (statuses: string[]) => ads.filter((a) => statuses.includes(a.status)).length;
  const stages: [string, number][] = [
    ["Submitted", countOf(["pending"])],
    ["Awaiting payment", countOf(["awaiting_payment"])],
    ["Active", countOf(["live"])],
    ["Paused", countOf(["paused_by_owner", "paused"])],
    ["Completed", countOf(["expired"])],
  ];

  return (
    <AdvertiserShell signedIn={Boolean(user)}>
      <div className="space-y-6">
        <header className="ad-head"><div><h1>{TABS.find(([k]) => k === tab)?.[1]}</h1><p>{biz.name || "Advertiser dashboard"}</p></div><a href="#create" className="ad-cta">+ New campaign</a></header>
        {isPending ? <p className="text-sm">Loading…</p> : !user ? (
          <p className="text-sm">Taking you to sign in. <a href="/login/advertiser" className="underline">Sign in</a></p>
        ) : (
          <div className="ad-layout">
            <AdNav tabs={TABS} tab={tab} />
            <div className="min-w-0 flex-1 space-y-6">
              {tab === "overview" && registered ? <AdOverview ads={ads} /> : null}
              {!registered && tab !== "profile" && tab !== "billing" ? (
                <p className="text-sm"><a href="#profile" className="underline">Register your business</a> to start advertising.</p>
              ) : null}
              {tab === "profile" ? (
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
              ) : null}
              {registered ? <EmailVerifyBanner /> : null}
              {tab === "overview" && registered ? (
                <>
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
                  <section className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-5">
                    {stages.map(([label, value]) => (
                      <div key={label} className="border border-line bg-card p-2"><p className="text-mute">{label}</p><strong>{value}</strong></div>
                    ))}
                  </section>
                  <p className="text-sm">
                    <a href="#create" className="underline">Create a campaign</a> · <a href="#campaigns" className="underline">Manage campaigns</a>
                  </p>
                </>
              ) : null}
              {tab === "create" && registered ? (
                <section className="space-y-2">
                  <h2 className="font-semibold">2. {f.id ? "Edit campaign" : "New campaign"}</h2>
                  <label className="block text-sm">Package
                    <select className={inputClass} value={f.packageId || ""} onChange={(e) => setF({ ...f, packageId: e.target.value })}>
                      <option value="">Custom (we quote a price)</option>
                      {packages.map((p) => (
                        <option key={p.id} value={p.id}>{p.name}: KSh {(p.price_cents / 100).toLocaleString()} for {p.days} days</option>
                      ))}
                    </select>
                  </label>
                  {f.packageId ? <p className="text-sm text-mute">The package sets where your ad shows and when it ends.</p> : null}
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
                  {f.packageId ? null : input(f.ends, (ends) => setF({ ...f, ends }), "End date", "date")}
                  <div className={f.packageId ? "hidden" : "flex flex-wrap gap-3 text-sm"}>
                    {openPlaces.map((p) => (
                      <label key={p} className="flex items-center gap-1">
                        <input type="checkbox" checked={f.places.includes(p)} onChange={(e) => setF({ ...f, places: e.target.checked ? [...f.places, p] : f.places.filter((x: string) => x !== p) })} />
                        {p}
                      </label>
                    ))}
                  </div>
                  <button type="button" className={btnClass} onClick={() => void run(async () => { await submitMyAdFn({ data: f }); setF(blank); go("campaigns"); }, "Sent for approval.")}>
                    Submit for approval
                  </button>{" "}
                  <button type="button" className="text-sm underline" onClick={() => void run(async () => { await submitMyAdFn({ data: { ...f, draft: true } }); setF(blank); go("campaigns"); }, "Draft saved.")}>
                    Save draft
                  </button>
                </section>
              ) : null}
              {msg ? <p role="status" className="text-sm">{msg}</p> : null}
              {tab === "campaigns" && !ads.length ? <p className="text-sm">No campaigns yet. <a href="#create" className="underline">Create one</a>.</p> : null}
              {(tab === "campaigns" ? ads : []).map((a) => {
                const stage = adStage(a.status);
                const placements = adPlacements(a.placements);
                return (
                  <div key={a.id} className="space-y-2 border-t border-line pt-3 text-sm">
                    <p><strong>{a.title}</strong> · <span className="font-semibold">{stage.label}</span></p>
                    <p className="text-mute">{stage.detail}</p>
                    <p className="text-mute">Placement: {placements.length ? placements.join(", ") : "not chosen"} · {a.starts} to {a.ends} · {a.impressions} views · {a.clicks} clicks</p>
                    {a.status === "rejected" && a.admin_notes ? <p>Reason: {a.admin_notes}</p> : null}
                    {stage.key === "completed" ? (() => {
                      const r = reportFor(a);
                      return (
                        <div className="border border-line bg-card p-3">
                          <p className="font-semibold">Final report</p>
                          <p>{r.views} views · {r.clicks} clicks · {r.ctr} click-through · {r.paidLabel}</p>
                        </div>
                      );
                    })() : null}
                    <div className="flex flex-wrap gap-3">
                      <button type="button" className="underline" onClick={() => void run(() => campaignOpFn({ data: { id: a.id, op: "duplicate" } }), "Copied as a draft. Add dates and submit it.")}>Duplicate</button>
                      {a.ends && ["live", "paused_by_owner", "expired"].includes(a.status) ? (
                        <button type="button" className="underline" onClick={() => {
                          const days = a.package_id ? "0" : window.prompt("Extend by how many days?", "7");
                          if (days === null || !window.confirm("Send an extension for approval? You pay after it is approved.")) return;
                          void run(() => campaignOpFn({ data: { id: a.id, op: "extend", days: Number(days) } }), "Extension sent for approval.");
                        }}>Extend</button>
                      ) : null}
                      {a.status !== "cancelled" ? (
                        <button type="button" className="underline" onClick={() => window.confirm(a.paid ? "Cancel this ad? It stops now and payment is not refunded automatically (you can request a refund under Billing)." : "Cancel this campaign?") && void run(() => campaignOpFn({ data: { id: a.id, op: "cancel" } }), "Campaign cancelled.")}>Cancel</button>
                      ) : null}
                    </div>
                    {a.status === "live" || a.status === "paused_by_owner" ? (
                      <button type="button" className="underline" onClick={() => void run(() => myAdActionFn({ data: { id: a.id, action: a.status === "live" ? "pause" : "resume" } }), "Updated.")}>
                        {a.status === "live" ? "Pause" : "Resume"}
                      </button>
                    ) : null}
                    {a.status === "awaiting_payment" ? <AdPayBox ad={a} onDone={() => load()} /> : null}
                    {a.status === "draft" || a.status === "pending" || a.status === "rejected" ? (
                      <button type="button" className="underline" onClick={() => {
                        go("create");
                        setF({ id: a.id, packageId: a.package_id, title: a.title, body: a.body, image: a.image_url, link: a.link_url, places: placements, starts: a.starts || "", ends: a.ends || "" });
                      }}>Edit and resubmit</button>
                    ) : null}
                  </div>
                );
              })}
              {tab === "support" ? <SupportThreads /> : null}
              {tab === "analytics" && registered ? <AdDelivery /> : null}
              {tab === "billing" ? (
                <>
                  <><AdBilling /><AdInvoices /><AdRefunds /></>
                  <AdPaymentHistory />
                  <AdvertiserCampaigns />
                </>
              ) : null}
              {tab === "creatives" && registered ? <AdCreatives onUse={(image) => { setF({ ...blank, image }); go("create"); }} /> : null}
            </div>
          </div>
        )}
      </div>
    </AdvertiserShell>
  );
}
