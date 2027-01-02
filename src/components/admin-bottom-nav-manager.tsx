import { useEffect, useState } from "react";
import { adminListBottomNavFn, adminSaveBottomNavItemFn, adminDeleteBottomNavItemFn } from "@/lib/news/bottom-nav-manager";
import { BOTTOM_ICONS, BOTTOM_KINDS, BOTTOM_MAX_ENABLED } from "@/lib/news/bottom-nav";

/** Admin control for the phone's bottom bar: add, edit, reorder, show or hide items. */
export function BottomNavManager() {
  const [items, setItems] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const load = () =>
    adminListBottomNavFn()
      .then((r: any) => setItems(r))
      .catch((e: any) => setMsg(e.message));

  useEffect(() => {
    void load();
  }, []);

  const run = async (fn: () => Promise<any>, done: string) => {
    setBusy(true);
    setMsg("");
    try {
      await fn();
      setMsg(done);
      await load();
    } catch (e: any) {
      setMsg(e.message);
    } finally {
      setBusy(false);
    }
  };

  const enabledCount = items.filter((i) => i.enabled).length;
  const blank = { id: "", label: "", icon: "bookmark", href: "/", kind: "link", sortOrder: 100 + items.length * 10, enabled: true };

  return (
    <section className="space-y-4 border border-line bg-card p-4 text-sm">
      <div>
        <h2 className="text-lg font-semibold">Phone bottom bar</h2>
        <p className="mt-1 text-xs text-mute">
          Shown on phones, in this order. Up to {BOTTOM_MAX_ENABLED} items are on at once ({enabledCount} now). Choose "Menu" to open the sections drawer,
          "Home" to turn into Refresh while someone reads a story, or "My Space" to send each user to their own space.
        </p>
      </div>

      {items.map((it) => (
        <BottomItemRow
          key={it.id}
          item={it}
          busy={busy}
          onSave={(d) => run(() => adminSaveBottomNavItemFn({ data: { id: it.id, ...d } }), "Saved.")}
          onDelete={() => run(() => adminDeleteBottomNavItemFn({ data: { id: it.id } }), "Item removed.")}
        />
      ))}

      <div className="space-y-2 border-t border-line pt-3">
        <h3 className="font-semibold">Add an item</h3>
        <BottomItemRow
          key="new"
          item={blank}
          isNew
          busy={busy}
          onSave={(d) => run(() => adminSaveBottomNavItemFn({ data: d }), "Item added.").then(() => load())}
          onDelete={() => undefined}
        />
      </div>

      {msg ? <p role="status" className="text-claret">{msg}</p> : null}
    </section>
  );
}

function BottomItemRow({ item, isNew, busy, onSave, onDelete }: { item: any; isNew?: boolean; busy: boolean; onSave: (d: any) => void; onDelete: () => void }) {
  const [label, setLabel] = useState(item.label);
  const [icon, setIcon] = useState(item.icon);
  const [kind, setKind] = useState(item.kind);
  const [href, setHref] = useState(item.href);
  const [order, setOrder] = useState(String(item.sortOrder ?? item.sort_order));
  const [enabled, setEnabled] = useState(item.enabled);
  const needsHref = kind === "link";
  return (
    <div className="flex flex-wrap items-center gap-2 border-t border-line pt-2">
      <input placeholder="Label" value={label} onChange={(e) => setLabel(e.target.value)} className="w-32 border border-line bg-paper px-2 py-1" />
      <select value={icon} onChange={(e) => setIcon(e.target.value)} className="border border-line bg-paper px-2 py-1">
        {BOTTOM_ICONS.map((i) => <option key={i} value={i}>{i}</option>)}
      </select>
      <select value={kind} onChange={(e) => setKind(e.target.value)} className="border border-line bg-paper px-2 py-1">
        {BOTTOM_KINDS.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}
      </select>
      {needsHref ? (
        <input placeholder="/page" value={href} onChange={(e) => setHref(e.target.value)} className="w-48 border border-line bg-paper px-2 py-1" />
      ) : null}
      <label className="flex items-center gap-1">
        Order
        <input type="number" value={order} onChange={(e) => setOrder(e.target.value)} className="w-20 border border-line bg-paper px-2 py-1" />
      </label>
      <label className="flex items-center gap-1">
        <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
        On
      </label>
      <button
        type="button"
        disabled={busy || label.trim().length === 0}
        className="underline"
        onClick={() => onSave({ label, icon, kind, href: needsHref ? href : "/", sortOrder: Number(order), enabled })}
      >
        {isNew ? "Add" : "Save"}
      </button>
      {!isNew ? (
        <button type="button" disabled={busy} className="underline text-claret" onClick={() => window.confirm(`Remove "${item.label}" from the phone bar?`) && onDelete()}>
          Remove
        </button>
      ) : null}
    </div>
  );
}
