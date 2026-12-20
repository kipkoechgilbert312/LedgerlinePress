import { createServerFn } from "@tanstack/react-start";

const server = () => import("./growth-revenue-seo.server");

export const createLeadOfferFn = createServerFn({ method: "POST" })
  .validator((data: {
    serviceId?: string;
    category?: string;
    city?: string;
    name: string;
    phone?: string;
    email?: string;
    message: string;
    consent: boolean;
    priceCents?: number;
  }) => data)
  .handler(async ({ data }) =>
    (await server()).createLeadOfferFn({ data })
  );

export const purchaseLeadFn = createServerFn({ method: "POST" })
  .validator((data: { leadId: string; paymentRef?: string }) => data)
  .handler(async ({ data }) =>
    (await server()).purchaseLeadFn({ data })
  );

export const listOpenLeadsFn = createServerFn({ method: "GET" })
  .validator((data: { category?: string; city?: string } = {}) => data)
  .handler(async ({ data }) =>
    (await server()).listOpenLeadsFn({ data })
  );

export const upsertAdvertiserAccountFn = createServerFn({ method: "POST" })
  .validator((data: {
    businessName: string;
    contactEmail?: string;
    contactPhone?: string;
  }) => data)
  .handler(async ({ data }) =>
    (await server()).upsertAdvertiserAccountFn({ data })
  );

export const createAdCampaignFn = createServerFn({ method: "POST" })
  .validator((data: {
    name: string;
    objective?: string;
    budgetCents?: number;
    dailyCapCents?: number;
    headline?: string;
    body?: string;
    ctaUrl?: string;
    placements?: string[];
  }) => data)
  .handler(async ({ data }) =>
    (await server()).createAdCampaignFn({ data })
  );

export const listMyCampaignsFn = createServerFn({ method: "GET" })
  .handler(async () =>
    (await server()).listMyCampaignsFn()
  );

export const createSponsoredPlacementFn = createServerFn({ method: "POST" })
  .validator((data: {
    serviceId: string;
    placement?: string;
    bidCents?: number;
    budgetCents?: number;
    days?: number;
  }) => data)
  .handler(async ({ data }) =>
    (await server()).createSponsoredPlacementFn({ data })
  );

export const listLiveSponsoredFn = createServerFn({ method: "GET" })
  .validator((data: { placement?: string; limit?: number } = {}) => data)
  .handler(async ({ data }) =>
    (await server()).listLiveSponsoredFn({ data })
  );
