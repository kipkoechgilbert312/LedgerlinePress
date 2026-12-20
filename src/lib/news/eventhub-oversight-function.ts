import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const srv = () => import("./eventhub-oversight.server");
const uid = (context: unknown) => String((context as { userId?: string })?.userId || "");

export const listMarketRecordsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => (await srv()).listMarketRecords(uid(context), String(data?.kind || "")));

export const setMarketRecordActiveFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) =>
    (await srv()).setMarketRecordActive(uid(context), String(data?.kind || ""), String(data?.id || ""), data?.active === true),
  );
