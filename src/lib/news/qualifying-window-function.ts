import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const srv = () => import("./qualifying-window.server");

export const getQualifyingWindowFn = createServerFn({ method: "GET" }).handler(async () =>
  (await srv()).getQualifyingWindow(),
);

export const setQualifyingWindowFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) =>
    (await srv()).setQualifyingWindow(String((context as any)?.userId || ""), {
      evergreenEnabled: data?.evergreenEnabled === true,
      windowDays: Number(data?.windowDays) || 0,
    }),
  );
