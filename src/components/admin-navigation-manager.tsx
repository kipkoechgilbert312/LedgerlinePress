import { useEffect, useState } from "react";
import { adminListAllNavLinksFn } from "@/lib/news/nav-layout-function";
import { getNavLayoutFn, adminSaveNavSectionFn, adminDeleteNavSectionFn, adminSaveNavPlacementFn, adminSaveNavBrandFn, adminApplySuggestedLayoutFn } from "@/lib/news/nav-layout-manager";

const HEX = /^#[0-9a-f]{6}$/i;
const BRAND_FIELDS: [keyof BrandState, string][] = [
  ["header", "Header"],
  ["accent", "Accent (active and buttons)"],
  ["highlight", "Highlight (section numbers)"],
  ["divider", "Dividers"],
  ["text", "Text"],
];
type BrandState = { header: string; accent: string; highlight: string; divider: string; text: string };

/** Admin control for the site navigation: brand colours, sections, and where each link sits. */
export function NavigationManager() {
  const [layout, setLayout] = useState<any>(null);
  const [links, setLinks] = useState<any[]>([]);
  const [brand, setBrand] = useState<BrandState | null>(null);
  const [newSection, setNewSection] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const [l, all]: any[] = await Promise.all([getNavLayoutFn(), adminListAllNavLinksFn()]);
    setLayout(l);
    setBrand(l.brand);
    const rows = Array.isArray(all) ? all : all?.links || [];
    setLinks(rows.filter((r: any) => !r.location || r.location === "top"));
  };

  useEffect(() => {
    void load().catch((e: any) => setMsg(e.message));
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

  if (!layout || !brand) return <section className="border border-line bg-card p-4 text-sm">Loading navigation…</section>;

  const placementOf = (id: string) => layout.assignments[id] || { section_id: "", pinned: false, sort_order: 100 };
  const sectionTitle = (id: string) => layout.sections.find((s: any) => s.id === id)?.title || "Also on Ledgerline";

  return (
    <section className="space-y-6 border border-line bg-card p-4 text-sm">
      <div>
        <h2 className="text-lg font-semibold">Site navigation</h2>
        <p className="mt-1 text-xs text-mute">
          The Explore menu groups links into these sections, in this order. Pinned links show in the top bar. Links with no section appear under "Also on Ledgerline".
        </p>
        <button
          type="button"
          disabled={busy}
          className="mt-2 underline"
          onClick={() => run(() => adminApplySuggestedLayoutFn(), "Starting layout applied. Review the sections below.")}
        >
          Apply the suggested starting layout
        </button>
      </div>

      <div className="space-y-2">
        <h3 className="font-semibold">Brand colours</h3>
        <div className="grid gap-2 sm:grid-cols-2">
          {BRAND_FIELDS.map(([key, label]) => (
            <label key={key} className="flex items-center gap-2">
              <span className="w-56">{label}</span>
              <input
                type="color"
                value={HEX.test(brand[key]) ? brand[key] : "#000000"}
                onChange={(e) => setBrand({ ...brand, [key]: e.target.value })}
                className="h-8 w-10 border border-line bg-paper"
                aria-label={label}
              />
              <input
                value={brand[key]}
                onChange={(e) => setBrand({ ...brand, [key]: e.target.value })}
                className="w-28 border border-line bg-paper px-2 py-1 font-mono"
              />
            </label>
          ))}
        </div>
        <button
          type="button"
          disabled={busy}
          className="underline"
          onClick={() => run(() => adminSaveNavBrandFn({ data: brand }), "Brand colours saved.")}
        >
          Save colours
        </button>
      </div>

      <div className="space-y-2 border-t border-line pt-4">
        <h3 className="font-semibold">Sections</h3>
        {layout.sections.map((s: any) => (
          <SectionRow key={s.id} section={s} busy={busy} onSave={(d) => run(() => adminSaveNavSectionFn({ data: { id: s.id, ...d } }), "Section saved.")} onDelete={() => run(() => adminDeleteNavSectionFn({ data: { id: s.id } }), "Section deleted. Its links are now under Also on Ledgerline.")} />
        ))}
        <div className="flex flex-wrap items-center gap-2">
          <input
            placeholder="New section name"
            value={newSection}
            onChange={(e) => setNewSection(e.target.value)}
            className="w-64 border border-line bg-paper px-2 py-1"
          />
          <button
            type="button"
            disabled={busy || newSection.trim().length < 2}
            className="underline"
            onClick={() => run(() => adminSaveNavSectionFn({ data: { title: newSection, sortOrder: 100 + layout.sections.length * 10, enabled: true } }), "Section added.").then(() => setNewSection(""))}
          >
            Add section
          </button>
        </div>
      </div>

      <div className="space-y-2 border-t border-line pt-4">
        <h3 className="font-semibold">Links</h3>
        {!links.length ? <p className="text-mute">No links yet. Add them in Navbar &amp; footer chrome.</p> : null}
        {links.map((l: any) => {
          const p = placementOf(String(l.id));
          return (
            <LinkRow
              key={l.id}
              link={l}
              placement={p}
              sections={layout.sections}
              currentSection={sectionTitle(p.section_id)}
              busy={busy}
              onSave={(d) => run(() => adminSaveNavPlacementFn({ data: { itemId: String(l.id), ...d } }), "Link placement saved.")}
            />
          );
        })}
      </div>

      {msg ? <p role="status" className="text-claret">{msg}</p> : null}
    </section>
  );
}

function SectionRow({ section, busy, onSave, onDelete }: { section: any; busy: boolean; onSave: (d: any) => void; onDelete: () => void }) {
  const [title, setTitle] = useState(section.title);
  const [order, setOrder] = useState(String(section.sort_order));
  const [enabled, setEnabled] = useState(section.enabled);
  return (
    <div className="flex flex-wrap items-center gap-2 border-t border-line pt-2">
      <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-64 border border-line bg-paper px-2 py-1" />
      <label className="flex items-center gap-1">
        Order
        <input type="number" value={order} onChange={(e) => setOrder(e.target.value)} className="w-20 border border-line bg-paper px-2 py-1" />
      </label>
      <label className="flex items-center gap-1">
        <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
        Shown
      </label>
      <button type="button" disabled={busy} className="underline" onClick={() => onSave({ title, sortOrder: Number(order), enabled })}>Save</button>
      <button type="button" disabled={busy} className="underline text-claret" onClick={() => window.confirm(`Delete "${section.title}"? Its links move to Also on Ledgerline.`) && onDelete()}>Delete</button>
    </div>
  );
}

function LinkRow({ link, placement, sections, currentSection, busy, onSave }: any) {
  const [section, setSection] = useState(placement.section_id);
  const [pinned, setPinned] = useState(placement.pinned);
  const [order, setOrder] = useState(String(placement.sort_order));
  return (
    <div className="flex flex-wrap items-center gap-2 border-t border-line pt-2">
      <span className="w-48 font-medium">{link.label}</span>
      <select value={section} onChange={(e) => setSection(e.target.value)} className="border border-line bg-paper px-2 py-1">
        <option value="">Also on Ledgerline</option>
        {sections.map((s: any) => (
          <option key={s.id} value={s.id}>{s.title}</option>
        ))}
      </select>
      <label className="flex items-center gap-1">
        <input type="checkbox" checked={pinned} onChange={(e) => setPinned(e.target.checked)} />
        Top bar
      </label>
      <label className="flex items-center gap-1">
        Order
        <input type="number" value={order} onChange={(e) => setOrder(e.target.value)} className="w-20 border border-line bg-paper px-2 py-1" />
      </label>
      <button type="button" disabled={busy} className="underline" onClick={() => onSave({ sectionId: section, pinned, sortOrder: Number(order) })}>Save</button>
      <span className="text-xs text-mute">now: {currentSection}</span>
    </div>
  );
}
