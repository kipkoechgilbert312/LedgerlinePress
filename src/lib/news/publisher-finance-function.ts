import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const server = () => import("./publisher-finance.server");

export const unifiedUserDashboardFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = context.userId;
    if (!userId) throw new Error("Authentication required");
    return (await server()).unifiedUserDashboard(userId);
  });

export const openSupportTicketFn = createServerFn({ method: "POST" })
  .validator((data: { subject: string; body: string }) => data)
  .handler(async ({ data }) =>
    (await server()).openSupportTicketFn({ data })
  );

export const executiveCommandCentreFn = createServerFn({ method: "GET" })
  .handler(async () => (await server()).executiveCommandCentreFn());

export const runPublisherReadinessFn = createServerFn({ method: "POST" })
  .validator((data: { partnerKey?: string }) => data)
  .handler(async ({ data }) =>
    (await server()).runPublisherReadinessFn({ data })
  );

export const getPublisherReadinessFn = createServerFn({ method: "GET" })
  .handler(async () => (await server()).getPublisherReadinessFn());

export const setPartnerApplicationStatusFn = createServerFn({ method: "POST" })
  .validator((data: {
    partnerKey: string;
    applicationStatus: string;
    note?: string;
  }) => data)
  .handler(async ({ data }) =>
    (await server()).setPartnerApplicationStatusFn({ data })
  );
