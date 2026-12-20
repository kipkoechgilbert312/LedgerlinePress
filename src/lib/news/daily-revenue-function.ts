import { authMiddleware } from "@/lib/auth/middleware";
import { createServerFn } from "@tanstack/react-start";

export const listDailyRevenueSettingsFn = createServerFn({
  method: "GET",
}).handler(async () => {
  const mod = await import("./daily-revenue.server");
  return mod.listDailyRevenueSettingsFn();
});

export const subscribeNewsAlertsFn = createServerFn({
  method: "POST",
})
  .validator((data: {
    channel: "sms" | "whatsapp";
    phone: string;
    planId?: string;
    topics?: string[];
    counties?: string[];
  }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./daily-revenue.server");
    return mod.subscribeNewsAlertsFn({ data });
  });

export const purchaseJobseekerBoostFn = createServerFn({
  method: "POST",
})
  .validator((data: { days?: number }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./daily-revenue.server");
    return mod.purchaseJobseekerBoostFn({ data });
  });

export const createPromotedPostFn = createServerFn({
  method: "POST",
})
  .validator((data: {
    postId?: string;
    title: string;
    body?: string;
    imageUrl?: string;
    linkUrl?: string;
  }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./daily-revenue.server");
    return mod.createPromotedPostFn({ data });
  });

export const getTodayQuizFn = createServerFn({
  method: "GET",
}).handler(async () => {
  const mod = await import("./daily-revenue.server");
  return mod.getTodayQuizFn();
});

export const enterDailyQuizFn = createServerFn({
  method: "POST",
})
  .validator((data: { quizId: string; optionId: string }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./daily-revenue.server");
    return mod.enterDailyQuizFn({ data });
  });

export const submitLeadFn = createServerFn({ method: "POST" })
  .validator((data: {
    formId: string;
    payload: Record<string, string>;
  }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./daily-revenue.server");
    return mod.submitLeadFn({ data });
  });

export const adminSetDailyRevenueSettingFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: {
    featureKey: string;
    enabled?: boolean;
    priceCents?: number;
    durationHours?: number;
    label?: string;
    description?: string;
    extra?: Record<string, any>;
  }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./daily-revenue.server");
    return mod.adminSetDailyRevenueSettingFn({ data });
  });


export const adminListDailyRevenueOrdersFn = createServerFn({
  method: "GET",
})
  .middleware([authMiddleware])
  .handler(async () => {
    const mod = await import("./daily-revenue.server");
    return mod.adminListDailyRevenueOrdersFn();
  });

export const adminSaveDailyQuizFn = createServerFn({
  method: "POST",
})
  .middleware([authMiddleware])
  .validator((data: {
    title: string;
    question: string;
    options: Array<{ id?: string; label: string; correct?: boolean }>;
    quizDate?: string;
    entryPriceCents?: number;
    endsAt?: string | null;
  }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./daily-revenue.server");
    return mod.adminSaveDailyQuizFn({ data });
  });

export const adminSettleDailyQuizFn = createServerFn({
  method: "POST",
})
  .middleware([authMiddleware])
  .validator((data: { quizId: string; correctOptionId?: string }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./daily-revenue.server");
    return mod.adminSettleDailyQuizFn({ data });
  });

export const bumpClassifiedFn = createServerFn({
  method: "POST",
})
  .validator((data: { listingId: string; autoRenew?: boolean }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./daily-revenue.server");
    return mod.bumpClassifiedFn({ data });
  });

export const listLivePromotedPostsFn = createServerFn({
  method: "GET",
}).handler(async () => {
  const mod = await import("./daily-revenue.server");
  return mod.listLivePromotedPostsFn();
});

export const buyLeadCreditsFn = createServerFn({
  method: "POST",
})
  .validator((data: { packIndex?: number; credits?: number }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./daily-revenue.server");
    return mod.buyLeadCreditsFn({ data });
  });

export const purchaseLivePinFn = createServerFn({
  method: "POST",
})
  .validator((data: {
    livePostId: string;
    pinType?: "message" | "banner";
    message?: string;
    imageUrl?: string;
    linkUrl?: string;
    minutes?: number;
  }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./daily-revenue.server");
    return mod.purchaseLivePinFn({ data });
  });
