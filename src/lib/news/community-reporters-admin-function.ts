import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const srv = () => import("./community-reporters-admin.server");
const uid = (context: unknown) => String((context as { userId?: string })?.userId || "");
const d = (x: unknown): Record<string, any> => (x && typeof x === "object" ? (x as Record<string, any>) : {});

export const reporterOverviewFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await srv()).reporterOverview(uid(context)));

export const reporterDirectoryFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((x: unknown) => x)
  .handler(async ({ data, context }) => (await srv()).reporterDirectory(uid(context), d(data)));

export const reporterActionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((x: unknown) => x)
  .handler(async ({ data, context }) => {
    const x = d(data);
    return (await srv()).reporterAction(uid(context), String(x.userId || ""), x.action, String(x.reason || ""));
  });

export const reporterSubmissionsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((x: unknown) => x)
  .handler(async ({ data, context }) => (await srv()).reporterSubmissions(uid(context), d(data)));

export const moderateSubmissionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((x: unknown) => x)
  .handler(async ({ data, context }) => {
    const x = d(data);
    return (await srv()).moderateSubmission(uid(context), String(x.id || ""), x.action, {
      note: String(x.note || ""),
      rewardCents: Number(x.rewardCents) || 0,
    });
  });

export const markRewardPaidFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((x: unknown) => x)
  .handler(async ({ data, context }) => {
    const x = d(data);
    return (await srv()).markRewardPaid(uid(context), String(x.id || ""), String(x.ref || ""));
  });
