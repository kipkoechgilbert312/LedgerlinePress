import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

export const getTodayBriefingFn = createServerFn({ method: "GET" })
  .validator((d?: { edition?: string }) => d || {})
  .handler(async ({ data }) => {
    const mod = await import("./habit-staff.server");
    return mod.getTodayBriefingFn({ data } as any);
  });

export const getDebateOfDayFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./habit-staff.server");
    return mod.getDebateOfDayFn();
  });

export const getQuestionOfDayFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./habit-staff.server");
    return mod.getQuestionOfDayFn();
  });

export const getUtilityBarFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./habit-staff.server");
    return mod.getUtilityBarFn();
  });

export const getAuthorOfDayFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./habit-staff.server");
    return mod.getAuthorOfDayFn();
  });

export const getFactcheckTodayFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./habit-staff.server");
    return mod.getFactcheckTodayFn();
  });

export const getLiveSponsoredSlotsFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./habit-staff.server");
    return mod.getLiveSponsoredSlotsFn();
  });

export const checkinStreakFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const mod = await import("./habit-staff.server");
    return mod.checkinStreak(context.userId);
  });

export const myStreakFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const mod = await import("./habit-staff.server");
    return mod.myStreak(context.userId);
  });

export const voteDebateFn = createServerFn({ method: "POST" })
  .validator((d: { debateId: string; side: "a" | "b" }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./habit-staff.server");
    return mod.voteDebateFn({ data } as any);
  });
