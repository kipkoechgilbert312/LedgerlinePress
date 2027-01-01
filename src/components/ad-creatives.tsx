import { useEffect, useState } from "react";
import { addCreativeFn, listCreativesFn, removeCreativeFn } from "@/lib/news/ad-advertiser";
import { ImageUploadField } from "@/components/image-upload-field";
import { btnClass, inputClass } from "@/components/ui";
import { errText } from "@/components/ad-dashboard";

/** Creative library: upload images once, reuse them in any campaign. */
export function AdCreatives({ onUse }: { onUse: (url: string) => void }) {
  const [rows, setRows] = useState<any[]>([]);
  const [filter, setFilter] = useState("all");
  const [newUrl, setNewUrl] = useState("");
  const [msg, setMsg] = useState("Loading…");

  const load = () =>
    listCreativesFn()
      .then((r: any) => {
        setRows(r || []);
        setMsg(r?.length ? "" : "No images yet. Upload one above to start your library.");
      })
      .catch((e) => setMsg(errText(e)));

  useEffect(() => {
    void load();
  }, []);

  const shown = rows.filter((r) => filter === "all" || (filter === "used" ? r.used : !r.used));

  async function addToLibrary() {
    try {
      await addCreativeFn({ data: { url: newUrl } });
      setNewUrl("");
      setMsg("Added to your library.");
      await load();
    } catch (e) {
      setMsg(errText(e));
    }
  }

  return (
    <section className="space-y-4 text-sm">
      <div className="space-y-3 rounded-xl border border-line bg-card p-4">
        <h2 className="font-semibold text-ink">Upload a creative</h2>
        <ImageUploadField label="Image" value={newUrl} onChange={setNewUrl} />
        {newUrl ? <button type="button" className={btnClass + " h-9 text-sm"} onClick={() => void addToLibrary()}>Save to library</button> : null}
      </div>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-semibold text-ink">Your library</h2>
        <select aria-label="Creative filter" className={inputClass + " h-9 w-auto text-sm"} value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All images</option>
          <option value="used">In use</option>
          <option value="unused">Not in use</option>
        </select>
      </div>
      {msg ? <p role="status" className="text-mute">{msg}</p> : null}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {shown.map((r) => (
          <figure key={r.url} className="border border-line bg-card p-2">
            <img src={r.url} alt="Uploaded advert image" className="h-28 w-full object-contain" />
            <figcaption className="mt-2 flex flex-wrap gap-3">
              <button type="button" className="underline" onClick={() => onUse(r.url)}>Use in new campaign</button>
              {r.used ? (
                <span className="text-mute">In use</span>
              ) : (
                <button
                  type="button"
                  className="underline"
                  onClick={() => window.confirm("Remove from library?") && void removeCreativeFn({ data: { url: r.url } }).then(load).catch((e) => setMsg(errText(e)))}
                >
                  Remove
                </button>
              )}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
