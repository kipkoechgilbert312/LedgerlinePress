import { useEffect, useState } from "react";
import { btnClass, inputClass } from "@/components/ui";
import { addStoryListingFn, listStoryListingsFn, removeStoryListingFn } from "@/lib/news/story-links-function";
import { parseListingUrl } from "@/lib/news/internal-links";

/**
 * Editor control for curated listing links. Staff or the story's author paste a
 * public event, job or business link. The server checks it is public before saving.
 */
export function StoryListingsEditor({ articleId, disabled }: { articleId: string; disabled?: boolean }) {
  const [rows, setRows] = useState<{ type: string; targetId: string; title: string; url: string; label: string }[]>([]);
  const [link, setLink] = useState("");
  const [label, setLabel] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const load = () =>
    listStoryListingsFn({ data: { articleId } })
      .then((r: any) => setRows(Array.isArray(r) ? r : []))
      .catch((e: any) => setErr(e?.message || "Could not load listings"));

  useEffect(() => {
    if (articleId) void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [articleId]);

  if (!articleId) {
    return <p className="text-xs text-mute">Save the story first, then you can link related events, jobs and businesses.</p>;
  }

  async function add() {
    setMsg("");
    setErr("");
    const ref = parseListingUrl(link);
    if (!ref) {
      setErr("Paste a public link to an event, a job or a business, for example /event/… or /jobs/….");
      return;
    }
    try {
      const r: any = await addStoryListingFn({ data: { articleId, type: ref.type, key: ref.key, label } });
      setMsg(`Linked: ${r?.title || "listing"}`);
      setLink("");
      setLabel("");
      await load();
    } catch (e: any) {
      setErr(e?.message || "Could not add this listing");
    }
  }

  async function remove(type: string, targetId: string) {
    try {
      await removeStoryListingFn({ data: { articleId, type, targetId } });
      await load();
    } catch (e: any) {
      setErr(e?.message || "Could not remove listing");
    }
  }

  return (
    <div className="space-y-2 rounded-xl border border-line p-3">
      <p className="text-xs font-semibold text-ink">Related on LedgerlinePress</p>
      <p className="text-xs text-mute">Only public events, jobs and verified businesses can be linked. The listing is shown under the story.</p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input className={inputClass + " flex-1"} disabled={disabled} value={link} placeholder="Paste a listing link, for example /event/nairobi-expo" onChange={(e) => setLink(e.target.value)} />
        <input className={inputClass + " sm:w-56"} disabled={disabled} value={label} placeholder="Optional label" onChange={(e) => setLabel(e.target.value)} />
        <button type="button" className={btnClass} disabled={disabled || !link.trim()} onClick={() => void add()}>
          Link
        </button>
      </div>
      {msg ? <p className="text-xs text-green-800">{msg}</p> : null}
      {err ? <p className="text-xs text-claret">{err}</p> : null}
      {rows.length ? (
        <ul className="divide-y text-sm">
          {rows.map((r) => (
            <li key={`${r.type}-${r.url}`} className="flex items-center justify-between gap-3 py-1.5">
              <span className="min-w-0 truncate">
                <span className="text-xs uppercase text-mute">{r.type}</span> {r.label || r.title}
              </span>
              <button type="button" className="shrink-0 text-xs font-semibold text-claret underline" disabled={disabled} onClick={() => void remove(r.type, r.targetId)}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
