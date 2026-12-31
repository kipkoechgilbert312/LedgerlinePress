import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { RequireAuth } from "@/lib/auth/gates";
import { AuthorSimpleCompose } from "@/components/author-simple-compose";
import { AuthorRecipeCompose } from "@/components/author-recipe-compose";
import { useFranchiseOptions } from "@/components/franchise-picker";
import { useFranchisePolicy } from "@/components/franchise-policy";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/author/compose")({
  validateSearch: (search: Record<string, unknown>) => ({
    edit: typeof search.edit === "string" ? search.edit : undefined,
    format:
      search.format === "recipe"
        ? ("recipe" as const)
        : search.format === "franchise"
          ? ("franchise" as const)
          : ("article" as const),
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
  const { format, edit } = Route.useSearch();
  const franchise = useFranchiseOptions(format !== "recipe");
  const fp = useFranchisePolicy();
  const [existing, setExisting] = useState<any>(undefined);
  const [loadErr, setLoadErr] = useState("");

  useEffect(() => {
    if (!edit) return;
    let live = true;
    void (async () => {
      try {
        const { authorLoadStoryFn } = await import("@/lib/news/author-compose-function");
        const story = await authorLoadStoryFn({ data: { id: edit } });
        if (live) setExisting(story);
      } catch (e: any) {
        if (live) setLoadErr(e?.message || "This story could not be opened.");
      }
    })();
    return () => {
      live = false;
    };
  }, [edit]);

  if (format === "franchise" && fp.loaded && !fp.canCreate) {
    return (
      <RequireAuth redirectTo="/login/author">
        <div className="mx-auto max-w-xl p-8 text-center">
          <h1 className="font-serif text-2xl font-semibold text-ink">Franchise stories are closed</h1>
          <p className="mt-2 text-sm text-slate-600">Editors have paused franchise submissions for now. You can still write regular articles.</p>
          <Link to="/author/compose" className="mt-4 inline-block rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white no-underline">Write an article</Link>
        </div>
      </RequireAuth>
    );
  }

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
        {loadErr ? <p role="alert" className="p-6 text-sm text-red-800">{loadErr}</p> : null}
        {edit && !existing && !loadErr ? <p className="p-6 text-sm text-slate-500">Opening your story…</p> : null}
        {!edit || existing ? (
        <AuthorSimpleCompose
          key={existing?.id || "new"}
          initial={existing}
          franchises={franchise.options}
          franchisesLoading={franchise.loading}
          franchiseError={franchise.error}
          franchiseMode={format === "franchise" ? "required" : "optional"}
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
                dek: payload.dek,
                franchiseId: payload.franchiseId,
              },
            });
            try {
              localStorage.removeItem("ll-author-compose-draft");
            } catch {
              /* */
            }
            if (payload.status === "pending") {
              void navigate({ to: "/author/dashboard" });
            } else if (res?.id) {
              // A saved draft keeps its id, so the next save updates it instead of creating another.
              setExisting({
                id: res.id,
                title: payload.title,
                bodyHtml: payload.bodyHtml,
                photos: payload.photos,
                thumbMode: payload.thumbMode,
                topic: payload.topic,
                dek: payload.dek,
                franchiseId: payload.franchiseId,
              });
            }
            return res;
          }}
        />
        ) : null}
      </div>
    </RequireAuth>
  );
}
