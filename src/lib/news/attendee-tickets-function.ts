import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const srv = () => import("./attendee-tickets.server");
const uid = (context: unknown) => String((context as { userId?: string })?.userId || "");

export const attendeeDashboardFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await srv()).attendeeDashboard(uid(context)));

export const downloadTicketFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => (await srv()).downloadTicket(uid(context), String(data?.orderId || "")));
