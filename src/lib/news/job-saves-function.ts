import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

/** Save or unsave a job for the signed-in reader. */
export const toggleJobSaveFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: unknown) => {
    const o = (d && typeof d === "object" ? d : {}) as { jobId?: unknown; saved?: unknown };
    return { jobId: o.jobId, saved: o.saved === true };
  })
  .handler(async ({ context, data }) => (await import("./job-saves.server")).setJobSaved(context.userId, data.jobId, data.saved));

/** The signed-in reader's own saved jobs. Owner only; POST so no shared cache stores it. */
export const getSavedJobsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await import("./job-saves.server")).loadSavedJobs(context.userId));
