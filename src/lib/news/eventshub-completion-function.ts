import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const server = () => import("./eventshub-completion.server");

const str = (v: unknown, max = 200) => (typeof v === "string" ? v.slice(0, max) : "");

/** Public: a paid booking starts an STK push. The ticket is issued only by the verified callback. */
export const startPaidBookingFn = createServerFn({ method: "POST" })
  .validator((d: any) => ({
    eventId: str(d?.eventId, 120),
    ticketTypeId: str(d?.ticketTypeId, 120),
    name: str(d?.name, 120),
    email: str(d?.email, 200),
    phone: str(d?.phone, 40),
    tickets: Math.min(10, Math.max(1, Math.floor(Number(d?.tickets) || 1))),
    answers: d?.answers && typeof d.answers === "object" ? d.answers : {},
  }))
  .handler(async ({ data }) => (await server()).startPaidBooking(data));

/** Signed-in attendee or organiser asks for a refund on a paid booking. */
export const requestRefundFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => ({ registrationId: str(d?.registrationId, 120), by: d?.by === "organiser" ? "organiser" : "attendee", reason: str(d?.reason, 500) }))
  .handler(async ({ data, context }) => {
    const userId = String((context as any)?.userId || "");
    if (!userId) throw new Error("Sign in required.");
    return (await server()).requestRefund({ ...data, userId } as any);
  });

/** Admin: approve (with the provider's refund reference) or reject a refund. */
export const decideRefundFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => ({ requestId: str(d?.requestId, 120), action: d?.action === "reject" ? "reject" : "approve", providerRef: str(d?.providerRef, 120) }))
  .handler(async ({ data, context }) => (await server()).decideRefund({ ...data, adminId: String((context as any)?.userId || "") } as any));

/** Admin: approve, reject, or mark a payout paid (with the provider's reference). */
export const decideWithdrawalFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => ({
    withdrawalId: str(d?.withdrawalId, 120),
    action: d?.action === "reject" || d?.action === "mark_paid" ? d.action : "approve",
    note: str(d?.note, 500),
    providerRef: str(d?.providerRef, 120),
  }))
  .handler(async ({ data, context }) => (await server()).decideWithdrawal({ ...data, adminId: String((context as any)?.userId || "") } as any));

export const resolveRefundDueFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => ({ registrationId: str(d?.registrationId, 120), providerRef: str(d?.providerRef, 120), note: str(d?.note, 500) }))
  .handler(async ({ data, context }) => (await server()).resolveRefundDue({ ...data, adminId: String((context as any)?.userId || "") } as any));

export const statementReconciliationFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => ({ csv: typeof d?.csv === "string" ? d.csv.slice(0, 2_000_000) : "" }))
  .handler(async ({ data, context }) => (await server()).statementReconciliation({ ...data, adminId: String((context as any)?.userId || "") } as any));

export const listAdminFinanceFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await server()).listAdminFinance(String((context as any)?.userId || "")));

export const reconciliationReportFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await server()).reconciliationReport(String((context as any)?.userId || "")));

/** Signed-in attendee: their own tickets, grouped by event. */
export const myTicketHistoryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await server()).myTicketHistory(String((context as any)?.userId || "")));

/** Guest attendee: email plus a ticket code or M-Pesa receipt for the same booking. */
export const guestTicketHistoryFn = createServerFn({ method: "POST" })
  .validator((d: any) => ({ email: str(d?.email, 200), code: str(d?.code, 40), receipt: str(d?.receipt, 60) }))
  .handler(async ({ data }) => (await server()).guestTicketHistory(data));

export const organizerRegistrationsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await server()).organizerRegistrations(String((context as any)?.userId || "")));

export const addModerationNoteFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => ({ eventId: str(d?.eventId, 120), note: str(d?.note, 500) }))
  .handler(async ({ data, context }) => (await server()).addModerationNote({ ...data, adminId: String((context as any)?.userId || "") }));

export const listEventAuditFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => ({ eventId: str(d?.eventId, 120) }))
  .handler(async ({ data, context }) => (await server()).listEventAudit({ ...data, adminId: String((context as any)?.userId || "") }));

/** Public: a buyer's booking status, found by the booking reference they were given. */
export const bookingStatusFn = createServerFn({ method: "POST" })
  .validator((d: any) => ({ bookingRef: str(d?.bookingRef, 16).toUpperCase() }))
  .handler(async ({ data }) => (await server()).bookingStatusByRef(data));
