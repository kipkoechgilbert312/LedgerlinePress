import { createServerFn } from "@tanstack/react-start";

export const tenderSettingsFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./tenders.server");
    return mod.tenderSettingsFn();
  });

export const listTenderPlansFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./tenders.server");
    return mod.listTenderPlansFn();
  });

export const listTendersFn = createServerFn({ method: "GET" })
  .validator((data: { q?: string; category?: string; orgType?: string; limit?: number; offset?: number } = {}) => data)
  .handler(async ({ data }) => {
    const mod = await import("./tenders.server");
    return mod.listTendersFn({ data });
  });

export const getTenderFn = createServerFn({ method: "GET" })
  .validator((data: { idOrSlug: string }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./tenders.server");
    return mod.getTenderFn({ data });
  });

export const createTenderFn = createServerFn({ method: "POST" })
  .validator((data: {
    title: string;
    summary?: string;
    body?: string;
    categoryId?: string;
    organization: string;
    organizationType?: string;
    locationName?: string;
    referenceCode?: string;
    budgetText?: string;
    closingAt?: string;
    documentUrls?: { url: string; label?: string }[];
    contactEmail?: string;
    contactPhone?: string;
    publish?: boolean;
  }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./tenders.server");
    return mod.createTenderFn({ data });
  });

export const subscribeTenderPlanFn = createServerFn({ method: "POST" })
  .validator((data: { planId: string; payMethod?: "wallet" | "mpesa" | "pending" | "mark_paid"; phone?: string }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./tenders.server");
    return mod.subscribeTenderPlanFn({ data });
  });

export const confirmTenderSubscriptionFn = createServerFn({ method: "POST" })
  .validator((data: { subscriptionId: string; paymentRef?: string }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./tenders.server");
    return mod.confirmTenderSubscriptionFn({ data });
  });

export const submitTenderBidFn = createServerFn({ method: "POST" })
  .validator((data: { tenderId: string; companyName?: string; proposalSummary: string; documentUrl?: string; amountCents?: number }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./tenders.server");
    return mod.submitTenderBidFn({ data });
  });

export const myTenderAccountFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./tenders.server");
    return mod.myTenderAccountFn();
  });

export const adminSetTenderSettingsFn = createServerFn({ method: "POST" })
  .validator((data: {
    enabled?: boolean;
    postingFeeCents?: number;
    requireSubToBid?: boolean;
    pageTitle?: string;
    pageSubtitle?: string;
  }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./tenders.server");
    return mod.adminSetTenderSettingsFn({ data });
  });
