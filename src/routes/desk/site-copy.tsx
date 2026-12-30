import { ServiceMetaPanel } from "@/components/service-meta-panel";
import { AdminNavLayoutPanel } from "@/components/admin-nav-layout-panel";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { COPY_DEFAULTS, getCopyFn, restoreTopNavFn, saveCopyFn } from "@/lib/site-copy";

export const Route = createFileRoute("/desk/site-copy")({ component: Page });

function Page() {
  const [copy, setCopy] = useState<Record<string, string>>(COPY_DEFAULTS);
  const [price, setPrice] = useState("");
  const [msg, setMsg] = useState("");
  const [find, setFind] = useState("");
  const [changed, setChanged] = useState<Record<string, string>>({});
  useEffect(() => { void getCopyFn().then(setCopy).catch(() => setMsg("Could not load saved text.")); }, []);
  const run = (p: Promise<unknown>, done: string) => p.then(() => setMsg(done)).catch((e) => setMsg(e.message));
  return (
    <main className="mx-auto max-w-2xl space-y-4 p-4">
      <a href="/desk" className="text-sm font-bold">← Back to admin dashboard</a>
      <h1>Website text and CV price</h1>
      <p className="text-sm text-mute">Jobs sections: title ; rule or keywords separated by | ; cards, hero, ranked, list, chips, tiles, gradient, midnight, timeline, zigzag, magazine, ticket, snap, mosaic, bubbles, ribbon, outline, pastel, stack, banner.</p>
      <p className="text-sm text-mute">Events sections: title ; rule or category ; style (poster, spotlight, flyer, film, cards, hero, ranked, list, chips, tiles, gradient, midnight, timeline, zigzag, magazine, ticket, snap, mosaic, bubbles, ribbon, outline, pastel, stack, banner).</p>
      <p className="text-sm text-mute">Section styles: one line per category, written as slug | magazine, grid, spotlight or timeline | description.</p>
      <input type="search" placeholder="Search any text on the site" className="w-full rounded border border-line bg-card p-2" value={find} onChange={(e) => setFind(e.target.value)} />
      {Object.keys(COPY_DEFAULTS).filter((k) => (k + " " + copy[k]).toLowerCase().includes(find.toLowerCase())).map((k) => (
        <label key={k} className="block text-sm font-bold">
          {k.replaceAll("_", " ")}
          <textarea rows={k.endsWith("categories") || k.endsWith("sections") || k.endsWith("styles") ? 14 : k.endsWith("points") ? 5 : 2} className="mt-1 w-full rounded border border-line bg-card p-2 font-normal" value={copy[k]} onChange={(e) => { setCopy({ ...copy, [k]: e.target.value }); setChanged((c) => ({ ...c, [k]: e.target.value })); }} />
        </label>
      ))}
      <label className="block text-sm font-bold">
        New CV download price in KES (leave blank to keep)
        <input type="number" min="1" className="mt-1 w-full rounded border border-line bg-card p-2" value={price} onChange={(e) => setPrice(e.target.value)} />
      </label>
      <button className="rounded-lg bg-navy px-4 py-2 font-bold text-white" onClick={() => run(saveCopyFn({ data: { copy: changed, price: Number(price) || undefined } }), "Saved.")}>Save</button>{" "}
      <button className="rounded-lg border border-line px-4 py-2 font-bold" onClick={() => run(restoreTopNavFn(), "Top bar links restored.")}>Restore top bar links</button>
      <p role="status">{msg}</p>
      <AdminNavLayoutPanel />
      <ServiceMetaPanel />
    </main>
  );
}
