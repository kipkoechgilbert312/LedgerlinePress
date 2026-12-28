/**
 * Admin homepage persona preview (strategy section 12). Shows what each made-up
 * visitor would see. Read-only: it changes no reader's preferences and no shared
 * content.
 */
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { homepagePreviewStoriesFn } from "@/lib/news/homepage-preview-function";
import { homepageDiagnosticsFn } from "@/lib/news/homepage-diagnostics-function";
import { filterRows, type SectionStatus, type SectionDiagnostic } from "@/lib/news/section-diagnostics";
import { PERSONAS, personaById, previewForPersona, type PersonaId } from "@/lib/news/home-personas";

export const Route = createFileRoute("/desk/homepage-preview")({
  head: () => ({ meta: [{ title: "Homepage preview · Desk" }, { name: "robots", content: "noindex" }] }),
  component: HomepagePreview,
});

function HomepagePreview() {
  const [stories, setStories] = useState<any[] | null>(null);
  const [error, setError] = useState("");
  const [personaId, setPersonaId] = useState<PersonaId>("first-time-anonymous");

  useEffect(() => {
    homepagePreviewStoriesFn()
      .then((rows: any) => setStories(Array.isArray(rows) ? rows : []))
      .catch((e: Error) => setError(e.message || "Could not load stories."));
  }, []);

  const [diag, setDiag] = useState<any | null>(null);
  const [diagError, setDiagError] = useState("");
  const [statusFilter, setStatusFilter] = useState<SectionStatus | "all">("all");

  useEffect(() => {
    // Real server-side selection for the chosen visitor type. Refreshed when the visitor changes.
    setDiag(null);
    setDiagError("");
    homepageDiagnosticsFn({ data: { personaId } })
      .then((d: any) => setDiag(d))
      .catch((e: Error) => setDiagError(e.message || "Diagnostics could not be computed."));
  }, [personaId]);

  const persona = personaById(personaId) ?? PERSONAS[0];
  const preview = useMemo(
    () => (stories ? previewForPersona(persona, stories.map((s) => ({ id: s.id, category: s.category, publishedAt: s.publishedAt })), Date.now()) : null),
    [stories, persona],
  );
  const titleOf = useMemo(() => new Map((stories || []).map((s) => [s.id, s] as const)), [stories]);

  return (
    <main className="mx-auto max-w-5xl p-4 sm:p-6">
      <h1 className="font-serif text-2xl font-bold">Homepage persona preview</h1>
      <p className="mt-1 text-sm text-neutral-600">
        A preview only. It uses made-up visitors and changes nothing for real readers or the shared homepage.
      </p>

      {error ? <p role="alert" className="mt-4 rounded-md bg-rose-50 p-3 text-sm text-rose-800">{error}</p> : null}

      <label className="mt-4 block text-sm font-semibold" htmlFor="persona">Visitor</label>
      <select id="persona" value={personaId} onChange={(e) => setPersonaId(e.target.value as PersonaId)} className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm sm:w-96">
        {PERSONAS.map((p) => (
          <option key={p.id} value={p.id}>{p.label}</option>
        ))}
      </select>
      <p className="mt-2 text-sm text-neutral-700">{persona.description}</p>

      {!stories && !error ? <p className="mt-6 text-sm text-neutral-500">Loading stories…</p> : null}

      {preview ? (
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          <PreviewBlock title="Trending (left rail)" ids={preview.trending} titleOf={titleOf} />
          <PreviewBlock title="Must-reads (centre)" ids={preview.mustReads} titleOf={titleOf} />
          <PreviewBlock title="In case you missed it" ids={preview.missed} titleOf={titleOf} />
        </div>
      ) : null}

      <section className="mt-10" aria-labelledby="diag-heading">
        <h2 id="diag-heading" className="font-serif text-xl font-bold">Section diagnostics</h2>
        <p className="mt-1 text-sm text-neutral-600">
          Computed on the server from the same selection the homepage uses for this visitor. {diag ? `Last refreshed ${new Date(diag.refreshedAt).toLocaleString()}.` : ""}
        </p>
        {diagError ? <p role="alert" className="mt-3 rounded-md bg-rose-50 p-3 text-sm text-rose-800">{diagError}</p> : null}
        {!diag && !diagError ? <p className="mt-3 text-sm text-neutral-500">Computing diagnostics…</p> : null}
        {diag ? (
          <>
            <div className="mt-3 flex flex-wrap items-end gap-3">
              <label className="text-sm font-semibold" htmlFor="status-filter">Status</label>
              <select id="status-filter" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as any)} className="rounded border border-neutral-300 px-2 py-1 text-sm">
                {["all", "active", "hidden", "disabled", "unavailable", "failed"].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
              <li className="rounded-md bg-amber-50 p-2"><span className="font-bold">Zero results:</span> {diag.highlights.zeroResult.join(", ") || "none"}</li>
              <li className="rounded-md bg-amber-50 p-2"><span className="font-bold">Repeated content:</span> {diag.highlights.repeated.join(", ") || "none"}</li>
              <li className="rounded-md bg-rose-50 p-2"><span className="font-bold">Failed:</span> {diag.highlights.failed.join(", ") || "none"}</li>
            </ul>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[900px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-300 uppercase tracking-wide text-neutral-600">
                    <th className="py-2 pr-2">Section</th><th className="py-2 pr-2">Key</th><th className="py-2 pr-2">Status</th>
                    <th className="py-2 pr-2">Eligible</th><th className="py-2 pr-2">Displayed</th><th className="py-2 pr-2">Source</th>
                    <th className="py-2 pr-2">Ranking</th><th className="py-2 pr-2">Fallback</th><th className="py-2 pr-2">Repeated</th><th className="py-2">Refreshed</th>
                  </tr>
                </thead>
                <tbody>
                  {filterRows(diag.rows as SectionDiagnostic[], statusFilter).map((r) => (
                    <tr key={r.key} className={"border-b border-neutral-200 align-top " + (r.status === "failed" ? "bg-rose-50" : r.zeroResult ? "bg-amber-50" : "")}>
                      <td className="py-2 pr-2 font-semibold">{r.name}</td>
                      <td className="py-2 pr-2 text-neutral-500">{r.key}</td>
                      <td className="py-2 pr-2">{r.status}</td>
                      <td className="py-2 pr-2">{r.eligible}</td>
                      <td className="py-2 pr-2">{r.displayed}</td>
                      <td className="py-2 pr-2">{r.source}</td>
                      <td className="py-2 pr-2">{r.rankingMode}</td>
                      <td className="py-2 pr-2">{r.fallbackUsed ? r.fallbackReason : "none"}</td>
                      <td className="py-2 pr-2">{r.repeated}</td>
                      <td className="py-2 text-neutral-500">{new Date(r.lastRefreshed).toLocaleTimeString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-neutral-500">Themed bands are counted from the same stories and rules the homepage uses. "By the numbers" uses the same selection as the live page, for a visitor with the same choices.</p>
          </>
        ) : null}
      </section>

      {preview && !preview.complete ? (
        <p className="mt-6 rounded-md bg-amber-50 p-3 text-sm text-amber-900">Not every block has stories for this visitor yet. The live page then hides empty blocks instead of showing them blank.</p>
      ) : null}
    </main>
  );
}

function PreviewBlock({ title, ids, titleOf }: { title: string; ids: string[]; titleOf: Map<string, any> }) {
  return (
    <section>
      <h2 className="text-sm font-bold uppercase tracking-wide text-neutral-600">{title}</h2>
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
        {ids.map((id) => (
          <li key={id}>{titleOf.get(id)?.title || id}</li>
        ))}
        {!ids.length ? <li className="list-none pl-0 text-neutral-500">No stories</li> : null}
      </ol>
    </section>
  );
}
