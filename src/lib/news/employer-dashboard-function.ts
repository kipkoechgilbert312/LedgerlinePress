import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const server = () => import("./employer-dashboard.server");

export const getEmployerProfileFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const mod = await server();
    return mod.getEmployerProfileFn({ context } as any);
  });

export const saveEmployerProfileFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    companyName: string;
    website?: string;
    logo?: string;
    about?: string;
    email?: string;
    phone?: string;
    socialJson?: string;
    offersCvServices?: boolean;
    cvServicesDesc?: string;
    city?: string;
    country?: string;
    headline?: string;
    industry?: string;
    companySize?: string;
    linkedin?: string;
    twitter?: string;
    facebook?: string;
  }) => d)
  .handler(async ({ data, context }) => {
    const mod = await server();
    return mod.saveEmployerProfileFn({ data, context } as any);
  });

export const employerListJobsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const mod = await server();
    return mod.employerListJobsFn({ context } as any);
  });

export const employerListApplicantsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d?: { jobId?: string }) => d || {})
  .handler(async ({ data, context }) => {
    const mod = await server();
    return mod.employerListApplicantsFn({ data, context } as any);
  });

export const employerSetApplicantStatusFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    applicationId: string;
    status: string;
    notes?: string;
    notify?: boolean;
    interviewAt?: string;
    interviewNote?: string;
  }) => d)
  .handler(async ({ data, context }) => {
    const mod = await server();
    return mod.employerSetApplicantStatusFn({ data, context } as any);
  });

export const employerSaveScreeningFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    jobId: string;
    questions: Array<{
      id?: string;
      question: string;
      timeLimitSeconds?: number;
    }>;
  }) => d)
  .handler(async ({ data, context }) => {
    const mod = await server();
    return mod.employerSaveScreeningFn({ data, context } as any);
  });

export const employerListScreeningFlagsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d?: { jobId?: string }) => d || {})
  .handler(async ({ data, context }) => {
    const mod = await server();
    return mod.employerListScreeningFlagsFn({ data, context } as any);
  });

export const employerSaveCareerPostFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    title: string;
    body: string;
    showOnHomepage?: boolean;
  }) => d)
  .handler(async ({ data, context }) => {
    const mod = await server();
    return mod.employerSaveCareerPostFn({ data, context } as any);
  });

export const startEmployerPremiumOrderFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    productKey: string;
    amountCents?: number;
    targetRef?: string;
  }) => d)
  .handler(async ({ data, context }) => {
    const mod = await server();
    return mod.startEmployerPremiumOrderFn({ data, context } as any);
  });

export const listHomepageEmployerContentFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await server();
    return mod.listHomepageEmployerContentFn();
  });

export const adminApproveEmployerFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { userId: string }) => d)
  .handler(async ({ data, context }) => {
    const mod = await server();
    return (mod as any).adminApproveEmployerFn({ data, context });
  });

export const adminCreateEmployerInviteFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { email: string; companyName?: string; name?: string }) => d)
  .handler(async ({ data, context }) => {
    const mod = await server();
    return (mod as any).adminCreateEmployerInviteFn({ data, context });
  });

export const adminListEmployersWithPaymentsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const mod = await server();
    const actorId =
      (context as any)?.userId ||
      (context as any)?.user?.id ||
      (context as any)?.session?.userId ||
      null;
    return (mod as any).adminListEmployersWithPayments(actorId);
  });

export const listScreeningQuestionsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { jobId: string }) => d)
  .handler(async ({ data, context }) => {
    const mod = await server();
    return mod.listScreeningQuestionsFn({ data, context } as any);
  });

export const submitScreeningAnswerFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    questionId: string;
    jobId: string;
    applicationId: string;
    answer: string;
    timeTakenSeconds: number;
    blurCount?: number;
    focusLossMs?: number;
    pasteCount?: number;
    tabHiddenCount?: number;
  }) => d)
  .handler(async ({ data, context }) => {
    const mod = await server();
    return mod.submitScreeningAnswerFn({ data, context } as any);
  });

export const adminCreateEmployerAccountFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    email: string;
    password: string;
    name?: string;
    companyName?: string;
    website?: string;
    phone?: string;
    about?: string;
    premiumPlan?: string;
    premiumDays?: number;
  }) => d)
  .handler(async ({ data, context }) => {
    const mod = await server();
    return (mod as any).adminCreateEmployerAccountFn({ data, context });
  });

export const adminUpdateEmployerFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    userId: string;
    companyName?: string;
    website?: string;
    phone?: string;
    email?: string;
    about?: string;
    logo?: string;
    displayName?: string;
    status?: string;
    applicationStatus?: string;
    premiumPlan?: string;
    premiumDays?: number;
    jobRole?: string;
    accountType?: string;
  }) => d)
  .handler(async ({ data, context }) => {
    const mod = await server();
    return (mod as any).adminUpdateEmployerFn({ data, context });
  });

export const adminDeleteEmployerFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { userId: string; hard?: boolean }) => d)
  .handler(async ({ data, context }) => {
    const mod = await server();
    return (mod as any).adminDeleteEmployerFn({ data, context });
  });
