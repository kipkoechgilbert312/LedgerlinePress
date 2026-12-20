import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const uid = (context: unknown) => String((context as { userId?: string })?.userId || "");
const dir = () => import("./community-directory.server");

export const communitiesListFn = createServerFn({ method: "GET" })
  .validator((d: { kind?: string } = {}) => d)
  .handler(async ({ data }) => (await dir()).listCommunities(String(data?.kind || "")));

export const communityDetailFn = createServerFn({ method: "GET" })
  .validator((d: { slug: string }) => d)
  .handler(async ({ data }) => (await dir()).getCommunityDetail(String(data?.slug || "")));

export const communityFollowFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { communityId: string; notify?: boolean; action: "follow" | "unfollow" | "notify" }) => d)
  .handler(async ({ data, context }) => {
    const m = await dir();
    const id = String(data?.communityId || "");
    if (data.action === "unfollow") return m.unfollowCommunity(uid(context), id);
    if (data.action === "notify") return m.setFollowNotify(uid(context), id, data.notify === true);
    return m.followCommunity(uid(context), id, data.notify);
  });

export const myFollowsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await dir()).myFollows(uid(context)));

export const followingFeedFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { cursor?: string } = {}) => d)
  .handler(async ({ data, context }) => (await dir()).followingFeed(uid(context), String(data?.cursor || "")));

export const similarCommunitiesFn = createServerFn({ method: "GET" })
  .validator((d: { communityId: string }) => d)
  .handler(async ({ data }) => (await dir()).similarCommunities(String(data?.communityId || "")));

export const communityOptionsFn = createServerFn({ method: "GET" })
  .handler(async () => (await dir()).communityOptions());

export const staffCommunitiesFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await dir()).listAllCommunitiesForStaff(uid(context)));

export const staffSaveCommunityFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => (await dir()).saveCommunity(uid(context), data));

export const staffLocationOptionsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await dir()).locationOptions(uid(context)));
