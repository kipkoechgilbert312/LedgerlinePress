import { useEffect, useState } from "react";
import { addCreativeFn, listCreativesFn, removeCreativeFn } from "@/lib/news/ad-advertiser";
import { ImageUploadField } from "@/components/image-upload-field";
import { Panel, errText } from "@/components/ad-dashboard";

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
    <div className="adv-stack">
      <Panel title="Upload a creative">
        <div className="adv-form">
          <ImageUploadField label="Image" value={newUrl} onChange={setNewUrl} />
          {newUrl ? <div className="adv-row"><button type="button" className="adv-btn adv-btn-sm" onClick={() => void addToLibrary()}>Save to library</button></div> : null}
        </div>
      </Panel>

      <div className="adv-toolbar">
        <div className="adv-field is-fixed">
          <span className="adv-label">Show</span>
          <select aria-label="Creative filter" className="adv-input" style={{ width: "auto" }} value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">All images</option>
            <option value="used">In use</option>
            <option value="unused">Not in use</option>
          </select>
        </div>
      </div>
      {msg ? <p role="status" className="adv-muted">{msg}</p> : null}

      <div className="adv-creatives">
        {shown.map((r) => (
          <figure key={r.url} className="adv-creative" style={{ margin: 0 }}>
            <img src={r.url} alt="Uploaded advert image" className="adv-creative-img" loading="lazy" />
            <figcaption className="adv-creative-links">
              <button type="button" className="adv-btn-link" onClick={() => onUse(r.url)}>Use in new campaign</button>
              {r.used ? (
                <span className="adv-badge adv-badge-blue">In use</span>
              ) : (
                <button
                  type="button"
                  className="adv-btn-link"
                  onClick={() => window.confirm("Remove from library?") && void removeCreativeFn({ data: { url: r.url } }).then(load).catch((e) => setMsg(errText(e)))}
                >
                  Remove
                </button>
              )}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
