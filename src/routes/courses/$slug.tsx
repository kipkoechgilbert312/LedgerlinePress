import { createFileRoute, Link } from "@tanstack/react-router";
import { cleanText, compactSchema, courseSchema, pageMeta, siteOrigin } from "@/lib/news/seo-engine";
import { SiteFrame } from "@/components/site-frame";
import { getHome, getCourseFn, getFeaturePaymentMethodsFn, getCourseLearningPublicFn } from "@/lib/news/api-functions";
import { btnClass } from "@/components/ui";

export const Route = createFileRoute("/courses/$slug")({
  loader: async ({ params }) => {
    const [home, data, pay, pub] = await Promise.all([
      getHome(),
      getCourseFn({ data: { slug: params.slug } }),
      getFeaturePaymentMethodsFn({ data: { featureKey: "courses" } }),
      getCourseLearningPublicFn({ data: { slug: params.slug } }),
    ]);
    return {
      chrome: home.chrome,
      course: data.course,
      methods: pay.methods,
      notesCount: pub.notesCount || 0,
      examsCount: pub.examsCount || 0,
      slug: params.slug,
    };
  },
  head: ({ loaderData, params }) => {
    const c: any = (loaderData as any)?.course;
    return pageMeta({
      title: c?.title ? `${c.title} · Course` : "Course",
      description: cleanText(c?.summary || c?.description, 160),
      path: `/courses/${params.slug}`,
      image: c?.image || c?.coverImage || "",
      noindex: !c?.title,
      jsonLd: compactSchema(courseSchema({ url: `${siteOrigin()}/courses/${params.slug}`, name: c?.title || "", description: c?.summary || c?.description, providerName: c?.providerName || c?.provider_name || "" })),
    });
  },
  component: CourseDetail,
});

function CourseDetail() {
  const { chrome, course, methods, notesCount, examsCount, slug } = Route.useLoaderData();
  if (!course) {
    return (
      <SiteFrame chrome={chrome}>
        <p className="py-12 text-center text-mute">Course not found.</p>
      </SiteFrame>
    );
  }
  const mode = course.access_mode || "pay_first";
  return (
    <SiteFrame chrome={chrome}>
      <article className="mx-auto max-w-3xl px-3 py-8">
        <Link to="/courses" className="text-sm text-claret">
          ← Courses
        </Link>
        <h1 className="mt-3 font-serif text-3xl text-ink">{course.title}</h1>
        <p className="mt-2 text-mute">{course.summary}</p>
        <p className="mt-3 font-serif text-2xl text-claret">
          {course.price_cents > 0 ? `KSh ${(course.price_cents / 100).toLocaleString()}` : "Free"}
        </p>
        <ul className="mt-3 space-y-1 text-sm text-mute">
          <li>
            Access: <strong>{mode === "study_first" ? "Study first (pay later for cert)" : "Pay first"}</strong>
          </li>
          <li>
            {notesCount} note(s) · {examsCount} exam(s) · Pass mark {course.pass_percent || 70}%
          </li>
          {course.certificate_enabled !== false ? <li>Certificate available after pass</li> : null}
        </ul>

        <p className="mt-4">
          <Link
            to="/how-it-works/$key"
            params={{ key: "courses" }}
            className="inline-flex items-center gap-1 rounded-lg border border-claret/40 bg-claret/5 px-3 py-1.5 text-sm font-semibold text-claret hover:bg-claret/10"
          >
            Click here to read how it works →
          </Link>
        </p>

        <div className="prose mt-6 whitespace-pre-wrap">{course.body_md}</div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/courses/$slug/learn" params={{ slug }} className={btnClass + " inline-block no-underline"}>
            Start learning
          </Link>
          <Link to="/join" className="rounded-lg border border-line px-4 py-2 text-sm font-semibold">
            Register to continue
          </Link>
        </div>

        {course.price_cents > 0 ? (
          <p className="mt-4 text-xs text-mute">
            Payment methods: {(methods || []).map((m: any) => m.method_code).join(", ") || "Set by LedgerlinePress"}
          </p>
        ) : null}
      </article>
    </SiteFrame>
  );
}
