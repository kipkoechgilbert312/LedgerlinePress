import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

/** The signed-in owner's listings in every status (the public list shows live ones only). */
export const myDirectoryListingsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const listings = await sql<Record<string, any>>`
      select * from directory_listings where user_id = ${context.userId} order by name limit 100
    `;
    return { listings };
  });
