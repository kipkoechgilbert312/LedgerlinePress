import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome, getFeatureTermsFn, getAllFeatureTermsFn, getFeatureRegistryFn } from "@/lib/news/api-functions";
import { btnClass } from "@/components/ui";

/** Map feature key → service URL to return to after reading */
const SERVICE_HREF: Record<string, string> = {
  classifieds: "/classifieds",
  courses: "/courses",
  directory: "/directory",
  newsletter: "/newsletter",
  leads: "/leads",
  events: "/events",
  jobs: "/jobs",
  community: "/community",
  alerts: "/alerts",
  space: "/space-request",
  tips: "/earn",
  earn: "/earn",
  author_verify: "/become-author",
};

const SERVICE_LABEL: Record<string, string> = {
  classifieds: "Classifieds",
  courses: "Courses",
  directory: "Directory",
  newsletter: "Newsletter",
  leads: "Get a quote",
  events: "Events",
  jobs: "Jobs",
  community: "Community",
  alerts: "Alerts",
  space: "Request a space",
  tips: "Earn / Tips",
  earn: "Earn",
  author_verify: "Become an author",
};

export const Route = createFileRoute("/how-it-works/$key")({
  loader: async ({ params }) => {
    const [home, one, all, reg] = await Promise.all([
      getHome(),
      getFeatureTermsFn({ data: { key: params.key } }),
      getAllFeatureTermsFn(),
      getFeatureRegistryFn().catch(() => ({ features: [] })),
    ]);
    const feature = (reg.features || []).find((f: any) => f.key === params.key);
    return {
      chrome: home.chrome,
      terms: one.terms,
      all: all.terms,
      key: params.key,
      featureHref: feature?.href || SERVICE_HREF[params.key] || "/",
      featureLabel: feature?.label || SERVICE_LABEL[params.key] || "this service",
    };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.terms?.title || "How it works"} · Ledgerline` },
      { name: "description", content: loaderData?.terms?.summary || "How Ledgerline features work." },
    ],
  }),
  component: HowItWorksPage,
});

function ContinueBox({
  featureHref,
  featureLabel,
  position,
}: {
  featureHref: string;
  featureLabel: string;
  position: "top" | "bottom";
}) {
  return (
    <div
      className={
        position === "top"
          ? "mt-4 rounded-xl border border-claret/30 bg-claret/5 p-4"
          : "mt-10 rounded-xl border border-claret/40 bg-claret/5 p-5"
      }
    >
      <p className="text-sm font-semibold text-ink">
        {position === "top" ? "Read this guide first" : "Finished reading?"}
      </p>
      <p className="mt-1 text-sm text-mute">
        {position === "top"
          ? "Understand how this service works, then register (or sign in) to continue."
          : "Register or sign in to use this service. If you already have an account, go straight back."}
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Link
          to="/join"
          className={btnClass + " inline-flex items-center justify-center no-underline"}
        >
          Register to continue
        </Link>
        <Link
          to="/login"
          className="inline-flex items-center rounded-lg border border-line bg-paper px-4 py-2 text-sm font-semibold text-ink hover:border-claret"
        >
          Sign in
        </Link>
        <a
          href={featureHref}
          className="inline-flex items-center rounded-lg border border-line px-4 py-2 text-sm font-semibold text-claret hover:bg-card"
        >
          ← Back to {featureLabel}
        </a>
      </div>
    </div>
  );
}

function HowItWorksPage() {
  const { chrome, terms, all, key, featureHref, featureLabel } = Route.useLoaderData();

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-3xl px-3 py-8">
        <p className="text-sm text-mute">
          <Link to="/how-it-works" className="text-claret">
            All features
          </Link>
          {" · "}
          <a href={featureHref} className="text-claret">
            {featureLabel}
          </a>
        </p>

        <h1 className="mt-2 font-serif text-3xl text-claret">{terms?.title || `How ${featureLabel} works`}</h1>
        {terms?.summary ? <p className="mt-2 text-mute">{terms?.summary}</p> : null}

        <ContinueBox featureHref={featureHref} featureLabel={featureLabel} position="top" />

        <div className="prose mt-8 max-w-none whitespace-pre-wrap text-ink">
          {terms?.body_md ||
            "Information for this feature will appear here once LedgerlinePress publishes it. Check back soon, or contact support."}
        </div>

        <ContinueBox featureHref={featureHref} featureLabel={featureLabel} position="bottom" />

        <h2 className="mt-12 font-serif text-lg">Other features</h2>
        <ul className="mt-2 space-y-1 text-sm">
          {(all || []).map((t: any) => (
            <li key={t.feature_key}>
              <Link
                to="/how-it-works/$key"
                params={{ key: t.feature_key }}
                className={
                  t.feature_key === key ? "font-semibold text-claret" : "text-ink hover:text-claret"
                }
              >
                {t.title}
              </Link>
              {t.summary ? <span className="text-mute"> — {t.summary}</span> : null}
            </li>
          ))}
        </ul>
      </div>

</SiteFrame>
  );
}
