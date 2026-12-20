import { createFileRoute } from "@tanstack/react-router";
import { AdminArticleCompose } from "@/components/admin-article-compose";
import { RequireAuth } from "@/lib/auth/gates";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/desk/compose")({
  validateSearch: (s: Record<string, unknown>) => ({
    id: typeof s.id === "string" ? s.id : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Compose · Desk · LedgerlinePress" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DeskComposePage,
});

function DeskComposePage() {
  const { id } = Route.useSearch();
  const [initial, setInitial] = useState<any>(undefined);

  useEffect(() => {
    if (!id) return;
    void (async () => {
      try {
        const res = await fetch(`/api/v1/article-edit?id=${encodeURIComponent(id)}`).catch(() => null);
        if (res && res.ok) {
          const j = await res.json();
          setInitial({
            id: j.id,
            title: j.title,
            dek: j.dek || "",
            bodyHtml: j.body_html || j.body_md || "",
            photos: j.photos || [],
            topic: j.topic || "",
            premium: !!j.premium,
            monetized: !!j.monetized,
            coverUrl: j.cover_url || "",
            status: j.status || "draft",
          });
        } else {
          setInitial({ id, title: "", bodyHtml: "", photos: [] });
        }
      } catch {
        setInitial({ id, title: "", bodyHtml: "", photos: [] });
      }
    })();
  }, [id]);

  return (
    <RequireAuth redirectTo="/login">
      <AdminArticleCompose
        initial={id ? initial : undefined}
        onSave={async (payload) => {
          const { adminSaveArticleFn } = await import("@/lib/news/author-compose-function");
          await adminSaveArticleFn({
            data: {
              id: payload.id,
              title: payload.title,
              dek: payload.dek,
              bodyHtml: payload.bodyHtml,
              photos: payload.photos,
              topic: payload.topic,
              premium: payload.premium,
              monetized: payload.monetized,
              status: payload.status,
              coverUrl: payload.coverUrl,
            },
          });
        }}
      />
    </RequireAuth>
  );
}
