import { useMemo, useState } from "react";
import { campaignOpFn, myAdActionFn } from "@/lib/news/ad-advertiser";
import { adPlacements, adStage, reportFor } from "@/lib/news/ad-lifecycle";
import { AdPayBox } from "@/components/ad-pay-box";
import { errText, money, ctrOf } from "@/components/ad-dashboard";
import type { CampaignDraft } from "@/components/ad-campaign-form";

/** Filter groups: each label maps to the database statuses it covers. */
const GROUPS: [string, string[]][] = [
  ["Draft", ["draft"]],
  ["Submitted", ["pending"]],
  ["Awaiting payment", ["awaiting_payment"]],
  ["In production", ["in_production"]],
  ["Delivered", ["delivered"]],
  ["Active", ["live"]],
  ["Paused", ["paused_by_owner", "paused"]],
  ["Completed", ["expired"]],
  ["Rejected", ["rejected"]],
  ["Cancelled", ["cancelled"]],
];

const BADGE: Record<string, string> = {
  review: "adv-badge-blue",
  rejected: "adv-badge-bad",
  payment: "adv-badge-warn",
  production: "adv-badge-warn",
  delivered: "adv-badge-live",
  active: "adv-badge-live",
  completed: "adv-badge-blue",
  cancelled: "adv-badge-bad",
};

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
    <div className="adv-stack">
      <div className="adv-toolbar">
        <div className="adv-field is-fixed">
          <span className="adv-label">Status</span>
          <select aria-label="Status" className="adv-input" style={{ width: "auto" }} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">All statuses</option>
            {GROUPS.map(([label]) => <option key={label} value={label}>{label}</option>)}
          </select>
        </div>
        <div className="adv-field is-fixed">
          <span className="adv-label">Placement</span>
          <select aria-label="Placement" className="adv-input" style={{ width: "auto" }} value={placement} onChange={(e) => setPlacement(e.target.value)}>
            <option value="all">All placements</option>
            {placementKeys.map((k) => <option key={k} value={k}>{k}</option>)}
          </select>
        </div>
        <div className="adv-field">
          <span className="adv-label">Search</span>
          <input aria-label="Search campaigns" className="adv-input" placeholder="Search by headline" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <button type="button" className="adv-btn" onClick={onNew}>+ New campaign</button>
      </div>

      {msg ? <p role="status" className="adv-notice">{msg}</p> : null}

      {!ads.length ? (
        <div className="adv-empty">
          No campaigns yet. <button type="button" className="adv-btn-link" onClick={onNew}>Create your first campaign</button>.
        </div>
      ) : null}
      {ads.length > 0 && !rows.length ? <p className="adv-muted">No campaigns match these filters.</p> : null}

      <div className="adv-campaigns">
        {rows.map((a) => {
          const stage = adStage(a.status);
          const places = adPlacements(a.placements);
          return (
            <article key={a.id} className="adv-campaign">
              <div className="adv-campaign-head">
                <div className="adv-min">
                  <p className="adv-campaign-name">{a.title}</p>
                  <p className="adv-meta">
                    {places.length ? places.join(", ") : "Placement not chosen"} · {a.starts || "no start"} to {a.ends || "no end"}
                  </p>
                </div>
                <span className={`adv-badge ${BADGE[stage.key] || ""}`}>{stage.label}</span>
              </div>
              <p className="adv-muted" style={{ fontSize: 13 }}>{stage.detail}</p>
              <div className="adv-metrics">
                <span>Views <b>{Number(a.impressions || 0).toLocaleString()}</b></span>
                <span>Clicks <b>{Number(a.clicks || 0).toLocaleString()}</b></span>
                <span>CTR <b>{ctrOf(Number(a.impressions || 0), Number(a.clicks || 0))}</b></span>
                <span>Price <b>{money(a.price_cents)}</b></span>
              </div>

              {a.status === "rejected" && a.admin_notes ? <p className="adv-alert">Reason: {a.admin_notes}</p> : null}

              {a.delivery_url ? <a className="adv-btn-link" href={a.delivery_url} target="_blank" rel="noreferrer">View published delivery</a> : null}

              {stage.key === "completed" ? (() => {
                const r = reportFor(a);
                return (
                  <div className="adv-report">
                    <p style={{ fontWeight: 700, color: "var(--adv-ink)" }}>Final report</p>
                    <p className="adv-muted">{r.views.toLocaleString()} views · {r.clicks.toLocaleString()} clicks · {r.ctr} click-through · {r.paidLabel}</p>
                  </div>
                );
              })() : null}

              {a.status === "awaiting_payment" ? (
                <div className="adv-scroll">
                  <AdPayBox ad={a} onDone={async () => { await onChanged(""); }} />
                </div>
              ) : null}

              <div className="adv-actions">
                {a.status === "draft" || a.status === "rejected" ? (
                  <button type="button" disabled={busy} className="adv-btn adv-btn-ghost adv-btn-sm" onClick={() => onPrefill(draftFrom(a))}>Edit and resubmit</button>
                ) : (
                  <button type="button" disabled={busy} className="adv-btn adv-btn-ghost adv-btn-sm" onClick={() => onPrefill(draftFrom(a))}>Duplicate</button>
                )}
                {a.ends && ["live", "paused_by_owner", "expired"].includes(a.status) ? (
                  <button
                    type="button"
                    disabled={busy}
                    className="adv-btn adv-btn-ghost adv-btn-sm"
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
                    className="adv-btn adv-btn-ghost adv-btn-sm"
                    onClick={() => void act(() => myAdActionFn({ data: { id: a.id, action: a.status === "live" ? "pause" : "resume" } }), "Updated.")}
                  >
                    {a.status === "live" ? "Pause" : "Resume"}
                  </button>
                ) : null}
                {a.status !== "cancelled" && a.status !== "expired" ? (
                  <button
                    type="button"
                    disabled={busy}
                    className="adv-btn adv-btn-ghost adv-btn-sm"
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
    </div>
  );
}
