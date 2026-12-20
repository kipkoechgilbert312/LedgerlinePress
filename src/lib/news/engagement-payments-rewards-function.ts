import { createServerFn } from "@tanstack/react-start";

const server = () => import("./engagement-payments-rewards.server");

export const validateAndSavePayoutDetailsFn = createServerFn({ method: "POST" })
  .validator((d: {
    method: string;
    details: string;
    autoWithdraw?: boolean;
    minAutoWithdrawCents?: number;
  }) => d)
  .handler(async ({ data }) => {
    const mod = await server();
    return mod.validateAndSavePayoutDetailsFn({ data } as any);
  });

export const requestAutoWithdrawFn = createServerFn({ method: "POST" })
  .validator((d?: { amountCents?: number }) => d || {})
  .handler(async ({ data }) => {
    const mod = await server();
    return mod.requestAutoWithdrawFn({ data } as any);
  });

// Presence heartbeat
export const heartbeatPresenceFn = createServerFn({ method: "POST" })
  .validator((d: { sessionId: string; path?: string; userId?: string }) => d)
  .handler(async ({ data }) => {
    const mod = await server();
    return mod.heartbeatPresenceFn({ data } as any);
  });

// Live visitor count
export const liveVisitorCountFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await server();
    return mod.liveVisitorCountFn();
  });

// Contextual engagement offer
export const getEngagementOfferFn = createServerFn({ method: "POST" })
  .validator((d: {
    trigger: string;
    category?: string;
    articleId?: string;
    path?: string;
  }) => d)
  .handler(async ({ data }) => {
    const mod = await server();
    return mod.getEngagementOfferFn({ data } as any);
  });

// Return visitor reward
export const claimReturnVisitFn = createServerFn({ method: "POST" })
  .validator((d: { sessionId?: string }) => d)
  .handler(async ({ data }) => {
    const mod = await server();
    return mod.claimReturnVisitFn({ data } as any);
  });

// Activity reward
export const creditActivityFn = createServerFn({ method: "POST" })
  .validator((d: { activityKey: string; refKey?: string }) => d)
  .handler(async ({ data }) => {
    const mod = await server();
    return mod.creditActivityFn({ data } as any);
  });
