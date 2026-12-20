import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const srv = () => import("./eventshub-admin.server");
const uid = (context: unknown) => String((context as { userId?: string })?.userId || "");
const d = (x: unknown): Record<string, any> => (x && typeof x === "object" ? (x as Record<string, any>) : {});

export const adminEventsDirectoryFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((x: unknown) => x)
  .handler(async ({ data, context }) => (await srv()).adminEventsDirectory(uid(context), d(data)));

export const adminEventDetailFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((x: unknown) => x)
  .handler(async ({ data, context }) => (await srv()).adminEventDetail(uid(context), String(d(data).id || "")));

export const adminEditEventFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((x: unknown) => x)
  .handler(async ({ data, context }) =>
    (await srv()).adminEditEvent(uid(context), String(d(data).id || ""), d(d(data).patch)),
  );

export const adminEventActionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((x: unknown) => x)
  .handler(async ({ data, context }) => {
    const x = d(data);
    return (await srv()).adminEventAction(uid(context), String(x.id || ""), x.action, String(x.note || ""));
  });

export const adminOrganizersFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((x: unknown) => x)
  .handler(async ({ data, context }) => (await srv()).adminOrganizers(uid(context), String(d(data).q || "")));

export const adminOrganizerActionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((x: unknown) => x)
  .handler(async ({ data, context }) => {
    const x = d(data);
    return (await srv()).adminOrganizerAction(uid(context), String(x.organizerId || ""), x.action, String(x.reason || ""));
  });

export const adminEventWithdrawalsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((x: unknown) => x)
  .handler(async ({ data, context }) => (await srv()).adminEventWithdrawals(uid(context), String(d(data).status || "")));

export const adminProcessEventWithdrawalFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((x: unknown) => x)
  .handler(async ({ data, context }) => {
    const x = d(data);
    return (await srv()).adminProcessEventWithdrawal(uid(context), String(x.id || ""), x.action, String(x.ref || ""));
  });

export const adminEventLedgerFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await srv()).adminEventLedger(uid(context)));

export const adminVendorApplicationsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await srv()).adminVendorApplications(uid(context)));

export const adminVendorActionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((x: unknown) => x)
  .handler(async ({ data, context }) => {
    const x = d(data);
    return (await srv()).adminVendorAction(uid(context), String(x.id || ""), x.action);
  });

export const adminPromotionsAndCertificatesFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await srv()).adminPromotionsAndCertificates(uid(context)));
