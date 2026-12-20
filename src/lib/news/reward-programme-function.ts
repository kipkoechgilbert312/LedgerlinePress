import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const srv = () => import("./reward-programme.server");
const uid = (context: unknown) => String((context as { userId?: string })?.userId || "");

export const getRewardProgrammeFn = createServerFn({ method: "GET" }).handler(async () => (await srv()).getRewardProgramme());

export const setRewardProgrammeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) =>
    (await srv()).setRewardProgramme(uid(context), data?.enabled, data?.settings || {}),
  );

export const computeRewardRunFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => (await srv()).computeRun(uid(context), String(data?.period || "")));

export const getRewardRunFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => (await srv()).getRun(uid(context), String(data?.period || "")));

export const approveRewardRunFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => (await srv()).approveRun(uid(context), String(data?.period || "")));

export const creatorRankingsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => (await srv()).creatorRankings(uid(context), String(data?.period || "")));

export const articleQualityFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => (await srv()).articleQuality(uid(context), String(data?.period || "")));
