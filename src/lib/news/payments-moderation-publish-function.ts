import { createServerFn } from "@tanstack/react-start";

const load = () => import("./payments-moderation-publish.server");

export const getPaymentGatesFn = createServerFn({ method: "GET" })
  .validator((d: { userId?: string } = {}) => d)
  .handler(async ({ data }) => (await load()).getPaymentGatesFn({ data }));

export const adminSetGlobalPaymentGatesFn = createServerFn({ method: "POST" })
  .validator((d: {
    paymentsEnabled?: boolean;
    depositsEnabled?: boolean;
    withdrawalsEnabled?: boolean;
  }) => d)
  .handler(async ({ data }) => (await load()).adminSetGlobalPaymentGatesFn({ data }));

export const adminSetUserPaymentGatesFn = createServerFn({ method: "POST" })
  .validator((d: {
    userId: string;
    paymentsEnabled?: boolean | null;
    depositsEnabled?: boolean | null;
    withdrawalsEnabled?: boolean | null;
    note?: string;
  }) => d)
  .handler(async ({ data }) => (await load()).adminSetUserPaymentGatesFn({ data }));

export const resolvePublishAttributionFn = createServerFn({ method: "GET" })
  .validator((d: { publishAs?: string; actorUserId?: string } = {}) => d)
  .handler(async ({ data }) => (await load()).resolvePublishAttributionFn({ data }));

export const adminSetDefaultPublishAsFn = createServerFn({ method: "POST" })
  .validator((d: { defaultPublishAs: string }) => d)
  .handler(async ({ data }) => (await load()).adminSetDefaultPublishAsFn({ data }));

export const listModerationRulesFn = createServerFn({ method: "GET" })
  .handler(async () => (await load()).listModerationRulesFn());

export const adminSaveModerationRuleFn = createServerFn({ method: "POST" })
  .validator((d: {
    id?: string;
    ruleKey: string;
    title: string;
    description?: string;
    severity: string;
    enabled?: boolean;
    examples?: string;
  }) => d)
  .handler(async ({ data }) => (await load()).adminSaveModerationRuleFn({ data }));

export const adminSetUgcVerificationFn = createServerFn({ method: "POST" })
  .validator((d: { enabled?: boolean; autoApprove?: boolean }) => d)
  .handler(async ({ data }) => (await load()).adminSetUgcVerificationFn({ data }));

export const adminAddBlockedTermFn = createServerFn({ method: "POST" })
  .validator((d: { term: string; severity?: string }) => d)
  .handler(async ({ data }) => (await load()).adminAddBlockedTermFn({ data }));

export const submitForVerificationFn = createServerFn({ method: "POST" })
  .validator((d: {
    contentType: string;
    contentId: string;
    title?: string;
    body?: string;
    isStaffPublisher?: boolean;
  }) => d)
  .handler(async ({ data }) => (await load()).submitForVerificationFn({ data }));

export const adminListVerificationQueueFn = createServerFn({ method: "GET" })
  .handler(async () => (await load()).adminListVerificationQueueFn());

export const adminResolveVerificationFn = createServerFn({ method: "POST" })
  .validator((d: { id: string; status: "approved" | "rejected"; note?: string }) => d)
  .handler(async ({ data }) => (await load()).adminResolveVerificationFn({ data }));
