import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { RequireAuth } from "@/lib/auth/gates";
import { AuthorSimpleCompose } from "@/components/author-simple-compose";

export const Route = createFileRoute("/author/compose")({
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
