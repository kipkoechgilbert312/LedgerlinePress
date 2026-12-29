/** Desk: choose the EventsHub editor's picks and their order. Admins only; every change is audited. */
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { editorPickCandidatesFn, setEditorPickFn } from "@/lib/news/events-discovery-function";

export const Route = createFileRoute("/desk/eventshub-picks")({
  head: () => ({ meta: [{ title: "EventsHub editor's picks · Desk" }, { name: "robots", content: "noindex" }] }),
  component: EditorPicks,
});

function EditorPicks() {
  const [events, setEvents] = useState<any[] | null>(null);
  const [msg, setMsg] = useState("");
  const load = () => editorPickCandidatesFn().then((r: any) => setEvents(Array.isArray(r) ? r : [])).catch((e: any) => setMsg(e?.message || "Could not load events."));
  useEffect(() => {
    void load();
  }, []);

  const save = (id: string, pick: boolean, order: number) =>
    setEditorPickFn({ data: { eventId: id, pick, order } })
      .then(() => {
        setMsg(pick ? "Editor's pick saved." : "Removed from editor's picks.");
        return load();
      })
      .catch((e: any) => setMsg(e?.message || "Could not save."));

  const picks = (events || []).filter((e) => e.isEditorPick).sort((a, b) => a.editorOrder - b.editorOrder);
  const others = (events || []).filter((e) => !e.isEditorPick);

  return (
    <main className="mx-auto max-w-5xl p-4 sm:p-6">
      <h1 className="font-serif text-2xl font-bold">EventsHub editor's picks</h1>
      <p className="mt-1 max-w-2xl text-sm text-neutral-600">
        Only events chosen here are shown as editor's picks. The first pick is the homepage hero when it is set.
      </p>
      {msg ? <p role="status" className="mt-3 rounded-md bg-neutral-100 p-2 text-sm">{msg}</p> : null}
      {!events ? <p className="mt-4 text-sm text-neutral-500">Loading…</p> : null}

      {events ? (
        <>
          <section className="mt-6">
            <h2 className="text-lg font-semibold">Current picks ({picks.length})</h2>
            <ul className="mt-2 divide-y">
              {picks.map((e) => (
                <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <span className="font-medium">{e.title}</span>
                  <span className="flex items-center gap-2 text-sm">
                    Position
                    <input type="number" min={0} max={999} defaultValue={e.editorOrder} aria-label={`Position of ${e.title}`} className="w-20 rounded border px-2 py-1" id={`order-${e.id}`} />
                    <button className="underline" onClick={() => void save(e.id, true, Number((document.getElementById(`order-${e.id}`) as HTMLInputElement)?.value || 0))}>Save</button>
                    <button className="text-rose-700 underline" onClick={() => void save(e.id, false, 0)}>Remove</button>
                  </span>
                </li>
              ))}
              {!picks.length ? <li className="py-3 text-sm text-neutral-500">No editor's picks yet.</li> : null}
            </ul>
          </section>
          <section className="mt-8">
            <h2 className="text-lg font-semibold">Add a pick</h2>
            <ul className="mt-2 divide-y">
              {others.map((e) => (
                <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <span>{e.title}</span>
                  <button className="underline" onClick={() => void save(e.id, true, picks.length)}>Make editor's pick</button>
                </li>
              ))}
              {!others.length ? <li className="py-3 text-sm text-neutral-500">Every upcoming event is already a pick.</li> : null}
            </ul>
          </section>
        </>
      ) : null}
    </main>
  );
}
