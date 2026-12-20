import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { mySpaceFn, updateMySpaceFn, acceptSpaceTermsFn, saveServiceFn, deleteServiceFn, listSpaceCategoriesFn, } from "@/lib/news/spaces-function";
import type { ProviderService } from "@/lib/news/spaces-types";
import { getHome, getFeatureTermsFn } from "@/lib/news/api-functions";
import { areaClass, btnClass, btnLine, inputClass } from "@/components/ui";

export const Route = createFileRoute("/space-dashboard/")({
  loader: async () => {
    const [home, mine, categories, terms] = await Promise.all([
      getHome(),
      mySpaceFn().catch(() => null),
      listSpaceCategoriesFn(),
      getFeatureTermsFn({ data: { key: "spaces" } }).catch(() => ({ terms: null })),
    ]);
    return { chrome: home.chrome, mine, categories, terms: terms?.terms ?? null };
  },
  head: () => ({ meta: [{ title: "Space dashboard · Ledgerline" }, { name: "robots", content: "noindex" }] }),
  component: Dash,
});

function Dash() {
  const { chrome, mine, categories, terms } = Route.useLoaderData();
  const [tab, setTab] = useState<"overview" | "services" | "profile">("overview");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [editSvc, setEditSvc] = useState<Partial<ProviderService> | null>(null);
  if (!mine) {
    return (
      <SiteFrame chrome={chrome}>
        <div className="mx-auto max-w-lg px-4 py-16 text-center">
          <h1 className="text-xl font-semibold">No space yet</h1>
          <p className="mt-2 text-mute">Request a paid space or log in with the owner account.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/space-request" search={{} as any} className={btnClass}>Request a space</Link>
            <Link to="/login" className={btnLine}>Log in</Link>
          </div>
        </div>
      </SiteFrame>
    );
  }
  const { space, services, plan, stats, serviceCount, maxServices } = mine as any;
  const needsTerms = !space.termsAcceptedAt;

  async function acceptTerms() {
    setBusy(true);
    try { await acceptSpaceTermsFn(); window.location.reload(); }
    catch (e) { setNote(e instanceof Error ? e.message : "Failed"); }
    finally { setBusy(false); }
  }

  async function saveProfile(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setNote("");
    const fd = new FormData(e.currentTarget);
    try {
      await updateMySpaceFn({ data: {
        displayName: String(fd.get("displayName") || ""), tagline: String(fd.get("tagline") || ""),
        aboutMd: String(fd.get("aboutMd") || ""), city: String(fd.get("city") || ""),
        phone: String(fd.get("phone") || ""), email: String(fd.get("email") || ""),
        website: String(fd.get("website") || ""), logoUrl: String(fd.get("logoUrl") || ""),
        social: { whatsapp: String(fd.get("whatsapp") || ""), telegram: String(fd.get("telegram") || "") },
      }});
      setNote("Saved.");
    } catch (err) { setNote(err instanceof Error ? err.message : "Failed"); }
    finally { setBusy(false); }
  }

  async function saveService(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); if (!editSvc) return;
    setBusy(true); setNote("");
    const fd = new FormData(e.currentTarget);
    try {
      const res = await saveServiceFn({ data: {
        id: editSvc.id, title: String(fd.get("title") || ""), summary: String(fd.get("summary") || ""),
        bodyMd: String(fd.get("bodyMd") || ""), categoryId: String(fd.get("categoryId") || ""),
        priceCents: Math.round(Number(fd.get("price") || 0) * 100), priceLabel: String(fd.get("priceLabel") || ""),
        location: String(fd.get("location") || ""), coverUrl: String(fd.get("coverUrl") || ""),
        status: String(fd.get("status") || "draft"),
      }});
      setNote(res.status === "pending" ? "Saved — pending review." : "Saved.");
      setEditSvc(null); window.location.reload();
    } catch (err) { setNote(err instanceof Error ? err.message : "Failed"); }
    finally { setBusy(false); }
  }

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">{space.displayName}</h1>
            <p className="text-sm text-mute">Plan: {plan?.name || space.planKey} · {space.status}</p>
          </div>
          <Link to="/spaces/$spaceSlug" params={{ spaceSlug: space.slug }} className={btnLine}>Public page</Link>
        </div>
        {needsTerms ? (
          <div className="mt-6 rounded-xl border border-amber-300 bg-amber-50 p-4">
            <h2 className="font-semibold">Accept posting terms</h2>
            {terms ? <div className="mt-2 max-h-40 overflow-y-auto whitespace-pre-wrap text-sm">{String((terms as any).body_md || "")}</div> : null}
            <button type="button" className={btnClass + " mt-3"} disabled={busy} onClick={acceptTerms}>I accept</button>
          </div>
        ) : null}
        <div className="mt-6 flex gap-2 border-b border-line pb-2">
          {(["overview", "services", "profile"] as const).map((t) => (
            <button key={t} type="button" className={"rounded-lg px-3 py-1.5 text-sm capitalize " + (tab === t ? "bg-claret text-white" : "border border-line")} onClick={() => setTab(t)}>{t}</button>
          ))}
        </div>
        {note ? <p className="mt-3 text-sm text-green-800">{note}</p> : null}
        {tab === "overview" ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-line bg-card p-4"><div className="text-sm text-mute">Services</div><div className="text-2xl font-bold">{serviceCount}{maxServices > 0 ? ` / ${maxServices}` : ""}</div></div>
            {stats ? (
              <>
                <div className="rounded-xl border border-line bg-card p-4"><div className="text-sm text-mute">Views (30d)</div><div className="text-2xl font-bold">{stats.views30d}</div></div>
                <div className="rounded-xl border border-line bg-card p-4"><div className="text-sm text-mute">Clicks / enquiries</div><div className="text-2xl font-bold">{stats.clicks30d} / {stats.enquiries30d}</div></div>
              </>
            ) : null}
          </div>
        ) : null}
        {tab === "services" ? (
          <div className="mt-6">
            <button type="button" className={btnClass} disabled={needsTerms} onClick={() => setEditSvc({ title: "", status: "draft" })}>Add service</button>
            <ul className="mt-4 space-y-2">
              {services.map((s: any) => (
                <li key={s.id} className="flex justify-between gap-2 rounded-lg border border-line bg-card px-3 py-2">
                  <span><span className="font-medium">{s.title}</span> <span className="text-xs text-mute">{s.status}</span></span>
                  <span className="flex gap-2">
                    <button type="button" className={btnLine} onClick={() => setEditSvc(s)}>Edit</button>
                    <button type="button" className={btnLine} onClick={() => void deleteServiceFn({ data: s.id }).then(() => window.location.reload())}>Archive</button>
                  </span>
                </li>
              ))}
            </ul>
            {editSvc ? (
              <form onSubmit={saveService} className="mt-6 space-y-3 rounded-xl border border-line bg-card p-4">
                <input name="title" className={inputClass} required placeholder="Title" defaultValue={editSvc.title || ""} />
                <textarea name="summary" className={areaClass} rows={2} placeholder="Summary" defaultValue={editSvc.summary || ""} />
                <textarea name="bodyMd" className={areaClass} rows={5} placeholder="Description" defaultValue={editSvc.bodyMd || ""} />
                <div className="grid gap-2 sm:grid-cols-2">
                  <select name="categoryId" className={inputClass} defaultValue={editSvc.categoryId || ""}>
                    <option value="">Category</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                  <input name="price" type="number" step="0.01" className={inputClass} placeholder="Price" defaultValue={editSvc.priceCents ? editSvc.priceCents / 100 : ""} />
                  <input name="priceLabel" className={inputClass} placeholder="Price label" defaultValue={editSvc.priceLabel || ""} />
                  <input name="location" className={inputClass} placeholder="Location" defaultValue={editSvc.location || ""} />
                  <input name="coverUrl" className={inputClass} placeholder="Cover image URL" defaultValue={editSvc.coverUrl || ""} />
                  <select name="status" className={inputClass} defaultValue={editSvc.status || "draft"}>
                    <option value="draft">Draft</option>
                    <option value="live">Publish</option>
                  </select>
                </div>
                <div className="flex gap-2">
                  <button type="submit" className={btnClass} disabled={busy}>Save</button>
                  <button type="button" className={btnLine} onClick={() => setEditSvc(null)}>Cancel</button>
                </div>
              </form>
            ) : null}
          </div>
        ) : null}
        {tab === "profile" ? (
          <form onSubmit={saveProfile} className="mt-6 space-y-3 rounded-xl border border-line bg-card p-4">
            <input name="displayName" className={inputClass} required defaultValue={space.displayName} />
            <input name="tagline" className={inputClass} defaultValue={space.tagline} placeholder="Tagline" />
            <textarea name="aboutMd" className={areaClass} rows={4} defaultValue={space.aboutMd} />
            <div className="grid gap-2 sm:grid-cols-2">
              <input name="city" className={inputClass} defaultValue={space.city} placeholder="City" />
              <input name="phone" className={inputClass} defaultValue={space.phone} placeholder="Phone" />
              <input name="email" className={inputClass} defaultValue={space.email} placeholder="Email" />
              <input name="website" className={inputClass} defaultValue={space.website} placeholder="Website" />
              <input name="logoUrl" className={inputClass} defaultValue={space.logoUrl} placeholder="Logo URL" />
              <input name="whatsapp" className={inputClass} defaultValue={space.social.whatsapp || ""} placeholder="WhatsApp" />
              <input name="telegram" className={inputClass} defaultValue={space.social.telegram || ""} placeholder="Telegram" />
            </div>
            <button type="submit" className={btnClass} disabled={busy}>Save profile</button>
          </form>
        ) : null}
      </div>
    </SiteFrame>
  );
}
