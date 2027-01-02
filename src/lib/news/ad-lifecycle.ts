/**
 * Advertiser campaign lifecycle, shared by the advertiser dashboard and the admin panel.
 * Pure helpers only: safe in the browser and on the server.
 *
 *   Advertiser action            Admin receives
 *   Registers                    New advertiser account
 *   Creates campaign             Campaign submission
 *   Uploads creative             Creative awaiting moderation
 *   Selects placement            Requested inventory
 *   Makes payment                Payment and order record
 *   Campaign starts              Active campaign
 *   Campaign pauses              Updated campaign state
 *   Campaign finishes            Completed campaign and final report
 */

export type AdStage = {
  key: string;
  label: string;
  detail: string;
};

export function adStage(status: string): AdStage {
  switch (status) {
    case "draft":
      return { key: "draft", label: "Draft", detail: "Not submitted yet. Add your dates and submit when ready." };
    case "pending":
      return { key: "review", label: "Submitted", detail: "Your campaign and creative are with the admin for review." };
    case "rejected":
      return { key: "rejected", label: "Rejected", detail: "Read the reason below, edit the campaign and resubmit." };
    case "awaiting_payment":
      return { key: "payment", label: "Placement approved", detail: "Pay with M-Pesa to start your campaign." };
    case "in_production":
      return { key: "production", label: "In production", detail: "Our editors are preparing your article or newsletter slot. The link appears here once it is published." };
    case "delivered":
      return { key: "delivered", label: "Delivered", detail: "Published by our editors. Use the link below to view it." };
    case "live":
      return { key: "active", label: "Active", detail: "Your campaign is running." };
    case "paused_by_owner":
      return { key: "paused", label: "Paused", detail: "Paused by you. Resume when you are ready." };
    case "paused":
      return { key: "paused", label: "Paused", detail: "Paused by the admin. Contact support to resume." };
    case "expired":
      return { key: "completed", label: "Completed", detail: "The run has finished. The final report is below." };
    case "cancelled":
      return { key: "cancelled", label: "Cancelled", detail: "Stopped before the end date." };
    default:
      return { key: status, label: status.replaceAll("_", " "), detail: "" };
  }
}

/** Placements arrive as a JSON string from the database or as an array. */
export function adPlacements(value: unknown): string[] {
  try {
    const parsed = typeof value === "string" ? JSON.parse(value) : value;
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

/** Final report for a campaign: views, clicks, click-through rate and what was paid. */
export function reportFor(ad: {
  impressions?: number;
  clicks?: number;
  price_cents?: number;
  paid?: boolean;
}) {
  const views = Number(ad.impressions || 0);
  const clicks = Number(ad.clicks || 0);
  return {
    views,
    clicks,
    ctr: views ? `${((clicks / views) * 100).toFixed(2)}%` : "0.00%",
    paidLabel: ad.paid ? `Paid KSh ${(Number(ad.price_cents || 0) / 100).toLocaleString()}` : "Not paid",
  };
}
