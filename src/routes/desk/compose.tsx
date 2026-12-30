import { createFileRoute } from "@tanstack/react-router";
import { AdminArticleCompose } from "@/components/admin-article-compose";
import { RequireAuth } from "@/lib/auth/gates";
import { useEffect, useState } from "react";
import { useFranchiseOptions } from "@/components/franchise-picker";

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
  const [loadErr, setLoadErr] = useState("");
  const franchise = useFranchiseOptions(true);

  useEffect(() => {
    if (!id) return;
    let live = true;
    void (async () => {
      try {
        const { adminLoadArticleFn } = await import("@/lib/news/author-compose-function");
        const story = await adminLoadArticleFn({ data: { id } });
        if (live) setInitial(story);
      } catch (e: any) {
        if (live) setLoadErr(e?.message || "This story could not be opened.");
      }
    })();
    return () => {
      live = false;
    };
  }, [id]);

  return (
    <RequireAuth redirectTo="/login">
      {loadErr ? <p role="alert" className="mx-auto max-w-3xl p-6 text-sm text-red-800">{loadErr}</p> : null}
      {id && !initial && !loadErr ? <p className="mx-auto max-w-3xl p-6 text-sm text-slate-500">Opening the story…</p> : null}
      {!id || initial ? (
        <AdminArticleCompose
          key={id || "new"}
          initial={id ? initial : undefined}
          franchises={franchise.options}
          franchisesLoading={franchise.loading}
          franchiseError={franchise.error}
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
                franchiseId: payload.franchiseId,
              },
            });
          }}
        />
      ) : null}
    </RequireAuth>
  );
}
