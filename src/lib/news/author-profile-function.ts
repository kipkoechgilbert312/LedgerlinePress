import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

export const getMyAuthorProfileFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) =>
    (await import("./author-profile.server")).getMyAuthorProfileFn({ context })
  ) as any;

export const updateMyAuthorProfileFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    displayName?: string;
    handle?: string;
    email?: string;
    avatarUrl?: string;
    bio?: string;
  }) => d)
  .handler(async ({ data, context }) =>
    (await import("./author-profile.server")).updateMyAuthorProfileFn({ data, context })
  ) as any;
