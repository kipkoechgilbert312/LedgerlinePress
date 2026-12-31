/**
 * Website settings inside the admin shell: the website's text (grouped by page, validated, with
 * unsaved-change tracking), the CV builder price, the top bar and navigation, and service pages.
 * Every save goes through the same server functions the public site reads from.
 */
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { COPY_DEFAULTS, getCopyFn, getCvPriceFn, restoreTopNavFn, saveCopyFn, saveCvPriceFn } from "@/lib/site-copy";
import { AdminNavLayoutPanel } from "@/components/admin-nav-layout-panel";
import { ServiceMetaPanel } from "@/components/service-meta-panel";

type Tab = "text" | "price" | "topbar" | "services";
type Flash = { text: string; tone: "ok" | "error" } | null;

const MAX_LENGTH = 6000;
const card = "rounded-2xl border border-slate-200 bg-white shadow-sm";
const input = "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#7f1733] focus:outline-none focus:ring-2 focus:ring-[#7f1733]/20";
const btnPrimary = "inline-flex items-center justify-center rounded-lg bg-[#7f1733] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#641229] disabled:cursor-not-allowed disabled:opacity-50";
const btnGhost = "inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50";

/** Friendly names for the page groups; unknown prefixes are tidied automatically. */
const AREA_LABEL: Record<string, string> = {
  events: "Events page",
  jobs: "Jobs listings",
  jobsindex: "Jobs page",
  hope: "Hope",
  entertainmentindex: "Entertainment",
  home: "Homepage",
  index: "Homepage",
  cv: "CV builder",
  franchise: "Franchises",
};
const areaOf = (key: string) => key.split("_")[0] || "other";
const areaName = (a: string) => AREA_LABEL[a] || a.replace(/\b\w/g, (c) => c.toUpperCase());
const fieldName = (key: string) => {
  const rest = key.includes("_") ? key.slice(key.indexOf("_") + 1) : key;
  const text = rest.replace(/_/g, " ").trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
};

function hintFor(key: string): string {
  if (key.endsWith("sections")) return "One section per line: Title ; rule ; layout. Example: Trending now ; popular ; cards";
  if (key.endsWith("styles")) return "One style per line: slug | layout | description";
  if (key.endsWith("categories")) return "One category per line.";
  if (key.endsWith("points")) return "One point per line.";
  return "";
}

/** Returns a message when the text cannot be saved as it is, otherwise an empty string. */
function problemWith(key: string, value: string): string {
  const v = value ?? "";
  if (!v.trim()) return "This text cannot be empty. Use Reset to restore the default.";
  if (v.length > MAX_LENGTH) return `Keep it under ${MAX_LENGTH.toLocaleString()} characters (now ${v.length.toLocaleString()}).`;
  const lines = v.split("\n").map((l) => l.trim()).filter(Boolean);
  if (key.endsWith("sections")) {
    const bad = lines.findIndex((l) => {
      const parts = l.split(";").map((x) => x.trim());
      return parts.length < 2 || !parts[0] || !parts[1];
    });
    if (bad >= 0) return `Line ${bad + 1} needs "Title ; rule ; layout".`;
  }
  if (key.endsWith("styles")) {
    const bad = lines.findIndex((l) => l.split("|").length < 2 || !l.split("|")[0].trim());
    if (bad >= 0) return `Line ${bad + 1} needs "slug | layout | description".`;
  }
  return "";
}

function Segmented({ value, options, onChange }: { value: Tab; options: [Tab, string][]; onChange: (t: Tab) => void }) {
  return (
    <div role="tablist" aria-label="Website settings sections" className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1">
      {options.map(([id, text]) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={value === id}
          onClick={() => onChange(id)}
          className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${value === id ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

function FlashBar({ flash, onClose }: { flash: Flash; onClose: () => void }) {
  if (!flash) return null;
  return (
    <div role={flash.tone === "error" ? "alert" : "status"} className={`flex items-start justify-between gap-3 rounded-xl px-4 py-3 text-sm ring-1 ${flash.tone === "error" ? "bg-rose-50 text-rose-900 ring-rose-200" : "bg-emerald-50 text-emerald-900 ring-emerald-200"}`}>
      <span>{flash.text}</span>
      <button type="button" onClick={onClose} className="shrink-0 text-xs font-semibold opacity-70 hover:opacity-100">Dismiss</button>
    </div>
  );
}

function Section({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <section className={`${card} p-5 sm:p-6`}>
      <h2 className="text-base font-bold text-slate-900">{title}</h2>
      {subtitle ? <p className="mt-1 max-w-3xl text-sm text-slate-500">{subtitle}</p> : null}
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function WebsiteSettingsPanel() {
  const [tab, setTab] = useState<Tab>("text");
  const [flash, setFlash] = useState<Flash>(null);
  const [busy, setBusy] = useState(false);

  // Website text
  const [saved, setSaved] = useState<Record<string, string>>(COPY_DEFAULTS as Record<string, string>);
  const [values, setValues] = useState<Record<string, string>>(COPY_DEFAULTS as Record<string, string>);
  const [loaded, setLoaded] = useState(false);
  const [query, setQuery] = useState("");
  const [openAreas, setOpenAreas] = useState<Record<string, boolean>>({});

  // CV price
  const [priceSaved, setPriceSaved] = useState<number | null | undefined>(undefined);
  const [price, setPrice] = useState("");

  const loadText = async () => {
    const c = (await getCopyFn()) as Record<string, string>;
    const merged = { ...(COPY_DEFAULTS as Record<string, string>), ...(c || {}) };
    setSaved(merged);
    setValues(merged);
    setLoaded(true);
  };
  const loadPrice = async () => {
    const p = (await getCvPriceFn()) as { priceKes: number | null };
    setPriceSaved(p?.priceKes ?? null);
    setPrice(p?.priceKes ? String(p.priceKes) : "");
  };

  useEffect(() => {
    loadText().catch((e: any) => setFlash({ text: e?.message || "Website text could not be loaded.", tone: "error" }));
    loadPrice().catch(() => setPriceSaved(null));
  }, []);

  const keys = useMemo(() => Object.keys(COPY_DEFAULTS) as string[], []);
  const dirty = useMemo(() => keys.filter((k) => values[k] !== saved[k]), [keys, values, saved]);
  const problems = useMemo(() => {
    const out: Record<string, string> = {};
    for (const k of dirty) {
      const p = problemWith(k, values[k]);
      if (p) out[k] = p;
    }
    return out;
  }, [dirty, values]);

  const areas = useMemo(() => {
    const map = new Map<string, string[]>();
    const q = query.trim().toLowerCase();
    for (const k of keys) {
      if (q && !(k + " " + values[k]).toLowerCase().includes(q)) continue;
      const a = areaOf(k);
      map.set(a, [...(map.get(a) || []), k]);
    }
    return [...map.entries()];
  }, [keys, values, query]);

  const setValue = (k: string, v: string) => setValues((prev) => ({ ...prev, [k]: v }));
  const discard = () => {
    setValues(saved);
    setFlash({ text: "Unsaved changes discarded.", tone: "ok" });
  };

  const saveText = async () => {
    if (!dirty.length) return;
    if (Object.keys(problems).length) {
      setFlash({ text: `Fix ${Object.keys(problems).length} ${Object.keys(problems).length === 1 ? "field" : "fields"} before saving.`, tone: "error" });
      return;
    }
    setBusy(true);
    try {
      const copy = Object.fromEntries(dirty.map((k) => [k, values[k]]));
      await saveCopyFn({ data: { copy } });
      await loadText();
      setFlash({ text: `Saved ${dirty.length} ${dirty.length === 1 ? "text" : "texts"}. The website shows the new text the next time a page loads.`, tone: "ok" });
    } catch (e: any) {
      setFlash({ text: e?.message || "The text could not be saved. Try again.", tone: "error" });
    } finally {
      setBusy(false);
    }
  };

  const savePrice = async () => {
    const kes = Math.round(Number(price));
    if (!Number.isFinite(kes) || kes < 1 || kes > 1000000) {
      setFlash({ text: "Enter a whole-shilling price between KES 1 and KES 1,000,000.", tone: "error" });
      return;
    }
    setBusy(true);
    try {
      await saveCvPriceFn({ data: { priceKes: kes } });
      await loadPrice();
      setFlash({ text: `CV download price saved: KES ${kes.toLocaleString("en-KE")}.`, tone: "ok" });
    } catch (e: any) {
      setFlash({ text: e?.message || "The price could not be saved.", tone: "error" });
    } finally {
      setBusy(false);
    }
  };

  const restoreLinks = async () => {
    setBusy(true);
    try {
      await restoreTopNavFn();
      setFlash({ text: "Top bar links restored and switched on.", tone: "ok" });
    } catch (e: any) {
      setFlash({ text: e?.message || "The top bar links could not be restored.", tone: "error" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-28">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#7f1733]">Website</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#181c32]">Website settings</h1>
          <p className="mt-1 max-w-3xl text-sm text-[#7e8299]">
            The text people read across the site, the CV builder price, the top bar, and the service pages. Save a change here and the website shows it on the next page load.
          </p>
        </div>
        <a href="/" target="_blank" rel="noreferrer" className={btnGhost}>View the homepage ↗</a>
      </div>

      <FlashBar flash={flash} onClose={() => setFlash(null)} />

      <Segmented
        value={tab}
        onChange={(t) => { setTab(t); setFlash(null); }}
        options={[["text", "Website text"], ["price", "CV builder price"], ["topbar", "Top bar & navigation"], ["services", "Service pages"]]}
      />

      {tab === "text" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="search"
              aria-label="Search website text"
              className={input + " mt-0 max-w-md flex-1"}
              placeholder="Search any text, for example: Filters, Upcoming, Verified"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {!loaded ? <span className="text-sm text-slate-500">Loading…</span> : null}
          </div>

          {areas.length ? areas.map(([a, list]) => {
            const open = query.trim() ? true : !!openAreas[a];
            const changed = list.filter((k) => values[k] !== saved[k]).length;
            return (
              <div key={a} className={`${card} overflow-hidden`}>
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenAreas((prev) => ({ ...prev, [a]: !open }))}
                  className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left hover:bg-slate-50"
                >
                  <span>
                    <span className="block text-base font-bold text-slate-900">{areaName(a)}</span>
                    <span className="text-xs text-slate-500">{list.length} {list.length === 1 ? "text" : "texts"}</span>
                  </span>
                  <span className="flex items-center gap-2">
                    {changed ? <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">{changed} changed</span> : null}
                    <span aria-hidden className="text-slate-400">{open ? "▴" : "▾"}</span>
                  </span>
                </button>

                {open ? (
                  <div className="space-y-5 border-t border-slate-100 px-5 py-5">
                    {list.map((k) => {
                      const hint = hintFor(k);
                      const isChanged = values[k] !== saved[k];
                      const problem = isChanged ? problems[k] : "";
                      const isDefault = values[k] === (COPY_DEFAULTS as Record<string, string>)[k];
                      const lines = (values[k] || "").split("\n").length;
                      return (
                        <div key={k}>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <label htmlFor={`ws-${k}`} className="text-sm font-semibold text-slate-800">
                              {fieldName(k)}
                              {isChanged ? <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">Changed</span> : null}
                            </label>
                            <span className="font-mono text-[11px] text-slate-400">{k}</span>
                          </div>
                          <textarea
                            id={`ws-${k}`}
                            rows={Math.min(12, Math.max(2, lines + 1))}
                            maxLength={MAX_LENGTH + 500}
                            className={input + (problem ? " border-rose-400 focus:border-rose-500 focus:ring-rose-200" : "")}
                            value={values[k] ?? ""}
                            onChange={(e) => setValue(k, e.target.value)}
                          />
                          <div className="mt-1 flex flex-wrap items-start justify-between gap-2 text-xs">
                            <span className={problem ? "font-semibold text-rose-700" : "text-slate-500"}>
                              {problem || hint}
                            </span>
                            <span className="flex items-center gap-3">
                              <span className="text-slate-400">{(values[k] || "").length.toLocaleString()} / {MAX_LENGTH.toLocaleString()}</span>
                              {!isDefault ? (
                                <button type="button" className="font-semibold text-[#7f1733] hover:underline" onClick={() => setValue(k, (COPY_DEFAULTS as Record<string, string>)[k])}>
                                  Reset to default
                                </button>
                              ) : null}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          }) : (
            <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">No text matches that search.</p>
          )}
        </div>
      ) : null}

      {tab === "price" ? (
        <Section
          title="CV builder download price"
          subtitle="The amount a person pays to download their built CV. The review stays free. The price is shown on the CV builder page and checked at payment."
        >
          <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
            <label className="block text-sm font-semibold text-slate-700">
              Price in Kenya shillings (KES)
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={1000000}
                step={1}
                className={input}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
              <span className="mt-1 block text-xs font-normal text-slate-500">
                {priceSaved === undefined ? "Loading the current price…" : priceSaved ? `Current price: KES ${priceSaved.toLocaleString("en-KE")}` : "No price is saved yet. The CV builder uses KES 500 until one is set."}
              </span>
            </label>
            <button type="button" disabled={busy} onClick={() => void savePrice()} className={btnPrimary}>{busy ? "Saving…" : "Save price"}</button>
          </div>
        </Section>
      ) : null}

      {tab === "topbar" ? (
        <div className="space-y-6">
          <Section
            title="Top bar"
            subtitle="The links across the top of every page. Turn links on or off, reorder them, or add new ones below. Restore brings back the core links if they were removed."
          >
            <button type="button" disabled={busy} onClick={() => void restoreLinks()} className={btnGhost}>Restore core top bar links</button>
          </Section>
          <AdminNavLayoutPanel />
        </div>
      ) : null}

      {tab === "services" ? (
        <div className="space-y-6">
          <Section title="Service pages" subtitle="Each service's status, the keywords used to find it, and where it is listed.">
            <ServiceMetaPanel />
          </Section>
        </div>
      ) : null}

      {tab === "text" && (dirty.length > 0 || busy) ? (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] backdrop-blur">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-slate-800">
              {dirty.length} unsaved {dirty.length === 1 ? "change" : "changes"}
              {Object.keys(problems).length ? <span className="ml-2 font-normal text-rose-700">· {Object.keys(problems).length} need attention</span> : null}
            </p>
            <div className="flex gap-2">
              <button type="button" disabled={busy} className={btnGhost} onClick={discard}>Discard</button>
              <button type="button" disabled={busy || Object.keys(problems).length > 0} className={btnPrimary} onClick={() => void saveText()}>
                {busy ? "Saving…" : "Save changes"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
