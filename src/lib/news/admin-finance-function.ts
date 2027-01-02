import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const server = () => import("./admin-finance.server");

export const financeOverviewFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { search: string }) => d)
  .handler(async ({ data, context }) => (await server()).overview(context, data.search));

export const authorLedgerFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { userId: string }) => d)
  .handler(async ({ data, context }) => (await server()).ledger(context, data.userId));

export const creditActionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; action: "approve" | "reverse"; reason: string }) => d)
  .handler(async ({ data, context }) => (await server()).creditAction(context, data.id, data.action, data.reason));

export const payoutActionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { source: "desk" | "wallet"; id: string; action: "approve" | "reject" | "paid" | "failed"; text: string }) => d)
  .handler(async ({ data, context }) =>
    (await server()).payoutAction(context, data.source, data.id, data.action, data.text));
