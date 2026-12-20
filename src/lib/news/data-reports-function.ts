import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const server = () => import("./revenue-all-complete.server");

export const listDataReportsFn = createServerFn({ method: "GET" })
  .handler(async () => (await server()).listDataReportsFn());

export const startDataReportPurchaseFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { productId: string; amountCents?: number }) => data)
  .handler(async ({ data }) =>
    (await server()).startDataReportPurchaseFn({ data })
  );
