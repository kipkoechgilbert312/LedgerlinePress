import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const srv = () => import("./creator-statements.server");
const uid = (context: unknown) => String((context as { userId?: string })?.userId || "");

export const getStatementsEnabledFn = createServerFn({ method: "GET" }).handler(async () => ({
  enabled: await (await srv()).isStatementsEnabled(),
}));

export const listMyStatementPeriodsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await srv()).listStatementPeriods(uid(context)));

export const getMyStatementFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) =>
    (await srv()).buildCreatorStatement(uid(context), uid(context), String(data?.period || "")),
  );

export const getCreatorStatementForStaffFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) =>
    (await srv()).buildCreatorStatement(uid(context), String(data?.userId || ""), String(data?.period || "")),
  );

export const setStatementsEnabledFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => (await srv()).setStatementsEnabled(uid(context), data?.enabled === true));
