import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

/**
 * Thin wrappers — always fail soft so the front page never crashes when
 * polls tables are missing or the DB is cold.
 */
export const listKenyaCountiesFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const mod = await import("./election-polls.server");
    // Prefer underlying createServerFn invocation via .handler path is messy;
    // call settle + query through exported helpers when available.
    const res = await (mod as any).listKenyaCountiesFn();
    return res ?? { counties: [] };
  } catch {
    return { counties: [] };
  }
});

export const listElectionPollsFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const mod = await import("./election-polls.server");
    const res = await (mod as any).listElectionPollsFn();
    return res ?? { polls: [] };
  } catch (err) {
    console.error("[listElectionPollsFn]", err);
    return { polls: [] };
  }
});

export const getElectionPollFn = createServerFn({ method: "GET" })
  .validator((data: { id: string; userId?: string }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./election-polls.server");
    const res = await mod.getElectionPollFn({ data });

    if (!res?.poll) {
      console.error("[getElectionPollFn] Empty poll response", {
        pollId: data.id,
      });
      throw new Error("Poll could not be loaded. The server returned an empty response.");
    }

    return res;
  });

export const voteElectionPollFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (data: {
      pollId: string;
      optionId: string;
      county: string;
      constituency: string;
      fingerprintHash: string;
      deviceHint?: string;
    }) => data,
  )
  .handler(async ({ data, context }) => {
    const mod = await import("./election-polls.server");
    // Pass userId for vote attribution
    return (mod as any).voteElectionPollFn({
      data: { ...data, _userId: context.userId },
    });
  });

export const unlockPollResultsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { pollId: string; paymentRef?: string; method?: string }) => data)
  .handler(async ({ data, context }) => {
    const mod = await import("./election-polls.server");
    return (mod as any).unlockPollResultsFn({
      data: { ...data, _userId: context.userId },
    });
  });

export const startPollUnlockPaymentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { pollId: string }) => data)
  .handler(async ({ data, context }) => {
    const mod = await import("./election-polls.server");
    return (mod as any).startPollUnlockPaymentFn({
      data: { ...data, _userId: context.userId },
    });
  });

export const adminListElectionPollsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async () => {
    try {
      const mod = await import("./election-polls.server");
      return (await (mod as any).adminListElectionPollsFn()) ?? { polls: [] };
    } catch (err) {
      console.error("[adminListElectionPollsFn]", err);
      return { polls: [] };
    }
  });

export const adminSaveElectionPollFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: any) => data)
  .handler(async ({ data }) => {
    const mod = await import("./election-polls.server");
    return (mod as any).adminSaveElectionPollFn({ data });
  });

export const adminCloseElectionPollFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { pollId: string }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./election-polls.server");
    return (mod as any).adminCloseElectionPollFn({ data });
  });

export const adminPollGeoStatsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((data: { pollId: string }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./election-polls.server");
    return (mod as any).adminPollGeoStatsFn({ data });
  });

export const getActiveCelebrationFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const mod = await import("./election-polls.server");
    return (await (mod as any).getActiveCelebrationFn()) ?? { active: false };
  } catch {
    return { active: false };
  }
});

export const listPollCommentsFn = createServerFn({ method: "GET" })
  .validator((data: { pollId: string }) => data)
  .handler(async ({ data }) => {
    try {
      const mod = await import("./election-polls.server");
      return (await (mod as any).listPollCommentsFn({ data })) ?? { comments: [] };
    } catch {
      return { comments: [] };
    }
  });

export const postPollCommentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { pollId: string; body: string; parentId?: string }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./election-polls.server");
    return (mod as any).postPollCommentFn({ data });
  });

export const adminModeratePollCommentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { commentId: string; action: "hide" | "delete" | "restore" }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./election-polls.server");
    return (mod as any).adminModeratePollCommentFn({ data });
  });

export const adminSetPollFlagsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (data: {
      pollId: string;
      commentsEnabled?: boolean;
      adsEnabled?: boolean;
      sitewideCelebration?: boolean;
      publicResultsDelayHours?: number;
    }) => data,
  )
  .handler(async ({ data }) => {
    const mod = await import("./election-polls.server");
    return (mod as any).adminSetPollFlagsFn({ data });
  });

export const adminDeleteElectionPollFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { pollId?: string; id?: string }) => d)
  .handler(async ({ data, context }) => {
    const mod = await import("./election-polls.server");
    return mod.adminDeleteElectionPollFn({ data, context } as any);
  });

export const adminSetElectionPollExpiryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { pollId?: string; id?: string; endsAt?: string | null }) => d)
  .handler(async ({ data, context }) => {
    const mod = await import("./election-polls.server");
    return mod.adminSetElectionPollExpiryFn({ data, context } as any);
  });
export const voterDashboardFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const mod = await import("./election-polls.server");
    return mod.voterDashboardFn({ context });
  });

export const adminPollPaymentStatusFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const mod = await import("./election-polls.server");
    return mod.adminPollPaymentStatusFn({ context });
  });
