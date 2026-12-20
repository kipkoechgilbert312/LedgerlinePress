import { createServerFn } from "@tanstack/react-start";

const server = () => import("./self-serve-revenue.server");

export const listSelfServeProductsFn = createServerFn({ method: "GET" })
  .validator((d?: { category?: string; enabledOnly?: boolean }) => d || {})
  .handler(async ({ data }) =>
    (await server()).listSelfServeProductsFn({ data })
  );

export const adminSaveSelfServeProductFn = createServerFn({ method: "POST" })
  .validator((d: {
    productKey: string;
    enabled?: boolean;
    priceCents?: number;
    durationHours?: number;
    autoFulfill?: boolean;
    displayMode?: string;
    maxConcurrent?: number;
    label?: string;
  }) => d)
  .handler(async ({ data }) =>
    (await server()).adminSaveSelfServeProductFn({ data })
  );

export const getMonetizationDisplayPolicyFn = createServerFn({ method: "GET" })
  .handler(async () =>
    (await server()).getMonetizationDisplayPolicyFn()
  );

export const adminSaveMonetizationDisplayPolicyFn = createServerFn({ method: "POST" })
  .validator((d: Record<string, boolean>) => d)
  .handler(async ({ data }) =>
    (await server()).adminSaveMonetizationDisplayPolicyFn({ data })
  );

export const startSelfServeOrderFn = createServerFn({ method: "POST" })
  .validator((d: {
    productKey: string;
    email: string;
    targetRef?: string;
    targetMeta?: any;
    amountCents?: number;
  }) => d)
  .handler(async ({ data }) =>
    (await server()).startSelfServeOrderFn({ data })
  );

export const listActivePlacementsFn = createServerFn({ method: "GET" })
  .validator((d?: {
    slot?: string;
    targetRef?: string;
    productKey?: string;
    limit?: number;
    cursor?: number;
  }) => d || {})
  .handler(async ({ data }) =>
    (await server()).listActivePlacementsFn({ data })
  );

export const recordPlacementEventFn = createServerFn({ method: "POST" })
  .validator((d: {
    placementId: string;
    type: "impression" | "click";
  }) => d)
  .handler(async ({ data }) =>
    (await server()).recordPlacementEventFn({ data })
  );

export const requestBuyerPortalFn = createServerFn({ method: "POST" })
  .validator((d: { email: string }) => d)
  .handler(async ({ data }) =>
    (await server()).requestBuyerPortalFn({ data })
  );

export const buyerListOrdersFn = createServerFn({ method: "POST" })
  .validator((d: {
    email: string;
    code?: string;
    limit?: number;
    cursor?: number;
  }) => d)
  .handler(async ({ data }) =>
    (await server()).buyerListOrdersFn({ data })
  );

export const buyerOptInEarnFn = createServerFn({ method: "POST" })
  .validator((d: { yes: boolean }) => d)
  .handler(async ({ data }) =>
    (await server()).buyerOptInEarnFn({ data })
  );

export const buyerSetNotifyFn = createServerFn({ method: "POST" })
  .validator((d: {
    email: string;
    performance?: boolean;
    receipts?: boolean;
    unsubscribeAll?: boolean;
  }) => d)
  .handler(async ({ data }) =>
    (await server()).buyerSetNotifyFn({ data })
  );

export const sendPerformanceDigestsFn = createServerFn({ method: "POST" })
  .handler(async () =>
    (await server()).sendPerformanceDigestsFn()
  );
