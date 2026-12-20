import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const server = () => import("./phase2-completion.server");

export const listEventsFn = createServerFn({ method: "GET" })
  .handler(async () => (await server()).listEventsFn());

export const buyEventTicketsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { eventId: string; quantity?: number }) => data)
  .handler(async ({ data }) => (await server()).buyEventTicketsFn({ data }));

export const startPremiumCheckoutFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { planId?: string; amountCents?: number }) => data)
  .handler(async ({ data }) => (await server()).startPremiumCheckoutFn({ data }));

export const getLeadFormPublicFn = createServerFn({ method: "GET" })
  .validator((data: { formId: string }) => data)
  .handler(async ({ data }) => (await server()).getLeadFormPublicFn({ data }));

export const subscribeSavedSearchFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: {
    query: string;
    channel?: string;
    phone?: string;
    email?: string;
  }) => data)
  .handler(async ({ data }) => (await server()).subscribeSavedSearchFn({ data }));

export const adminListFeatureRegistryFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async () => (await server()).adminListFeatureRegistryFn());

export const adminSaveFeatureRegistryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: {
    key: string;
    enabled?: boolean;
    navShow?: boolean;
    footerShow?: boolean;
    homepageShow?: boolean;
    sortOrder?: number;
    label?: string;
    href?: string;
  }) => data)
  .handler(async ({ data }) => (await server()).adminSaveFeatureRegistryFn({ data }));

export const adminReorderNavFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: {
    items: Array<{ id: string; sortOrder: number; enabled?: boolean }>;
  }) => data)
  .handler(async ({ data }) => (await server()).adminReorderNavFn({ data }));

export const adminSaveFeatureTermsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: {
    featureKey: string;
    title: string;
    summary?: string;
    bodyMd?: string;
  }) => data)
  .handler(async ({ data }) => (await server()).adminSaveFeatureTermsFn({ data }));

export const adminSetFeaturePaymentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: {
    featureKey: string;
    method: string;
    enabled: boolean;
  }) => data)
  .handler(async ({ data }) => (await server()).adminSetFeaturePaymentFn({ data }));

export const adminSaveAlertProviderFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: {
    smsEnabled?: boolean;
    whatsappEnabled?: boolean;
    smsApiUrl?: string;
    smsApiKey?: string;
    smsSenderId?: string;
    whatsappApiUrl?: string;
    whatsappApiKey?: string;
  }) => data)
  .handler(async ({ data }) => (await server()).adminSaveAlertProviderFn({ data }));

export const adminListPartnerFeedsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async () => (await server()).adminListPartnerFeedsFn());

export const adminSavePartnerFeedFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: {
    id?: string;
    name: string;
    feedUrl: string;
    enabled?: boolean;
  }) => data)
  .handler(async ({ data }) => (await server()).adminSavePartnerFeedFn({ data }));

export const adminFetchPartnerFeedFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { id: string }) => data)
  .handler(async ({ data }) => (await server()).adminFetchPartnerFeedFn({ data }));

export const processAlertQueueFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async () => (await server()).processAlertQueueFn());

export const processEmailOutboxFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async () => (await server()).processEmailOutboxFn());

export const runAutoRenewFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async () => (await server()).runAutoRenewFn());
