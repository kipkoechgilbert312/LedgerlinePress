import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

export const updateAdminProfileFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      displayName?: string;
      newEmail?: string;
      currentPassword?: string;
      newPassword?: string;
    }) => d,
  )
  .handler(async ({ data, context }) =>
    (await import("./admin-profile.server")).updateAdminProfile(context.userId, data),
  );
