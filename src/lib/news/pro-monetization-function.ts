import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const server = () => import("./pro-monetization.server");

export const listInvoicePlansFn = createServerFn({ method: "GET" })
  .handler(async () => (await server()).listInvoicePlansFn());

export const subscribeInvoicePlanFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { planId: string; payMethod?: string; phone?: string }) => d)
  .handler(async ({ data }) => (await server()).subscribeInvoicePlanFn({ data }));

export const createFreelancerInvoiceFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    clientName: string;
    clientEmail?: string;
    clientPhone?: string;
    items: { description: string; qty: number; unitCents: number }[];
    taxCents?: number;
    notes?: string;
    dueAt?: string;
  }) => d)
  .handler(async ({ data }) => (await server()).createFreelancerInvoiceFn({ data }));

export const myInvoicesFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async () => (await server()).myInvoicesFn());

export const sendArticleTipFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    articleId: string;
    authorId: string;
    amountCents: number;
    message?: string;
    payMethod?: string;
    phone?: string;
  }) => d)
  .handler(async ({ data }) => (await server()).sendArticleTipFn({ data }));

export const confirmArticleTipFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { tipId: string }) => d)
  .handler(async ({ data }) => (await server()).confirmArticleTipFn({ data }));

export const setPaidDmSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { enabled: boolean; priceCents?: number }) => d)
  .handler(async ({ data }) => (await server()).setPaidDmSettingsFn({ data }));

export const unlockPaidDmFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { toUserId: string; payMethod?: string; phone?: string }) => d)
  .handler(async ({ data }) => (await server()).unlockPaidDmFn({ data }));

export const canMessageUserFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { toUserId: string }) => d)
  .handler(async ({ data }) => (await server()).canMessageUserFn({ data }));

export const listVirtualGoodsFn = createServerFn({ method: "GET" })
  .handler(async () => (await server()).listVirtualGoodsFn());

export const buyVirtualGoodFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { goodId: string; payMethod?: string; phone?: string }) => d)
  .handler(async ({ data }) => (await server()).buyVirtualGoodFn({ data }));

export const myInventoryFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async () => (await server()).myInventoryFn());

export const equipVirtualGoodFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { goodId: string; equipped: boolean }) => d)
  .handler(async ({ data }) => (await server()).equipVirtualGoodFn({ data }));

export const setGroupPricingFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    groupId: string;
    isPaid: boolean;
    priceCents?: number;
    billingPeriod?: "month" | "once";
  }) => d)
  .handler(async ({ data }) => (await server()).setGroupPricingFn({ data }));

export const joinPaidGroupFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { groupId: string; payMethod?: string; phone?: string }) => d)
  .handler(async ({ data }) => (await server()).joinPaidGroupFn({ data }));

export const adminSetMarketplaceFeeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { enabled?: boolean; bps?: number }) => d)
  .handler(async ({ data }) => (await server()).adminSetMarketplaceFeeFn({ data }));
