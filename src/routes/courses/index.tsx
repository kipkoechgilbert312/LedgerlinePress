import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { ServiceHubShell, HubCard, HubStatRow } from "@/components/service-hub-shell";
import { getHome, listCoursesFn, getFeatureTermsFn } from "@/lib/news/api-functions";
import { PageAd } from "@/components/page-ad";
import { btnClass } from "@/components/ui";

export const Route = createFileRoute("/courses/")({
  loader: async () => {
    try {
      const [home, data, terms] = await Promise.all([
        getHome(),
        listCoursesFn().catch(() => ({ courses: [] })),
        getFeatureTermsFn({ data: { key: "courses" } }).catch(() => ({ terms: null })),
      ]);
      return { chrome: home.chrome, courses: data.courses || [], terms: terms?.terms };
    } catch {
      return { chrome: undefined, courses: [], terms: null };
    }
  },
  head: () => ({
    meta: [
      { title: "StudyHub — Learning & Career Resources · LedgerlinePress" },
      { name: "description", content: "Short practical courses. Enroll with M-Pesa or card." },
    ],
  }),
  component: CoursesPage,
});

function CoursesPage() {
  const { chrome, courses, terms } = Route.useLoaderData();
  return (
    <SiteFrame chrome={chrome}>
      <ServiceHubShell
        kicker="LedgerlinePress"
        title="StudyHub"
        tagline="Learning & career resources"
        description="Practical skills courses, notes and certificates. Pay once, learn at your pace — M-Pesa STK and other methods supported."
        tone="claret"
        actions={
          <Link to="/services/cv-builder" className={btnClass + " bg-white text-claret no-underline"}>
            CV builder
          </Link>
        }
      >
        <PageAd pageKey="courses" className="mb-6" />
        <HubStatRow
          items={[
            { label: "Format", value: "Self-paced" },
            { label: "Payments", value: "STK & card" },
            { label: "Catalogue", value: `${(courses || []).length || "—"} courses` },
          ]}
        />
        {terms?.summary ? (
          <p className="mb-4 rounded-lg border border-line bg-white px-3 py-2 text-sm text-mute">{terms?.summary}</p>
        ) : null}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(courses || []).length === 0 ? (
            <p className="text-sm text-mute col-span-full">Courses will appear here when published by the desk.</p>
          ) : null}
          {(courses || []).map((c: any) => (
            <HubCard
              key={c.id || c.slug}
              title={c.title || c.name}
              blurb={c.summary || c.description || ""}
              href={`/courses/${c.slug}`}
              meta={c.priceLabel || (c.priceCents != null ? `${(c.priceCents / 100).toFixed(0)} KES` : "Enroll")}
            />
          ))}
        </div>
        <div className="mt-10">
        </div>
      </ServiceHubShell>
    </SiteFrame>
  );
}
