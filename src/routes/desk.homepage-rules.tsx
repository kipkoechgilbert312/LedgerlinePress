/**
 * Desk: homepage section rules (strategy section 12). Admin-only to change; the
 * rules apply to every visitor's homepage once saved.
 */
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { getHomepageEditorialSectionsFn } from "@/lib/news/api-functions";
import { getHomepageRulesFn, restoreDefaultHomepageFn, saveHomepageRuleFn, listRuleVersionsFn, rollbackRulesFn } from "@/lib/news/homepage-rules-function";
import { FAMILIES, type SectionRule } from "@/lib/news/section-families";

export const Route = createFileRoute("/desk/homepage-rules")({
  head: () => ({ meta: [{ title: "Homepage section rules · Desk" }, { name: "robots", content: "noindex" }] }),
  component: HomepageRules,
});

type Row = { key: string; title: string; rule: SectionRule };

function HomepageRules() {
  const [rows, setRows] = useState<Row[]>([]);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [versions, setVersions] = useState<any[]>([]);
  const loadVersions = () => void listRuleVersionsFn().then((v: any) => setVersions(v)).catch(() => setVersions([]));
  useEffect(loadVersions, [rows]);
  async function rollback(id: string) {
    setError("");
    try {
      await rollbackRulesFn({ data: { id } });
      await load();
      setNote("Earlier rules restored.");
    } catch (e: any) {
      setError(e?.message || "Could not restore that version.");
    }
  }

  async function load() {
    try {
      const [sections, rules]: [any, any] = await Promise.all([
        getHomepageEditorialSectionsFn({ data: { limitSections: 40 } }),
        getHomepageRulesFn(),
      ]);
      const list: Row[] = (Array.isArray(sections) ? sections : []).map((s: any) => ({
        key: String(s.slug),
        title: String(s.title || s.slug),
        rule: { family: "", locked: false, hideable: true, personalise: null, minItems: 2, maxItems: 0, protected: false, position: null, ...(rules?.[s.slug] || {}) },
      }));
      setRows(list);
      setError("");
    } catch (e) {
      setError((e as Error).message || "Could not load sections.");
    }
  }

  useEffect(() => {
    void load();
  }, []);

  function update(key: string, patch: Partial<SectionRule>) {
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, rule: { ...r.rule, ...patch } } : r)));
  }

  async function save(r: Row) {
    setError("");
    try {
      await saveHomepageRuleFn({ data: { sectionKey: r.key, family: r.rule.family || "", locked: !!r.rule.locked, hideable: r.rule.hideable !== false, personalise: r.rule.personalise ?? null, minItems: r.rule.minItems ?? 2, maxItems: r.rule.maxItems ?? 0, protected: !!r.rule.protected, position: r.rule.position ?? null } });
      setNote(`Saved: ${r.title}`);
    } catch (e) {
      setError((e as Error).message || "Could not save that rule.");
    }
  }

  async function restore() {
    if (!window.confirm("Restore the default homepage? Every section rule will be removed.")) return;
    try {
      await restoreDefaultHomepageFn();
      setNote("Default homepage restored.");
      await load();
    } catch (e) {
      setError((e as Error).message || "Could not restore the default.");
    }
  }

  return (
    <main className="mx-auto max-w-6xl p-4 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-bold">Homepage section rules</h1>
          <p className="mt-1 max-w-2xl text-sm text-neutral-600">
            Set how each admin section behaves for every visitor. Breaking news and the page-wide rule against repeated stories always apply.
          </p>
        </div>
        <button type="button" onClick={restore} className="rounded-md border border-rose-300 px-3 py-2 text-sm font-semibold text-rose-800 hover:bg-rose-50">
          Restore default homepage
        </button>
      </div>

      {error ? <p role="alert" className="mt-4 rounded-md bg-rose-50 p-3 text-sm text-rose-800">{error}</p> : null}
      {note ? <p role="status" className="mt-4 rounded-md bg-emerald-50 p-3 text-sm text-emerald-900">{note}</p> : null}

      {versions.length > 0 && (
        <details className="mt-4 text-sm">
          <summary className="cursor-pointer font-semibold">Earlier versions</summary>
          {versions.map((v) => (
            <p key={v.id} className="mt-1">
              Before the change on {new Date(v.createdAt).toLocaleString()} ({v.sections} custom sections){" "}
              <button type="button" className="underline" onClick={() => rollback(v.id)}>Restore</button>
            </p>
          ))}
        </details>
      )}

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[900px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-neutral-300 text-xs uppercase tracking-wide text-neutral-600">
              <th className="py-2 pr-2">Section</th>
              <th className="py-2 pr-2">Family</th>
              <th className="py-2 pr-2">Locked</th>
              <th className="py-2 pr-2">Reader can hide</th>
              <th className="py-2 pr-2">Personalise</th>
              <th className="py-2 pr-2">Min stories</th>
              <th className="py-2 pr-2">Max stories</th>
              <th className="py-2 pr-2">Protected</th>
              <th className="py-2 pr-2">Position</th>
              <th className="py-2"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key} className="border-b border-neutral-200 align-top">
                <td className="py-2 pr-2"><span className="font-semibold">{r.title}</span><br /><span className="text-xs text-neutral-500">{r.key}</span></td>
                <td className="py-2 pr-2">
                  <select aria-label={`Family for ${r.title}`} value={r.rule.family || ""} onChange={(e) => update(r.key, { family: e.target.value as any })} className="rounded border border-neutral-300 px-1 py-1">
                    <option value="">Automatic</option>
                    {FAMILIES.map((f) => <option key={f} value={f}>{f}</option>)}
                  </select>
                </td>
                <td className="py-2 pr-2"><input aria-label={`Locked ${r.title}`} type="checkbox" checked={!!r.rule.locked} onChange={(e) => update(r.key, { locked: e.target.checked })} /></td>
                <td className="py-2 pr-2"><input aria-label={`Reader can hide ${r.title}`} type="checkbox" checked={r.rule.hideable !== false} onChange={(e) => update(r.key, { hideable: e.target.checked })} /></td>
                <td className="py-2 pr-2">
                  <select aria-label={`Personalise ${r.title}`} value={r.rule.personalise === null || r.rule.personalise === undefined ? "" : r.rule.personalise ? "yes" : "no"} onChange={(e) => update(r.key, { personalise: e.target.value === "" ? null : e.target.value === "yes" })} className="rounded border border-neutral-300 px-1 py-1">
                    <option value="">Family default</option>
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                </td>
                <td className="py-2 pr-2"><input aria-label={`Minimum stories ${r.title}`} type="number" min={1} max={12} value={r.rule.minItems ?? 2} onChange={(e) => update(r.key, { minItems: Number(e.target.value) })} className="w-16 rounded border border-neutral-300 px-1 py-1" /></td>
                <td className="py-2 pr-2"><input aria-label={`Maximum stories ${r.title}`} type="number" min={0} max={40} value={r.rule.maxItems ?? 0} onChange={(e) => update(r.key, { maxItems: Number(e.target.value) })} className="w-16 rounded border border-neutral-300 px-1 py-1" /></td>
                <td className="py-2 pr-2"><input aria-label={`Protected ${r.title}`} type="checkbox" checked={!!r.rule.protected} onChange={(e) => update(r.key, { protected: e.target.checked })} /></td>
                <td className="py-2 pr-2"><input aria-label={`Position ${r.title}`} type="number" min={0} max={39} placeholder="auto" value={r.rule.position ?? ""} onChange={(e) => update(r.key, { position: e.target.value === "" ? null : Number(e.target.value) })} className="w-16 rounded border border-neutral-300 px-1 py-1" /></td>
                <td className="py-2"><button type="button" onClick={() => save(r)} className="rounded bg-neutral-900 px-3 py-1 text-xs font-bold text-white">Save</button></td>
              </tr>
            ))}
            {!rows.length && !error ? <tr><td colSpan={10} className="py-6 text-neutral-500">No admin sections are configured yet.</td></tr> : null}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-xs text-neutral-500">Preview any change with Homepage persona preview before relying on it.</p>
    </main>
  );
}
