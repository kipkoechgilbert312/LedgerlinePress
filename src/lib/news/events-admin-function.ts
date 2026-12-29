import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const str = (v: unknown, max = 200) => (typeof v === "string" ? v.slice(0, max) : "");
const server = () => import("./events-admin.server");

export const adminListEventsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => ({ status: str(d?.status, 20), query: str(d?.query, 80) }))
  .handler(async ({ data, context }) => (await server()).adminListEvents({ ...data, adminId: String((context as any)?.userId || "") }));

export const adminEventDetailFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => ({ eventId: str(d?.eventId, 120) }))
  .handler(async ({ data, context }) => (await server()).adminEventDetail({ ...data, adminId: String((context as any)?.userId || "") }));

export const adminCancelEventFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => ({ eventId: str(d?.eventId, 120), reason: str(d?.reason, 500) }))
  .handler(async ({ data, context }) => (await server()).adminCancelEvent({ ...data, adminId: String((context as any)?.userId || "") }));

export const adminExportAttendeesFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => ({ eventId: str(d?.eventId, 120) }))
  .handler(async ({ data, context }) => (await server()).adminExportAttendees({ ...data, adminId: String((context as any)?.userId || "") }));

export const adminUpdateEventTermsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => ({ eventId: str(d?.eventId, 120), refundPolicy: str(d?.refundPolicy, 2000), directionsUrl: str(d?.directionsUrl, 500), bookingDeadline: str(d?.bookingDeadline, 40), bookingQuestions: str(d?.bookingQuestions, 20000) }))
  .handler(async ({ data, context }) => (await server()).adminUpdateEventTerms({ ...data, adminId: String((context as any)?.userId || "") }));

export const listEmailOutboxFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => ({ status: str(d?.status, 10) }))
  .handler(async ({ data, context }) => (await import("./eventshub-completion.server")).listEmailOutbox({ ...data, adminId: String((context as any)?.userId || "") }));

export const retryEmailFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => ({ id: str(d?.id, 80) }))
  .handler(async ({ data, context }) => (await import("./eventshub-completion.server")).retryEmail({ ...data, adminId: String((context as any)?.userId || "") }));
