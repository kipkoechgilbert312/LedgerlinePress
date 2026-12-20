import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const server = () => import("./revenue-all-complete.server");

export const adminGetRevenueAutomationFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async () => (await server()).adminGetRevenueAutomationFn());

export const adminSetRevenueAutomationFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { flags: Record<string, boolean> }) => data)
  .handler(async ({ data }) =>
    (await server()).adminSetRevenueAutomationFn({ data })
  );

export const startHomepageTakeoverFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: {
    brandName: string;
    headline: string;
    body?: string;
    ctaLabel?: string;
    ctaUrl?: string;
    imageUrl?: string;
    amountCents?: number;
  }) => data)
  .handler(async ({ data }) =>
    (await server()).startHomepageTakeoverFn({ data })
  );

export const startNewsletterSponsorFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: {
    brandName: string;
    blurb?: string;
    logoUrl?: string;
    ctaUrl?: string;
    issueDate?: string;
    amountCents?: number;
  }) => data)
  .handler(async ({ data }) =>
    (await server()).startNewsletterSponsorFn({ data })
  );

export const startTenderAlertsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: {
    email?: string;
    phone?: string;
    categories?: string;
    planId?: string;
    channel?: string;
    amountCents?: number;
    autoRenew?: boolean;
  }) => data)
  .handler(async ({ data }) =>
    (await server()).startTenderAlertsFn({ data })
  );

export const startAuthorMembershipFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: {
    authorId: string;
    amountCents?: number;
    autoRenew?: boolean;
  }) => data)
  .handler(async ({ data }) =>
    (await server()).startAuthorMembershipFn({ data })
  );

export const startApiLicenseFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: {
    orgName: string;
    tier?: string;
    amountCents?: number;
    autoRenew?: boolean;
  }) => data)
  .handler(async ({ data }) =>
    (await server()).startApiLicenseFn({ data })
  );
