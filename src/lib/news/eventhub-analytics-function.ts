import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

export const getEventhubAnalyticsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: any) => d || {})
  .handler(async ({ data, context }) => {
    const { getEventhubAnalytics } = await import("./eventhub-analytics.server");
    return getEventhubAnalytics(String((context as any)?.userId || ""), data?.window);
  });
