import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const load = () => import("./verification-seo.server");

export const getServiceVerificationRuleFn = createServerFn({ method: "GET" })
  .validator((d: { featureKey: string }) => d)
  .handler(async ({ data }) => (await load()).getServiceVerificationRuleFn({ data }));

export const getMyVerificationStatusFn = createServerFn({ method: "GET" })
  .handler(async () => (await load()).getMyVerificationStatusFn());

export const requestEmailVerificationFn = createServerFn({ method: "POST" })
  .validator((d: { email?: string }) => d)
  .handler(async ({ data }) => (await load()).requestEmailVerificationFn({ data }));

export const confirmEmailVerificationFn = createServerFn({ method: "POST" })
  .validator((d: { token: string }) => d)
  .handler(async ({ data }) => (await load()).confirmEmailVerificationFn({ data }));

export const adminSetUserVerifiedFn = createServerFn({ method: "POST" })
  .validator((d: { userId: string; adminVerified?: boolean; emailVerified?: boolean }) => d)
  .handler(async ({ data }) => (await load()).adminSetUserVerifiedFn({ data }));

export const canAccessServiceFn = createServerFn({ method: "GET" })
  .validator((d: { featureKey: string }) => d)
  .handler(async ({ data }) => (await load()).canAccessServiceFn({ data }));

export const listOnboardingIntentsFn = createServerFn({ method: "GET" })
  .handler(async () => (await load()).listOnboardingIntents());

export const saveOnboardingIntentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { intentKey: string; accountType?: string }) => d)
  .handler(async ({ data, context }) =>
    (await load()).saveOnboardingIntent(context.userId, data),
  );

export const getSupportStatusFn = createServerFn({ method: "GET" })
  .handler(async () => (await load()).getSupportStatusFn());

export const submitContactMessageFn = createServerFn({ method: "POST" })
  .validator((d: {
    name: string;
    email: string;
    phone?: string;
    subject?: string;
    body: string;
    trap?: string;
    featureKey?: string;
    source?: string;
  }) => d)
  .handler(async ({ data }) => (await load()).submitContactMessageFn({ data }));

export const adminListContactMessagesFn = createServerFn({ method: "GET" })
  .validator((d: { source?: string } = {}) => d)
  .handler(async ({ data }) => (await load()).adminListContactMessagesFn({ data }));

export const adminReplyContactFn = createServerFn({ method: "POST" })
  .validator((d: { id: string; reply: string; status?: string }) => d)
  .handler(async ({ data }) => (await load()).adminReplyContactFn({ data }));

export const adminSetSupportOnlineFn = createServerFn({ method: "POST" })
  .validator((d: { online: boolean; offlineMessage?: string }) => d)
  .handler(async ({ data }) => (await load()).adminSetSupportOnlineFn({ data }));

export const getSeoHubFn = createServerFn({ method: "GET" })
  .handler(async () => (await load()).getSeoHubFn());

export const adminSaveSeoSettingsFn = createServerFn({ method: "POST" })
  .validator((d: Record<string, any>) => d)
  .handler(async ({ data }) => (await load()).adminSaveSeoSettingsFn({ data }));

export const adminSaveSeoPageOverrideFn = createServerFn({ method: "POST" })
  .validator((d: {
    path: string;
    title?: string;
    description?: string;
    canonical?: string;
    ogImage?: string;
    noindex?: boolean;
    schemaType?: string;
  }) => d)
  .handler(async ({ data }) => (await load()).adminSaveSeoPageOverrideFn({ data }));

export const pingSitemapFn = createServerFn({ method: "POST" })
  .handler(async () => (await load()).pingSitemapFn());

export const adminLogCrawlIssueFn = createServerFn({ method: "POST" })
  .validator((d: { path: string; issueType: string; detail?: string }) => d)
  .handler(async ({ data }) => (await load()).adminLogCrawlIssueFn({ data }));

export const adminSaveBacklinkNoteFn = createServerFn({ method: "POST" })
  .validator((d: { sourceUrl: string; targetUrl?: string; note?: string; status?: string }) => d)
  .handler(async ({ data }) => (await load()).adminSaveBacklinkNoteFn({ data }));

export const adminSetVerificationRuleFn = createServerFn({ method: "POST" })
  .validator((d: {
    featureKey: string;
    verificationRequired: boolean;
    methods?: string[];
    label?: string;
    enabled?: boolean;
  }) => d)
  .handler(async ({ data }) => (await load()).adminSetVerificationRuleFn({ data }));
