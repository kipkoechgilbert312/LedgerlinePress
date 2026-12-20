import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const srv = () => import("./story-links.server");
const uid = (context: unknown) => String((context as { userId?: string })?.userId || "");
const d = (x: unknown): Record<string, any> => (x && typeof x === "object" ? (x as Record<string, any>) : {});

export const listStoryListingsFn = createServerFn({ method: "GET" })
  .validator((x: unknown) => x)
  .handler(async ({ data }) => {
    const articleId = String(d(data).articleId || "");
    if (!articleId) return [];
    return (await srv()).listPublicStoryListings(articleId);
  });

export const addStoryListingFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((x: unknown) => x)
  .handler(async ({ data, context }) => {
    const x = d(data);
    return (await srv()).addStoryListing(uid(context), String(x.articleId || ""), String(x.type || ""), String(x.key || ""), String(x.label || ""));
  });

export const removeStoryListingFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((x: unknown) => x)
  .handler(async ({ data, context }) => {
    const x = d(data);
    return (await srv()).removeStoryListing(uid(context), String(x.articleId || ""), String(x.type || ""), String(x.targetId || ""));
  });
