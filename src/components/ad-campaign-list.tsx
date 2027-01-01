import { useMemo, useState } from "react";
import { campaignOpFn, myAdActionFn } from "@/lib/news/ad-advertiser";
import { adPlacements, adStage, reportFor } from "@/lib/news/ad-lifecycle";
import { AdPayBox } from "@/components/ad-pay-box";
import { inputClass, btnClass } from "@/components/ui";
import { errText, money, ctrOf } from "@/components/ad-dashboard";
import type { CampaignDraft } from "@/components/ad-campaign-form";

/** Filter groups: each label maps to the database statuses it covers. */
const GROUPS: [string, string[]][] = [
  ["Draft", ["draft"]],
  ["Submitted", ["pending"]],
  ["Awaiting payment", ["awaiting_payment"]],
  ["Active", ["live"]],
  ["Paused", ["paused_by_owner", "paused"]],
  ["Completed", ["expired"]],
  ["Rejected", ["rejected"]],
  ["Cancelled", ["cancelled"]],
];

export function AdCampaignList({
  ads,
  onNew,
  onPrefill,
  onChanged,
}: {
  ads: any[];
  onNew: () => void;
  onPrefill: (d: CampaignDraft) => void;
  onChanged: (message: string) => Promise<void> | void;
}) {
  const [status, setStatus] = useState("all");
  const [placement, setPlacement] = useState("all");
  const [query, setQuery] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const placementKeys = useMemo(() => [...new Set(ads.flatMap((a) => adPlacements(a.placements)))].sort(), [ads]);

  const rows = ads.filter((a) => {
    if (status !== "all" && !(GROUPS.find(([label]) => label === status)?.[1] || []).includes(a.status)) return false;
    if (placement !== "all" && !adPlacements(a.placements).includes(placement)) return false;
    const q = query.trim().toLowerCase();
    if (q && !`${a.title} ${a.body || ""}`.toLowerCase().includes(q)) return false;
    return true;
  });

  async function act(action: () => Promise<unknown>, done: string) {
    setBusy(true);
    setMsg("");
    try {
      await action();
      setMsg(done);
      await onChanged(done);
    } catch (e) {
      setMsg(errText(e));
    } finally {
      setBusy(false);
    }
  }

  const draftFrom = (a: any): CampaignDraft => ({
    businessName: a.advertiser_name || "",
    title: a.title,
    body: a.body || "",
    image: a.image_url || "",
    link: a.link_url || "",
    placementKeys: adPlacements(a.placements),
    starts: a.starts || undefined,
    ends: a.ends || undefined,
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm">
          <span className="mb-1 block text-mute">Status</span>
          <select aria-label="Status" className={inputClass + " h-9 w-auto text-sm"} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">All statuses</option>
            {GROUPS.map(([label]) => <option key={label} value={label}>{label}</option>)}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-mute">Placement</span>
          <select aria-label="Placement" className={inputClass + " h-9 w-auto text-sm"} value={placement} onChange={(e) => setPlacement(e.target.value)}>
            <option value="all">All placements</option>
            {placementKeys.map((k) => <option key={k} value={k}>{k}</option>)}
          </select>
        </label>
        <label className="min-w-0 flex-1 text-sm">
          <span className="mb-1 block text-mute">Search</span>
          <input aria-label="Search campaigns" className={inputClass + " h-9 w-full text-sm"} placeholder="Search by headline" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <button type="button" className={btnClass + " h-9 text-sm"} onClick={onNew}>+ New campaign</button>
      </div>

      {msg ? <p role="status" className="text-sm text-ink">{msg}</p> : null}

      {!ads.length ? (
        <div className="rounded-xl border border-dashed border-line px-4 py-10 text-center text-sm text-mute">
          No campaigns yet. <button type="button" className="underline" onClick={onNew}>Create your first campaign</button>.
        </div>
      ) : null}
      {ads.length > 0 && !rows.length ? <p className="text-sm text-mute">No campaigns match these filters.</p> : null}

      {rows.map((a) => {
        const stage = adStage(a.status);
        const places = adPlacements(a.placements);
        return (
          <article key={a.id} className="space-y-3 rounded-xl border border-line bg-card p-4 text-sm">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-ink">{a.title}</p>
                <p className="text-xs text-mute">{places.length ? places.join(", ") : "Placement not chosen"} · {a.starts || "no start"} to {a.ends || "no end"}</p>
              </div>
              <span className="rounded bg-ink px-2 py-0.5 text-xs font-medium text-paper">{stage.label}</span>
            </div>
            <p className="text-mute">{stage.detail}</p>
            <div className="flex flex-wrap gap-4 text-xs text-mute">
              <span>Views: <strong className="text-ink">{Number(a.impressions || 0).toLocaleString()}</strong></span>
              <span>Clicks: <strong className="text-ink">{Number(a.clicks || 0).toLocaleString()}</strong></span>
              <span>CTR: <strong className="text-ink">{ctrOf(Number(a.impressions || 0), Number(a.clicks || 0))}</strong></span>
              <span>Price: <strong className="text-ink">{money(a.price_cents)}</strong></span>
            </div>

            {a.status === "rejected" && a.admin_notes ? <p className="rounded border border-claret/30 bg-claret/5 p-2">Reason: {a.admin_notes}</p> : null}

            {stage.key === "completed" ? (() => {
              const r = reportFor(a);
              return (
                <div className="rounded-lg border border-line bg-paper p-3">
                  <p className="font-semibold text-ink">Final report</p>
                  <p className="text-mute">{r.views.toLocaleString()} views · {r.clicks.toLocaleString()} clicks · {r.ctr} click-through · {r.paidLabel}</p>
                </div>
              );
            })() : null}

            {a.status === "awaiting_payment" ? <AdPayBox ad={a} onDone={async () => { await onChanged(""); }} /> : null}

            <div className="flex flex-wrap gap-4 pt-1">
              {a.status === "draft" || a.status === "rejected" ? (
                <button type="button" disabled={busy} className="underline" onClick={() => onPrefill(draftFrom(a))}>Edit and resubmit</button>
              ) : (
                <button type="button" disabled={busy} className="underline" onClick={() => onPrefill(draftFrom(a))}>Duplicate</button>
              )}
              {a.ends && ["live", "paused_by_owner", "expired"].includes(a.status) ? (
                <button
                  type="button"
                  disabled={busy}
                  className="underline"
                  onClick={() => {
                    const days = a.package_id ? "0" : window.prompt("Extend by how many days?", "7");
                    if (days === null || !window.confirm("Send an extension for approval? You pay after it is approved.")) return;
                    void act(() => campaignOpFn({ data: { id: a.id, op: "extend", days: Number(days) } }), "Extension sent for approval.");
                  }}
                >
                  Extend
                </button>
              ) : null}
              {a.status === "live" || a.status === "paused_by_owner" ? (
                <button
                  type="button"
                  disabled={busy}
                  className="underline"
                  onClick={() => void act(() => myAdActionFn({ data: { id: a.id, action: a.status === "live" ? "pause" : "resume" } }), "Updated.")}
                >
                  {a.status === "live" ? "Pause" : "Resume"}
                </button>
              ) : null}
              {a.status !== "cancelled" && a.status !== "expired" ? (
                <button
                  type="button"
                  disabled={busy}
                  className="underline"
                  onClick={() => {
                    const ok = window.confirm(a.paid ? "Cancel this ad? It stops now and payment is not refunded automatically (you can request a refund under Billing)." : "Cancel this campaign?");
                    if (ok) void act(() => campaignOpFn({ data: { id: a.id, op: "cancel" } }), "Campaign cancelled.");
                  }}
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </article>
        );
      })}
    </div>
  );
}
