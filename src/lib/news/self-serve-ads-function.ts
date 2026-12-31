import { createServerFn } from "@tanstack/react-start";

export const listAdPlacementsFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./self-serve-ads.server");
    return mod.listAdPlacementsFn();
  });

export const quoteAdCampaignFn = createServerFn({ method: "POST" })
  .validator((data: {
    placementId: string;
    startDate: string;
    endDate: string;
  }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./self-serve-ads.server");
    return mod.quoteAdCampaignFn({ data });
  });

export const createAdCampaignFn = createServerFn({ method: "POST" })
  .validator((data: Record<string, any>) => data)
  .handler(async ({ data }) => {
    const mod = await import("./self-serve-ads.server");
    return mod.createAdCampaignFn({ data } as any);
  });


export const myAdCampaignsFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./self-serve-ads.server");
    return mod.myAdCampaignsFn();
  });


export const adFreeTrialEligibilityFn = createServerFn({ method: "GET" }).handler(async () =>
  (await import("./self-serve-ads.server")).adFreeTrialEligibilityFn(),
);

export const expireEndedAdCampaignsFn = createServerFn({ method: "POST" }).handler(async () => {
  const n = await (await import("./self-serve-ads.server")).expireEndedAdCampaigns();
  return { expired: n };
});

/** Admin: every self-serve campaign, optionally filtered by status. Admins only (checked on the server). */
export const adminListAdCampaignsFn = createServerFn({ method: "GET" })
  .validator((data: { status?: string }) => data || {})
  .handler(async ({ data }) => {
    const mod = await import("./self-serve-ads.server");
    return mod.adminListAdCampaignsFn({ data } as any);
  });

/** Admin: approve, reject, pause, resume or complete a campaign. Admins only; the reviewer is recorded. */
export const adminReviewAdCampaignFn = createServerFn({ method: "POST" })
  .validator((data: Record<string, any>) => data)
  .handler(async ({ data }) => {
    const mod = await import("./self-serve-ads.server");
    return mod.adminReviewAdCampaignFn({ data } as any);
  });

/** Admin: confirm payment for a campaign after checking the provider reference. Admins only. */
export const markCampaignPaidFn = createServerFn({ method: "POST" })
  .validator((data: Record<string, any>) => data)
  .handler(async ({ data }) => {
    const mod = await import("./self-serve-ads.server");
    return mod.markCampaignPaidFn({ data } as any);
  });
