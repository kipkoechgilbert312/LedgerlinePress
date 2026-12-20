import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const srv = () => import("./category-rates.server");
const uid = (context: unknown) => String((context as { userId?: string })?.userId || "");

export const listCategoryRatesFn = createServerFn({ method: "GET" }).handler(async () => (await srv()).listCategoryRates());

export const setCategoryRateFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) =>
    (await srv()).setCategoryRate(uid(context), {
      category: String(data?.category || ""),
      multiplierBps: Number(data?.multiplierBps),
      enabled: data?.enabled === true,
    }),
  );
