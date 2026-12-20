import { createServerFn } from "@tanstack/react-start";

export const listPublicJobsBrandedFn = createServerFn({ method: "GET" })
  .validator((data: { limit?: number } = {}) => data)
  .handler(async ({ data }) => (await import("./cv-seeker-employer-earn.server")).listPublicJobsBrandedFn({ data })) as any;

export const getEmployerEarnSettingsFn = createServerFn({ method: "GET" })
  .handler(async () => (await import("./cv-seeker-employer-earn.server")).getEmployerEarnSettingsFn()) as any;

export const adminSaveEmployerEarnSettingsFn = createServerFn({ method: "POST" })
  .validator((data: { enabled?: boolean; centsPerJobView?: number; centsPerAdviceView?: number; centsPerApplication?: number; dailyCapCents?: number }) => data)
  .handler(async ({ data }) => (await import("./cv-seeker-employer-earn.server")).adminSaveEmployerEarnSettingsFn({ data })) as any;

export const creditEmployerEngagementFn = createServerFn({ method: "POST" })
  .validator((data: { companyId: string; kind: string; refKey: string }) => data)
  .handler(async ({ data }) => (await import("./cv-seeker-employer-earn.server")).creditEmployerEngagementFn({ data })) as any;

export const listCvTemplatesFn = createServerFn({ method: "GET" })
  .handler(async () => (await import("./cv-seeker-employer-earn.server")).listCvTemplatesFn()) as any;

export const saveUserCvFn = createServerFn({ method: "POST" })
  .validator((data: { id?: string; title?: string; label: string; templateId: string; contentJson: string; summary?: string; skills?: string; isPublic?: boolean }) => data)
  .handler(async ({ data }) => (await import("./cv-seeker-employer-earn.server")).saveUserCvFn({ data })) as any;

export const myCvsFn = createServerFn({ method: "GET" })
  .handler(async () => (await import("./cv-seeker-employer-earn.server")).myCvsFn()) as any;

export const searchCvsFn = createServerFn({ method: "GET" })
  .validator((data: { label?: string; q?: string; limit?: number; cursor?: number } = {}) => data)
  .handler(async ({ data }) => (await import("./cv-seeker-employer-earn.server")).searchCvsFn({ data })) as any;

export const startCvBoostFn = createServerFn({ method: "POST" })
  .validator((data: { cvId: string; days?: number; amountCents?: number }) => data)
  .handler(async ({ data }) => (await import("./cv-seeker-employer-earn.server")).startCvBoostFn({ data })) as any;

export const fulfillCvBoostFn = createServerFn({ method: "POST" })
  .validator((data: { orderId: string; paymentRef?: string }) => data)
  .handler(async ({ data }) => (await import("./cv-seeker-employer-earn.server")).fulfillCvBoostFn({ data })) as any;

export const listTopCvReviewsFn = createServerFn({ method: "GET" })
  .handler(async () => (await import("./cv-seeker-employer-earn.server")).listTopCvReviewsFn()) as any;

export const startTopCvReviewOrderFn = createServerFn({ method: "POST" })
  .validator((data: { reviewId: string }) => data)
  .handler(async ({ data }) => (await import("./cv-seeker-employer-earn.server")).startTopCvReviewOrderFn({ data })) as any;

export const fulfillTopCvReviewFn = createServerFn({ method: "POST" })
  .validator((data: { orderId: string; paymentRef?: string }) => data)
  .handler(async ({ data }) => (await import("./cv-seeker-employer-earn.server")).fulfillTopCvReviewFn({ data })) as any;

export const seekerDashboardStatsFn = createServerFn({ method: "GET" })
  .handler(async () => (await import("./cv-seeker-employer-earn.server")).seekerDashboardStatsFn()) as any;
