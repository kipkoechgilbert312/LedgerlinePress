import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/admin-read")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const { getSessionUser } = await import("@/lib/auth/verify.server");
          const token = request.headers.get("authorization")?.replace(/^Bearer /, "") || undefined;
          const user: any = await getSessionUser(token);
          if (!user?.id) return Response.json({ error: "Please sign in again." }, { status: 401 });
          const { getSql } = await import("@/lib/db");
          const found: any = await (await getSql()).query(`select role from profiles where user_id = $1 limit 1`, [user.id]);
          if (!["admin", "super_admin", "editor"].includes(String(found[0]?.role))) {
            return Response.json({ error: "Admins only." }, { status: 403 });
          }
          const { what } = (await request.json()) as { what: string };
          if (what === "cmsPages") {
            const m = await import("@/lib/news/cms-pages");
            return Response.json({ data: await m.listCmsPages() });
          }
          const m = await import("@/lib/news/recipe-admin.server");
          if (what === "recipeCategories") return Response.json({ data: await m.listRecipeCategories(true) });
          return Response.json({ error: "Unknown request." }, { status: 400 });
        } catch (e) {
          return Response.json({ error: e instanceof Error ? e.message : "Server error" }, { status: 500 });
        }
      },
    },
  },
});
