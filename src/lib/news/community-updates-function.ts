import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const srv = () => import("./community-updates.server");
const uid = (context: unknown) => String((context as { userId?: string })?.userId || "");

export const submitCommunityUpdateFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => (await srv()).submitCommunityUpdate(uid(context), data));

export const listCommunityQueueFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await srv()).listCommunityQueue(uid(context)));

export const moderateCommunityUpdateFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) =>
    (await srv()).moderateCommunityUpdate(uid(context), String(data?.id || ""), data?.action),
  );

export const listOpenCommunityCategoriesFn = createServerFn({ method: "GET" }).handler(async () =>
  (await srv()).listOpenCategories(),
);

/** Public read of one published update. Anonymous readers get the same content, without a like state. */
export const getCommunityUpdateFn = createServerFn({ method: "GET" })
  .validator((d: { id: string }) => d)
  .handler(async ({ data }) => (await srv()).getCommunityUpdate("", String(data?.id || "")));

/** Same read for a signed-in viewer, which adds whether they have liked it. */
export const getCommunityUpdateAuthedFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { id: string }) => d)
  .handler(async ({ data, context }) => (await srv()).getCommunityUpdate(uid(context), String(data?.id || "")));

export const setEditorialLabelFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) =>
    (await srv()).setEditorialLabel(uid(context), String(data?.id || ""), String(data?.label || ""), data?.on === true),
  );
