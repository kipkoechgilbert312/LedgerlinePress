import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome, getCourseNoteFn, markNoteCompleteFn } from "@/lib/news/api-functions";
import { btnClass } from "@/components/ui";
import { useState } from "react";

export const Route = createFileRoute("/courses/$slug/note/$noteId")({
  loader: async ({ params }) => {
    const home = await getHome();
    try {
      const data = await getCourseNoteFn({ data: { noteId: params.noteId } });
      return { chrome: home.chrome, ...data, slug: params.slug, error: null };
    } catch (e: any) {
      return { chrome: home.chrome, note: null, course: null, slug: params.slug, error: String(e?.message || e) };
    }
  },
  component: NotePage,
});

function NotePage() {
  const { chrome, note, course, slug, error } = Route.useLoaderData();
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  if (error || !note) {
    return (
      <SiteFrame chrome={chrome}>
        <div className="mx-auto max-w-2xl px-3 py-10">
          <p className="text-claret">{error || "Note not found"}</p>
          <Link to="/courses/$slug/learn" params={{ slug }} className="mt-4 inline-block text-sm text-claret underline">
            ← Back to learning path
          </Link>
          <p className="mt-4 text-sm">
            <Link to="/join" className="font-semibold text-claret">Register</Link> or{" "}
            <Link to="/login" className="font-semibold text-claret">sign in</Link> if needed.
          </p>
        </div>
      </SiteFrame>
    );
  }

  async function done() {
    setBusy(true);
    try {
      await markNoteCompleteFn({ data: { noteId: note.id } });
      setMsg("Marked complete.");
    } catch (e: any) {
      setMsg(String(e?.message || e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <SiteFrame chrome={chrome}>
      <article className="mx-auto max-w-2xl px-3 py-8">
        <Link to="/courses/$slug/learn" params={{ slug }} className="text-sm text-claret">
          ← {course?.title || "Course"}
        </Link>
        <h1 className="mt-3 font-serif text-2xl text-ink">{note.title}</h1>
        <div className="prose mt-6 max-w-none whitespace-pre-wrap">{note.body_md}</div>
        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" className={btnClass} disabled={busy} onClick={() => void done()}>
            Mark as completed
          </button>
          <Link to="/courses/$slug/learn" params={{ slug }} className="rounded-lg border border-line px-4 py-2 text-sm font-semibold">
            Back to path
          </Link>
        </div>
        {msg ? <p className="mt-3 text-sm text-green-800">{msg}</p> : null}
      </article>
    </SiteFrame>
  );
}
