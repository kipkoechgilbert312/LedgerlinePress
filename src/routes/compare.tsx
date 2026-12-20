import { useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { compareServicesFn } from "@/lib/news/compare-function";
import { getHome } from "@/lib/news/api-functions";
import { btnClass, inputClass } from "@/components/ui";

type SP = { ids?: string };
export const Route = createFileRoute("/compare")({
  validateSearch: (s: Record<string, any>): SP => ({
    ids: typeof s.ids === "string" ? s.ids : undefined,
  }),
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => {
    const home = await getHome();
    if (!deps.ids || deps.ids.split(",").filter(Boolean).length < 2) {
      return { chrome: home.chrome, services: [] as Awaited<ReturnType<typeof compareServicesFn>>["services"] };
    }
    try {
      const result = await compareServicesFn({ data: { ids: deps.ids } });
      return { chrome: home.chrome, services: result.services };
    } catch {
      return { chrome: home.chrome, services: [] as Awaited<ReturnType<typeof compareServicesFn>>["services"] };
    }
  },
  head: () => ({
    meta: [
      { title: "Compare services · Ledgerline" },
      { name: "description", content: "Compare prices, availability, location and quality of services side by side." },
    ],
  }),
  component: ComparePage,
});

function money(cents: number, c = "KES") {
  return cents ? `${c} ${(cents / 100).toLocaleString()}` : "—";
}

function ComparePage() {
  const { chrome, services } = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [raw, setRaw] = useState(search.ids || "");

  const rows = useMemo(() => {
    if (!services.length) return [];
    return [
      { label: "Provider", values: services.map((s) => s.spaceName) },
      { label: "Price", values: services.map((s) => money(s.priceCents, s.currency)) },
      { label: "Availability", values: services.map((s) => s.availability || "—") },
      { label: "Location", values: services.map((s) => s.location || "—") },
      { label: "Category", values: services.map((s) => s.categoryName || "—") },
      { label: "Quality score", values: services.map((s) => String(s.qualityScore ?? "—")) },
      { label: "Views", values: services.map((s) => String(s.views)) },
      { label: "Enquiries", values: services.map((s) => String(s.enquiries)) },
      { label: "Featured", values: services.map((s) => (s.featured ? "Yes" : "No")) },
    ];
  }, [services]);

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="text-2xl font-bold tracking-tight">Compare services</h1>
        <p className="mt-2 text-sm text-slate-600">
          Paste 2–6 service IDs (comma-separated) from listing pages, or open this page with{" "}
          <code className="rounded bg-slate-100 px-1">?ids=id1,id2</code>.
        </p>
        <form
          className="mt-4 flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            navigate({ to: "/compare", search: { ids: raw.trim() } });
          }}
        >
          <input
            className={inputClass + " min-w-[16rem] flex-1"}
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            placeholder="service-id-1,service-id-2,…"
          />
          <button type="submit" className={btnClass}>
            Compare
          </button>
        </form>

        {services.length >= 2 && (
          <div className="mt-8 overflow-x-auto rounded-xl border border-slate-200">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-3 py-2 text-left font-medium text-slate-500">Attribute</th>
                  {services.map((s) => (
                    <th key={s.id} className="px-3 py-2 text-left">
                      <Link
                        to="/spaces/$spaceSlug/$serviceSlug"
                        params={{ spaceSlug: s.spaceSlug, serviceSlug: s.slug }}
                        className="font-semibold text-teal-800 hover:underline"
                      >
                        {s.title}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.label} className="border-t border-slate-100">
                    <td className="px-3 py-2 font-medium text-slate-600">{row.label}</td>
                    {row.values.map((v, i) => (
                      <td key={i} className="px-3 py-2">
                        {v}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {search.ids && services.length < 2 && (
          <p className="mt-6 text-sm text-amber-700">Could not load enough live services for those IDs.</p>
        )}
      </div>
    </SiteFrame>
  );
}
