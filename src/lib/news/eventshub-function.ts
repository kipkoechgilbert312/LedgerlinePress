import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const server = () => import("./eventshub.server");

export const listPublicEventsFn = createServerFn({ method: "GET" })
  .validator((d: { q?: string; category?: string; city?: string; freeOnly?: boolean; limit?: number } = {}) => d)
  .handler(async ({ data }) => (await server()).listPublicEvents(data || {}));

export const getPublicEventFn = createServerFn({ method: "GET" })
  .validator((d: { slug: string }) => d)
  .handler(async ({ data }) => (await server()).getPublicEvent(data.slug));

export const myEventsHubFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).organizerStats(userId);
  });

export const organizerSaveEventFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).organizerSaveEvent(userId, data);
  });

export const adminModerateEventFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; action: "approve" | "reject" | "feature" | "unfeature"; note?: string }) => d)
  .handler(async ({ data, context }) => { await requireAdmin(context); return (await server()).adminModerateEvent({ ...data, actorId: String((context as any)?.userId || "") }); });

export const adminListPendingEventsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => { await requireAdmin(context); return (await server()).adminListPendingEvents(); });

export const registerForEventFn = createServerFn({ method: "POST" })
  .validator((d: { eventId: string; name: string; email: string; phone?: string; tickets?: number; answers?: Record<string, string> }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    return (await server()).registerForEvent({ ...data, userId });
  });


export const getEventHubSettingsFn = createServerFn({ method: "GET" }).handler(async () =>
  (await server()).getEventHubSettings(),
);

export const adminSaveEventHubSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => { await requireAdmin(context); return (await server()).adminSaveEventHubSettings(data); });

export const getOrganizerProfileFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).getOrganizerProfile(userId);
  });

export const confirmOrganizerActivationFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { ref?: string; manual?: boolean } = {}) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    // Manual mark only after verified STK/admin path — organizers submit proof ref
    return (await server()).confirmOrganizerActivation(userId, data.ref || `pending-${Date.now()}`);
  });

export const saveOrganizerPayoutFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).saveOrganizerPayout(userId, data);
  });

export const saveTicketTypesFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { eventId: string; types: any[] }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).saveTicketTypes(data.eventId, userId, data.types);
  });

export const listTicketTypesFn = createServerFn({ method: "GET" })
  .validator((d: { eventId: string }) => d)
  .handler(async ({ data }) => (await server()).listTicketTypes(data.eventId));

export const listOrganizerTicketsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).listOrganizerTickets(userId);
  });

export const listOrganizerLedgerFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).listOrganizerLedger(userId);
  });

export const requestEventWithdrawalFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { amountCents: number; method: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).requestEventWithdrawal(userId, data.amountCents, data.method);
  });

export const listOrganizerWithdrawalsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    return (await server()).listOrganizerWithdrawals(userId);
  });


async function requireAdmin(context: unknown) {
  await (await server()).assertAdmin(String((context as any)?.userId || ""));
}
export const checkInTicketFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { code: string }) => d)
  .handler(async ({ data, context }) => (await server()).checkInTicket((context as any).userId, data.code));
export const activationQueueFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { approve?: string }) => d)
  .handler(async ({ data, context }) => { await requireAdmin(context); return (await server()).activationQueue(data.approve); });
