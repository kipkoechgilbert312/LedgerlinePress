import { createFileRoute, Link } from "@tanstack/react-router";
import { cleanText, pageMeta } from "@/lib/news/seo-engine";
import { SiteFrame } from "@/components/site-frame";
import { getVerifiedCompanyFn } from "@/lib/news/api-functions";

export const Route = createFileRoute("/companies/$id")({
  loader: async ({ params }) => {
    try {
      return await getVerifiedCompanyFn({ data: { id: params.id } });
    } catch {
      return { company: null, jobs: [] };
    }
  },
  head: ({ loaderData, params }) => {
    const c: any = (loaderData as any)?.company;
    return pageMeta({
      title: c?.name ? `${c.name} · Verified employer` : "Company",
      description: cleanText(c?.about, 160),
      path: `/companies/${params.id}`,
      image: c?.logoUrl || c?.logo || "",
      noindex: !c?.name,
    });
  },
  component: CompanyDetailPage,
});

function CompanyDetailPage() {
  const { company, jobs } = Route.useLoaderData();
  if (!company) {
    return (
      <SiteFrame>
        <div className="mx-auto max-w-2xl px-4 py-16 text-center">
          <p className="text-sm text-slate-600">This company is not available or is not verified.</p>
          <Link to="/companies" className="mt-4 inline-block text-sm font-semibold text-teal-700 underline">
            Back to companies
          </Link>
        </div>
      </SiteFrame>
    );
  }
  return (
    <SiteFrame>
      <div className="mx-auto max-w-3xl px-4 py-10">
        <Link to="/companies" className="text-sm text-teal-700 underline">
          ← Companies
        </Link>
        <div className="mt-4 flex flex-wrap items-start gap-4">
          {company.logoUrl ? (
            <img src={company.logoUrl} alt="" className="h-16 w-16 rounded-xl object-cover" />
          ) : null}
          <div>
            <h1 className="font-serif text-3xl text-slate-900">{company.name}</h1>
            <p className="mt-1 text-sm font-semibold text-teal-700">Verified employer</p>
            <p className="text-sm text-slate-500">
              {[company.industry, company.city, company.country].filter(Boolean).join(" · ")}
            </p>
            {company.website ? (
              <a href={company.website} className="text-sm text-claret underline" target="_blank" rel="noreferrer">
                Website
              </a>
            ) : null}
          </div>
        </div>
        {company.about ? (
          <p className="mt-6 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{company.about}</p>
        ) : null}

        <h2 className="mt-10 font-serif text-xl text-slate-900">Open roles</h2>
        {jobs.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">No open vacancies right now.</p>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100">
            {jobs.map((j: any) => (
              <li key={j.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <Link to="/jobs/$slug" params={{ slug: j.slug }} className="font-semibold text-slate-900 underline-offset-2 hover:underline">
                    {j.title}
                  </Link>
                  <p className="text-xs text-slate-500">
                    {j.employmentType}
                    {j.deadline ? ` · Apply by ${String(j.deadline).slice(0, 10)}` : ""}
                  </p>
                </div>
                {j.isUrgent ? <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900">Urgent</span> : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    </SiteFrame>
  );
}
