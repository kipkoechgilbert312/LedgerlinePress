import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { RequireAuth } from "@/lib/auth/gates";
import { AuthorSimpleCompose } from "@/components/author-simple-compose";
import { AuthorRecipeCompose } from "@/components/author-recipe-compose";

export const Route = createFileRoute("/author/compose")({
  validateSearch: (search: Record<string, unknown>) => ({
    format: search.format === "recipe" ? ("recipe" as const) : ("article" as const),
  }),
  head: () => ({
    meta: [
      { title: "Create article · Author · LedgerlinePress" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthorComposePage,
});

function AuthorComposePage() {
  const navigate = useNavigate();
  const { format } = Route.useSearch();

  if (format === "recipe") {
    return (
      <RequireAuth redirectTo="/login/author">
        <div className="fixed inset-0 z-[80] overflow-y-auto bg-white">
          <AuthorRecipeCompose
            onSubmitted={(status) => {
              if (status === "pending") void navigate({ to: "/author/dashboard" });
            }}
          />
        </div>
      </RequireAuth>
    );
  }

  return (
    <RequireAuth redirectTo="/login/author">
      <div className="fixed inset-0 z-[80] overflow-y-auto bg-white">
        <AuthorSimpleCompose
          onSubmit={async (payload) => {
            const { authorSubmitArticleFn } = await import("@/lib/news/author-compose-function");
            const res = await authorSubmitArticleFn({
              data: {
                title: payload.title,
                bodyHtml: payload.bodyHtml,
                photos: payload.photos,
                thumbMode: payload.thumbMode,
                topic: payload.topic,
                status: payload.status || "pending",
                id: payload.id,
              },
            });
            try {
              localStorage.removeItem("ll-author-compose-draft");
            } catch {
              /* */
            }
            if (payload.status === "pending") {
              void navigate({ to: "/author/dashboard" });
            }
            return res;
          }}
        />
      </div>
    </RequireAuth>
  );
}
