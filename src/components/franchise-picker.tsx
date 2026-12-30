/**
 * Franchise selector used by the article forms (author and admin). Leaving it on the regular
 * option saves an ordinary article; choosing a franchise saves a franchise story with that
 * franchise's guidelines shown beneath the choice.
 */
import { useEffect, useState } from "react";
import { franchiseOptionsFn } from "@/lib/news/franchise";
import { inputClass } from "@/components/ui";

export type FranchiseOption = {
  id: string;
  name: string;
  icon?: string;
  accent?: string;
  description?: string;
  guidelines?: string;
};

/** Loads the franchises the signed-in person may write for. */
export function useFranchiseOptions(enabled = true) {
  const [options, setOptions] = useState<FranchiseOption[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    Promise.resolve()
      .then(() => franchiseOptionsFn())
      .then((rows: unknown) => {
        if (!live) return;
        setOptions(Array.isArray(rows) ? (rows as FranchiseOption[]) : []);
        setError("");
      })
      .catch((e: any) => {
        if (!live) return;
        setOptions([]);
        setError(e?.message || "Franchises could not be loaded.");
      });
    return () => {
      live = false;
    };
  }, [enabled]);
  return { options: options ?? [], loading: options === null, error };
}

export function FranchisePicker({
  options,
  value,
  onChange,
  required = false,
  loading = false,
  error = "",
}: {
  options: FranchiseOption[];
  value: string;
  onChange: (id: string) => void;
  required?: boolean;
  loading?: boolean;
  error?: string;
}) {
  const chosen = options.find((o) => o.id === value);
  return (
    <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3">
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-ink">
          Franchise {required ? "" : <span className="font-normal text-mute">(optional)</span>}
        </span>
        <select className={inputClass} value={value} onChange={(e) => onChange(e.target.value)} disabled={loading}>
          <option value="">{required ? "Choose a franchise" : "Regular article, no franchise"}</option>
          {options.map((o) => (
            <option key={o.id} value={o.id}>
              {o.icon ? `${o.icon} ` : ""}{o.name}
            </option>
          ))}
        </select>
      </label>
      {loading ? <p className="text-xs text-mute">Loading franchises…</p> : null}
      {error ? <p role="alert" className="text-xs text-red-800">{error}</p> : null}
      {!loading && !error && !options.length ? (
        <p className="text-xs text-mute">No franchise is open for submissions right now.</p>
      ) : null}
      {chosen ? (
        <div className="rounded-lg px-3 py-2 text-sm" style={{ background: `${chosen.accent || "#be123c"}14` }}>
          <p className="font-semibold" style={{ color: chosen.accent || "#be123c" }}>
            {chosen.icon ? `${chosen.icon} ` : ""}{chosen.name}
          </p>
          {chosen.guidelines ? <p className="mt-1 whitespace-pre-wrap text-xs text-ink">{chosen.guidelines}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
