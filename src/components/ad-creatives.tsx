import { useEffect, useState } from "react";
import { listCreativesFn, removeCreativeFn } from "@/lib/news/ad-advertiser";

export function AdCreatives({ onUse }: { onUse: (url: string) => void }) {
  const [rows, setRows] = useState<any[]>([]);
  const [msg, setMsg] = useState("Loading…");
  const load = () =>
    listCreativesFn()
      .then((r: any) => { setRows(r); setMsg(r.length ? "" : "No images yet. Upload one while creating a campaign."); })
      .catch((e: any) => setMsg(e.message));
  useEffect(() => { void load(); }, []);
  return (
    <section className="space-y-2 text-sm">
      <h2 className="font-semibold">Creative library</h2>
      {msg ? <p role="status">{msg}</p> : null}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {rows.map((r) => (
          <figure key={r.url} className="border border-line bg-card p-2">
            <img src={r.url} alt="Uploaded advert image" className="h-28 w-full object-contain" />
            <figcaption className="mt-2 flex flex-wrap gap-3">
              <button type="button" className="underline" onClick={() => onUse(r.url)}>Use in new campaign</button>
              {r.used ? <span className="text-mute">In use</span> : (
                <button type="button" className="underline" onClick={() => window.confirm("Remove from library?") && void removeCreativeFn({ data: { url: r.url } }).then(load).catch((e: any) => setMsg(e.message))}>Remove</button>
              )}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
