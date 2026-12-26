import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

/** Signed-in user updates their own display name. */
export const updateMyProfileFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { displayName?: string }) => ({
    displayName: String(d?.displayName ?? "").trim().slice(0, 80),
  }))
  .handler(async ({ data, context }) => {
    if (!data.displayName) throw new Error("Display name is required.");
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    await sql`update profiles set display_name = ${data.displayName} where user_id = ${context.userId}`;
    return { ok: true, displayName: data.displayName };
  });
