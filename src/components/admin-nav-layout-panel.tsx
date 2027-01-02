/**
 * Drag-style reorder (up/down), move top↔footer, enable/disable, add link,
 * chrome sticky / hide toggles.
 */
import { useEffect, useState } from "react";
import {
  getChromeSettingsFn,
  adminSaveChromeSettingsFn,
  adminListAllNavLinksFn,
  adminSaveNavLinkFn,
  adminDeleteNavLinkFn,
  adminReorderNavLinksFn,
} from "@/lib/news/nav-layout-function";
import { btnClass, inputClass } from "@/components/ui";

type NavRow = {
  id: string;
  label: string;
  href: string;
  location: string;
  enabled: boolean;
  sort_order: number;
  feature_key?: string;
  group_key?: string;
};

export function AdminNavLayoutPanel() {
  const [chrome, setChrome] = useState<any>(null);
  const [rows, setRows] = useState<NavRow[]>([]);
  const [msg, setMsg] = useState("");
  const [newLabel, setNewLabel] = useState("");
  const [newHref, setNewHref] = useState("");
  const [newLoc, setNewLoc] = useState("top");

  async function load() {
    setChrome(await getChromeSettingsFn());
    setRows((await adminListAllNavLinksFn()) as NavRow[]);
  }
  useEffect(() => {
    void load();
  }, []);

  function byLoc(loc: string) {
    return rows
      .filter((r) => r.location === loc || (loc === "top" && r.location === "both"))
      .sort((a, b) => a.sort_order - b.sort_order);
  }

  async function move(id: string, dir: -1 | 1) {
    const idx = rows.findIndex((r) => r.id === id);
    if (idx < 0) return;
    const j = idx + dir;
    if (j < 0 || j >= rows.length) return;
    const next = [...rows];
    const a = next[idx];
    const b = next[j];
    const so = a.sort_order;
    a.sort_order = b.sort_order;
    b.sort_order = so;
    next[idx] = b;
    next[j] = a;
    setRows(next);
    await adminReorderNavLinksFn({
      data: {
        items: next.map((r, i) => ({
          id: r.id,
          sortOrder: (i + 1) * 10,
          location: r.location,
          enabled: r.enabled,
        })),
      },
    });
    await load();
    setMsg("Order saved");
  }

  async function setLocation(id: string, location: string) {
    const next = rows.map((r) => (r.id === id ? { ...r, location } : r));
    setRows(next);
    await adminReorderNavLinksFn({
      data: {
        items: next.map((r, i) => ({
          id: r.id,
          sortOrder: r.sort_order || (i + 1) * 10,
          location: r.location,
          enabled: r.enabled,
        })),
      },
    });
    setMsg(`Moved to ${location}`);
    await load();
  }

  async function toggleEnabled(id: string, enabled: boolean) {
    await adminReorderNavLinksFn({
      data: {
        items: rows.map((r) =>
          r.id === id
            ? { id: r.id, sortOrder: r.sort_order, location: r.location, enabled }
            : { id: r.id, sortOrder: r.sort_order, location: r.location, enabled: r.enabled },
        ),
      },
    });
    await load();
  }

  function ChromeToggle({
    label,
    checked,
    onChange,
  }: {
    label: string;
    checked: boolean;
    onChange: (v: boolean) => void;
  }) {
    return (
      <label className="flex items-center gap-2 text-xs border rounded-lg px-2 py-1.5">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        {label}
      </label>
    );
  }

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-lg font-semibold">Navbar & footer chrome</h2>
        <p className="text-xs text-mute mt-1">Sticky bars, show/hide entire top or footer nav.</p>
        {chrome ? (
          <div className="mt-3 flex flex-wrap gap-2">
            <ChromeToggle
              label="Top nav enabled"
              checked={chrome.top_nav_enabled !== false}
              onChange={(v) =>
                void adminSaveChromeSettingsFn({ data: { topNavEnabled: v } }).then(load)
              }
            />
            <ChromeToggle
              label="Top nav sticky"
              checked={!!chrome.top_nav_sticky}
              onChange={(v) =>
                void adminSaveChromeSettingsFn({ data: { topNavSticky: v } }).then(load)
              }
            />
            <ChromeToggle
              label="Footer nav enabled"
              checked={chrome.footer_nav_enabled !== false}
              onChange={(v) =>
                void adminSaveChromeSettingsFn({ data: { footerNavEnabled: v } }).then(load)
              }
            />
            <ChromeToggle
              label="Footer nav sticky"
              checked={!!chrome.footer_nav_sticky}
              onChange={(v) =>
                void adminSaveChromeSettingsFn({ data: { footerNavSticky: v } }).then(load)
              }
            />
            <ChromeToggle
              label="Topics bar enabled"
              checked={chrome.show_categories_in_top !== false}
              onChange={(v) =>
                void adminSaveChromeSettingsFn({ data: { showCategoriesInTop: v } }).then(load)
              }
            />
            <ChromeToggle
              label="Services in top"
              checked={chrome.show_services_in_top !== false}
              onChange={(v) =>
                void adminSaveChromeSettingsFn({ data: { showServicesInTop: v } }).then(load)
              }
            />
            <ChromeToggle
              label="Search box"
              checked={chrome.show_search !== false}
              onChange={(v) =>
                void adminSaveChromeSettingsFn({ data: { showSearch: v } }).then(load)
              }
            />
            <ChromeToggle
              label="Account controls"
              checked={chrome.show_account !== false}
              onChange={(v) =>
                void adminSaveChromeSettingsFn({ data: { showAccount: v } }).then(load)
              }
            />
            <label className="flex items-center gap-2 text-xs border rounded-lg px-2 py-1.5">
              Links in the top bar
              <input
                type="number"
                min={4}
                max={14}
                className="w-16 border border-line bg-paper px-1 py-0.5"
                defaultValue={chrome.top_nav_visible_count ?? 8}
                onBlur={(e) =>
                  void adminSaveChromeSettingsFn({ data: { topNavVisibleCount: Number(e.target.value) } }).then(load)
                }
              />
            </label>
          </div>
        ) : null}
      </section>

      <section>
        <h2 className="text-lg font-semibold">Add page / service link</h2>
        <div className="mt-2 flex flex-wrap gap-2">
          <input className={inputClass} placeholder="Label" value={newLabel} onChange={(e) => setNewLabel(e.target.value)} />
          <input className={inputClass} placeholder="/path or https://" value={newHref} onChange={(e) => setNewHref(e.target.value)} />
          <select className={inputClass} value={newLoc} onChange={(e) => setNewLoc(e.target.value)}>
            <option value="top">Top nav</option>
            <option value="footer">Footer</option>
            <option value="both">Both</option>
            <option value="none">Hidden (disabled location)</option>
          </select>
          <button
            type="button"
            className={btnClass}
            onClick={() =>
              void adminSaveNavLinkFn({
                data: {
                  label: newLabel,
                  href: newHref,
                  location: newLoc,
                  enabled: newLoc !== "none",
                  sortOrder: (rows.length + 1) * 10,
                },
              }).then(() => {
                setNewLabel("");
                setNewHref("");
                setMsg("Link added");
                return load();
              })
            }
          >
            Add
          </button>
        </div>
      </section>

      {(["top", "topics", "footer", "both", "none"] as const).map((loc) => {
        const list = rows.filter((r) => r.location === loc).sort((a, b) => a.sort_order - b.sort_order);
        if (!list.length && loc === "none") return null;
        return (
          <section key={loc}>
            <h3 className="text-sm font-semibold capitalize">{
              loc === "none" ? "Hidden" :
              loc === "topics" ? "Topics / categories bar" :
              loc === "top" ? "Top product nav (dark)" :
              `${loc} nav`
            } ({list.length})</h3>
            <ul className="mt-2 space-y-1">
              {list.map((r) => (
                <li
                  key={r.id}
                  className="flex flex-wrap items-center gap-2 text-xs border border-line rounded-lg px-2 py-1.5 bg-card"
                >
                  <input
                    type="checkbox"
                    checked={r.enabled !== false}
                    title="Enabled"
                    onChange={(e) => void toggleEnabled(r.id, e.target.checked)}
                  />
                  <span className="font-medium min-w-[6rem]">{r.label}</span>
                  <span className="text-mute truncate max-w-[10rem]">{r.href}</span>
                  <button type="button" className="underline" onClick={() => void move(r.id, -1)}>
                    ↑
                  </button>
                  <button type="button" className="underline" onClick={() => void move(r.id, 1)}>
                    ↓
                  </button>
                  <select
                    className={inputClass + " w-28"}
                    value={r.location}
                    onChange={(e) => void setLocation(r.id, e.target.value)}
                  >
                    <option value="top">Top product</option>
                    <option value="topics">Topics bar</option>
                    <option value="footer">Footer</option>
                    <option value="both">Both</option>
                    <option value="none">Hidden</option>
                  </select>
                  <button
                    type="button"
                    className="text-red-700 underline"
                    onClick={() => void adminDeleteNavLinkFn({ data: { id: r.id } }).then(load)}
                  >
                    Delete
                  </button>
                </li>
              ))}
              {!list.length ? <li className="text-mute text-xs">No links here — add or move from another zone.</li> : null}
            </ul>
          </section>
        );
      })}

      {msg ? <p className="text-sm text-teal-800">{msg}</p> : null}
    </div>
  );
}
