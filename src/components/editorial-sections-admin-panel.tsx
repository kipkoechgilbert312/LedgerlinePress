/**
 * Desk: manage editorial sections / collections (DB-driven, not hardcoded homepage).
 */
import { useEffect, useState, type DragEvent } from "react";
import {
  listEditorialSectionsFn,
  saveEditorialSectionFn,
  reorderEditorialSectionsFn,
  seedEditorialSectionsFn,
  addEditorialSectionItemFn,
  removeEditorialSectionItemFn,
  listEditorialSectionItemsFn,
} from "@/lib/news/api-functions";
import { btnClass, btnLine, inputClass, areaClass, Field } from "@/components/ui";

export function EditorialSectionsAdminPanel() {
  const [sections, setSections] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState<any>(null);
  const [items, setItems] = useState<any[]>([]);
  const [slugInput, setSlugInput] = useState("");

  async function refresh() {
    try {
      const list = await listEditorialSectionsFn({ data: { includeArchived: true } });
      setSections(Array.isArray(list) ? list : []);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Load failed");
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  async function loadItems(sectionId: string) {
    try {
      const rows = await listEditorialSectionItemsFn({ data: { sectionId } });
      setItems(Array.isArray(rows) ? rows : []);
    } catch {
      setItems([]);
    }
  }

  async function seed() {
    setBusy(true);
    setMsg("");
    try {
      await seedEditorialSectionsFn();
      setMsg("Catalogue seeded (existing sections kept).");
      await refresh();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Seed failed");
    } finally {
      setBusy(false);
    }
  }

  async function saveSelected() {
    if (!selected) return;
    setBusy(true);
    setMsg("");
    try {
      await saveEditorialSectionFn({ data: selected });
      setMsg("Section saved.");
      await refresh();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  const [dragIdx, setDragIdx] = useState<number | null>(null);

  async function persistOrder(next: any[]) {
    setSections(next);
    setBusy(true);
    try {
      await reorderEditorialSectionsFn({ data: { ids: next.map((s) => s.id) } });
      setMsg("Order updated.");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Reorder failed");
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  function onDragStart(idx: number) {
    setDragIdx(idx);
  }

  function onDragOver(e: DragEvent, idx: number) {
    e.preventDefault();
    if (dragIdx === null || dragIdx === idx) return;
  }

  function onDrop(idx: number) {
    if (dragIdx === null || dragIdx === idx) {
      setDragIdx(null);
      return;
    }
    const next = [...sections];
    const [item] = next.splice(dragIdx, 1);
    next.splice(idx, 0, item);
    setDragIdx(null);
    void persistOrder(next);
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl text-ink">Editorial sections</h2>
          <p className="mt-1 max-w-2xl text-sm text-mute">
            Homepage sections are driven by this panel. Set Selection mode to manual (only stories you pin), automatic (system ranks live content), or hybrid (your pins first, then automatic fill). Toggle Homepage visible, layout, order and max items. Seed full catalogue adds any missing labels without overwriting settings.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btnLine} disabled={busy} onClick={() => void seed()}>
            Seed full catalogue
          </button>
          <button
            type="button"
            className={btnClass + " bg-claret text-white"}
            disabled={busy}
            onClick={() =>
              setSelected({
                id: "",
                title: "New section",
                slug: "",
                description: "",
                groupKey: "editorial",
                selectionMode: "manual",
                layout: "grid",
                maxItems: 6,
                sortOrder: 500,
                homepageVisible: false,
                enabled: true,
                archived: false,
                allowDuplicates: false,
              })
            }
          >
            New section
          </button>
        </div>
      </div>
      {msg ? <p className="text-sm text-teal-800">{msg}</p> : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-card shadow-sm">
          <ul className="divide-y divide-line max-h-[28rem] overflow-auto">
            {sections.map((s, idx) => (
              <li
                key={s.id}
                draggable={!busy}
                onDragStart={() => onDragStart(idx)}
                onDragOver={(e) => onDragOver(e, idx)}
                onDrop={() => onDrop(idx)}
                onDragEnd={() => setDragIdx(null)}
                className={
                  "flex items-center gap-2 px-3 py-2.5 cursor-grab active:cursor-grabbing " +
                  (dragIdx === idx ? "bg-claret/5 opacity-70" : "hover:bg-paper/80")
                }
              >
                <span className="select-none text-mute text-sm px-1" title="Drag to reorder" aria-hidden>
                  ⋮⋮
                </span>
                <button
                  type="button"
                  className="min-w-0 flex-1 text-left"
                  onClick={() => {
                    setSelected(s);
                    void loadItems(s.id);
                  }}
                >
                  <p className="text-sm font-semibold text-ink truncate">{s.title}</p>
                  <p className="text-[11px] text-mute">
                    {s.slug} · {s.selectionMode} · {s.layout}
                    {s.homepageVisible ? " · homepage" : ""}
                    {!s.enabled ? " · off" : ""}
                    {s.archived ? " · archived" : ""}
                  </p>
                </button>
              </li>
            ))}
            {!sections.length ? (
              <li className="px-4 py-10 text-center text-sm text-mute">No sections yet — seed the catalogue.</li>
            ) : null}
          </ul>
        </div>

        <div className="rounded-2xl border border-line bg-card p-4 shadow-sm space-y-3">
          {selected ? (
            <>
              <h3 className="font-semibold">{selected.id ? "Edit section" : "Create section"}</h3>
              <Field label="Title">
                <input className={inputClass} value={selected.title || ""} onChange={(e) => setSelected({ ...selected, title: e.target.value })} />
              </Field>
              <Field label="Slug">
                <input className={inputClass} value={selected.slug || ""} onChange={(e) => setSelected({ ...selected, slug: e.target.value })} />
              </Field>
              <Field label="Description">
                <textarea className={areaClass} rows={2} value={selected.description || ""} onChange={(e) => setSelected({ ...selected, description: e.target.value })} />
              </Field>
              <div className="grid gap-2 sm:grid-cols-2">
                <Field label="Selection mode">
                  <select className={inputClass} value={selected.selectionMode || "manual"} onChange={(e) => setSelected({ ...selected, selectionMode: e.target.value })}>
                    <option value="manual">manual — only pinned stories</option>
                    <option value="automatic">automatic — ranked by quality signals</option>
                    <option value="hybrid">hybrid — pinned first, then automatic</option>
                    <option value="popularity">popularity — most read</option>
                    <option value="trending">trending — recent velocity</option>
                    <option value="engagement">engagement — likes, shares, comments</option>
                    <option value="freshness">freshness — newest first</option>
                    <option value="editorial">editorial — priority & featured</option>
                    <option value="ai-assisted">ai-assisted — multi-signal score</option>
                  </select>
                </Field>
                <Field label="Layout">
                  <select className={inputClass} value={selected.layout || "grid"} onChange={(e) => setSelected({ ...selected, layout: e.target.value })}>
                    {["lead", "grid", "list", "compact", "multimedia", "spotlight"].map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Max items">
                  <input type="number" className={inputClass} value={selected.maxItems || 6} onChange={(e) => setSelected({ ...selected, maxItems: Number(e.target.value) })} />
                </Field>
                <Field label="Group">
                  <input className={inputClass} value={selected.groupKey || ""} onChange={(e) => setSelected({ ...selected, groupKey: e.target.value })} />
                </Field>
              </div>
              <div className="flex flex-wrap gap-4 text-sm">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={!!selected.homepageVisible} onChange={(e) => setSelected({ ...selected, homepageVisible: e.target.checked })} />
                  Homepage
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={selected.enabled !== false} onChange={(e) => setSelected({ ...selected, enabled: e.target.checked })} />
                  Enabled
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={!!selected.archived} onChange={(e) => setSelected({ ...selected, archived: e.target.checked })} />
                  Archived
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={!!selected.allowDuplicates} onChange={(e) => setSelected({ ...selected, allowDuplicates: e.target.checked })} />
                  Allow duplicates on home
                </label>
              </div>
              <button type="button" className={btnClass + " bg-claret text-white"} disabled={busy} onClick={() => void saveSelected()}>
                Save section
              </button>

              {selected.id ? (
                <div className="border-t border-line pt-3">
                  <p className="text-sm font-semibold">Manual stories</p>
                  <div className="mt-2 flex gap-2">
                    <input
                      className={inputClass}
                      placeholder="Article slug"
                      value={slugInput}
                      onChange={(e) => setSlugInput(e.target.value)}
                    />
                    <button
                      type="button"
                      className={btnLine}
                      disabled={busy || !slugInput}
                      onClick={() =>
                        void (async () => {
                          setBusy(true);
                          try {
                            await addEditorialSectionItemFn({
                              data: { sectionId: selected.id, slug: slugInput.trim() },
                            });
                            setSlugInput("");
                            await loadItems(selected.id);
                          } catch (e) {
                            setMsg(e instanceof Error ? e.message : "Add failed");
                          } finally {
                            setBusy(false);
                          }
                        })()
                      }
                    >
                      Add
                    </button>
                  </div>
                  <ul className="mt-2 max-h-40 overflow-auto text-sm divide-y divide-line">
                    {items.map((it) => (
                      <li key={it.id} className="flex justify-between gap-2 py-1.5">
                        <span className="truncate">{it.title || it.article_slug}</span>
                        <button
                          type="button"
                          className="text-xs text-claret"
                          onClick={() =>
                            void removeEditorialSectionItemFn({
                              data: { sectionId: selected.id, articleId: it.article_id },
                            }).then(() => loadItems(selected.id))
                          }
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </>
          ) : (
            <p className="text-sm text-mute">Select a section to edit or create a new one.</p>
          )}
        </div>
      </div>
    </section>
  );
}
