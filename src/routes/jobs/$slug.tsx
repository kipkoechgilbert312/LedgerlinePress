import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteFrame } from "@/components/site-frame";
import { CrossDiscoveryRail } from "@/components/cross-discovery-rail";
import { btnClass, btnLine, inputClass, areaClass, Field } from "@/components/ui";
import {
  jobBySlugFn,
  getHome,
  jobCvSettingsFn,
  matchCvJobFn,
  submitJobApplicationFn,
  relatedJobsAdFn,
} from "@/lib/news/api-functions";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { renderMarkdown } from "@/components/markdown-editor";

export const Route = createFileRoute("/jobs/$slug")({
  loader: async ({ params }) => {
    const home = await getHome();
    const job = await jobBySlugFn({ data: params.slug });
    let cvSettings = null;
    try {
      cvSettings = await jobCvSettingsFn();
    } catch {
      cvSettings = null;
    }
    return { chrome: home.chrome, today: home.today, job, cvSettings };
  },
  head: ({ loaderData }) => {
    const job = loaderData?.job as any;
    const origin = "https://www.ledgerlinepress.com";
    const schema = job
      ? {
          "@context": "https://schema.org",
          "@type": "JobPosting",
          title: job.title,
          description: (job.description || "").slice(0, 5000),
          datePosted: job.publishedAt || undefined,
          validThrough: job.applicationDeadline || job.deadline || job.expiresAt || undefined,
          employmentType: (job.employmentType || "FULL_TIME").toUpperCase(),
          hiringOrganization: {
            "@type": "Organization",
            name: job.companyName || "Employer",
            sameAs: job.companyWebsite || undefined,
            logo: job.companyLogo || undefined,
          },
          jobLocation: job.city
            ? {
                "@type": "Place",
                address: {
                  "@type": "PostalAddress",
                  addressLocality: job.city,
                  addressCountry: "KE",
                },
              }
            : undefined,
          baseSalary:
            job.salaryMin || job.salaryMax
              ? {
                  "@type": "MonetaryAmount",
                  currency: job.currency || "KES",
                  value: {
                    "@type": "QuantitativeValue",
                    minValue: job.salaryMin || undefined,
                    maxValue: job.salaryMax || job.salaryMin || undefined,
                    unitText: "MONTH",
                  },
                }
              : undefined,
          url: `${origin}/jobs/${job.slug}`,
        }
      : null;
    return {
      meta: [
        { title: job ? `${job.seoTitle || job.title} · Jobs` : "Job" },
        { name: "description", content: job?.seoDescription || job?.description?.slice(0, 160) || "" },
        { property: "og:title", content: job ? job.title : "Job" },
        { property: "og:description", content: job?.seoDescription || job?.description?.slice(0, 160) || "" },
        { property: "og:image", content: job?.companyLogo || job?.coverUrl || "/og.jpg" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: job ? job.title : "Job" },
        { name: "twitter:description", content: job?.seoDescription || job?.description?.slice(0, 160) || "" },
        { name: "twitter:image", content: job?.companyLogo || job?.coverUrl || "/og.jpg" },
      ],
      scripts: schema
        ? [
            {
              type: "application/ld+json",
              children: JSON.stringify(schema),
            },
          ]
        : [],
    };
  },
  component: JobDetailPage,
});

function JobDetailPage() {
  const { chrome, today, job, cvSettings } = Route.useLoaderData();
  const { user } = useCurrentUserState();
  const [showPopup, setShowPopup] = useState(false);
  const [cvToken, setCvToken] = useState("");
  const [match, setMatch] = useState<any>(null);
  const [cover, setCover] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (cvSettings?.popupEnabled && job) {
      const key = `ll-job-popup-${job.id}`;
      if (typeof sessionStorage !== "undefined" && !sessionStorage.getItem(key)) {
        setShowPopup(true);
      }
    }
  }, [job?.id, cvSettings?.popupEnabled]);

  useEffect(() => {
    if (user?.primaryEmail) setEmail(user.primaryEmail);
    if (user?.displayName) setName(user.displayName);
  }, [user?.primaryEmail, user?.displayName]);

  if (!job) {
    return (
      <SiteFrame chrome={chrome} today={today}>
        <p>Job not found.</p>
        <Link to="/jobs">Back to jobs</Link>
      </SiteFrame>
    );
  }

  function dismissPopup() {
    setShowPopup(false);
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.setItem(`ll-job-popup-${job.id}`, "1");
    }
  }

  async function runMatch() {
    if (!cvToken.trim()) {
      setError("Paste your CV download token (from CV builder after payment/preview order).");
      return;
    }
    setBusy(true);
    setError("");
    setMatch(null);
    try {
      const res = await matchCvJobFn({ data: { jobId: job.id, token: cvToken.trim() } });
      setMatch(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Match failed.");
    } finally {
      setBusy(false);
    }
  }

  async function applyWithCv() {
    setBusy(true);
    setError("");
    setNote("");
    try {
      const res = await submitJobApplicationFn({
        data: {
          jobId: job.id,
          name: name || "Applicant",
          email: email,
          cvToken: cvToken.trim() || undefined,
          coverBody: cover || undefined,
        },
      });
      setNote(res.message);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not apply.");
    } finally {
      setBusy(false);
    }
  }

  const applyMin = cvSettings?.applyMin ?? 70;
  const revampBelow = cvSettings?.revampBelow ?? 65;

  return (
    <SiteFrame chrome={chrome} today={today}>
      <Link to="/jobs" className="text-sm text-claret">
        ← All jobs
      </Link>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {job.isUrgent || job.urgent ? (
          <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-[11px] font-bold uppercase text-white">Urgent hire</span>
        ) : (
          <span className="rounded-full bg-teal-700/15 px-2.5 py-0.5 text-[11px] font-bold uppercase text-teal-900">Open role</span>
        )}
        {job.isPremium ? (
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold uppercase text-amber-900">Featured</span>
        ) : null}
      </div>
      <h1 className="mt-2 font-serif text-3xl text-ink sm:text-4xl">{job.title}</h1>
      <p className="mt-2 text-sm text-mute">
        {job.companyName} · {job.city} · {job.category} · {job.employmentType?.replace("_", " ")}
      </p>
      {job.salaryMin > 0 ? (
        <p className="mt-1 text-sm font-semibold">
          {job.currency} {job.salaryMin}
          {job.salaryMax ? ` – ${job.salaryMax}` : ""}
        </p>
      ) : null}
      <div
        className="story-body mt-8"
        dangerouslySetInnerHTML={{ __html: renderMarkdown(job.description || "") }}
      />
      {job.requirements ? (
        <>
          <h2 className="mt-8 font-serif text-2xl">Requirements</h2>
          <div
            className="story-body mt-2"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(job.requirements) }}
          />
        </>
      ) : null}

      {/* How to apply — methods set by employer / editor / admin */}
      <section className="mt-10 overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 to-white p-5 shadow-sm">
        <p className="text-[11px] font-bold uppercase tracking-wider text-teal-800">How to apply</p>
        <h2 className="mt-1 font-serif text-2xl text-ink">Application channels</h2>
        <div className="mt-4 space-y-3">
          {(job.applyMode === "url" || job.applyMode === "both" || job.applyUrl) && job.applyUrl ? (
            <a
              href={job.applyUrl}
              target="_blank"
              rel="noreferrer"
              className={btnClass + " inline-flex bg-teal-700 text-white no-underline"}
            >
              Apply on employer site →
            </a>
          ) : null}
          {(job.applyMode === "email" || job.applyMode === "both" || job.applyEmail) && job.applyEmail ? (
            <p className="text-sm">
              <span className="text-mute">Email applications:</span>{" "}
              <a className="font-semibold text-teal-800" href={`mailto:${job.applyEmail}?subject=${encodeURIComponent("Application: " + (job.title || ""))}`}>
                {job.applyEmail}
              </a>
            </p>
          ) : null}
          {job.applyPhone || job.applicationPhone ? (
            <p className="text-sm">
              <span className="text-mute">Call / WhatsApp:</span>{" "}
              <a className="font-semibold text-teal-800" href={`tel:${job.applyPhone || job.applicationPhone}`}>
                {job.applyPhone || job.applicationPhone}
              </a>
            </p>
          ) : null}
          {job.applyInstructions || job.applicationInstructions ? (
            <div className="rounded-xl border border-teal-100 bg-white/80 p-3 text-sm text-ink">
              <p className="font-semibold text-teal-900">Instructions from the poster</p>
              <p className="mt-1 whitespace-pre-wrap text-mute">{job.applyInstructions || job.applicationInstructions}</p>
            </div>
          ) : null}
          {!job.applyUrl && !job.applyEmail && !job.applyPhone && !job.applicationPhone && !job.applyInstructions ? (
            <p className="text-sm text-mute">
              Follow the requirements above and submit using the contact details published by the employer. Application method will appear here when the poster adds one.
            </p>
          ) : null}
        </div>
      </section>

      {/* Share */}
      <section className="mt-6 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-mute">Share</span>
        <a
          className="rounded-full border border-line bg-card px-3 py-1.5 text-xs font-semibold no-underline hover:border-teal-600"
          href={`https://wa.me/?text=${encodeURIComponent((job.title || "") + " " + (typeof window !== "undefined" ? window.location.href : ""))}`}
          target="_blank"
          rel="noreferrer"
        >
          WhatsApp
        </a>
        <a
          className="rounded-full border border-line bg-card px-3 py-1.5 text-xs font-semibold no-underline hover:border-teal-600"
          href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(job.title || "")}&url=${encodeURIComponent("https://www.ledgerlinepress.com/jobs/" + (job.slug || ""))}`}
          target="_blank"
          rel="noreferrer"
        >
          X
        </a>
        <a
          className="rounded-full border border-line bg-card px-3 py-1.5 text-xs font-semibold no-underline hover:border-teal-600"
          href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent("https://www.ledgerlinepress.com/jobs/" + (job.slug || ""))}`}
          target="_blank"
          rel="noreferrer"
        >
          Facebook
        </a>
        <button
          type="button"
          className="rounded-full border border-line bg-card px-3 py-1.5 text-xs font-semibold hover:border-teal-600"
          onClick={() => {
            try {
              void navigator.clipboard.writeText(window.location.href);
            } catch {}
          }}
        >
          Copy link
        </button>
      </section>

      {/* Professional career services — soft CTA */}
      <aside className="mt-8 rounded-2xl border border-line bg-card p-5 shadow-sm">
        <p className="text-[11px] font-bold uppercase tracking-wider text-claret">Career services</p>
        <h2 className="mt-1 font-serif text-xl text-ink">Strengthen your application materials</h2>
        <p className="mt-2 text-sm text-mute">
          Competitive roles often receive hundreds of applications. A polished CV and tailored cover letter help hiring managers see your fit quickly.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link to="/services/cv-builder" search={{ job: job.slug } as any} className={btnClass + " bg-claret text-white no-underline"}>
            Professional CV builder
          </Link>
          <Link to="/services/cover-letter" className={btnLine + " no-underline"}>
            Cover letter service
          </Link>
        </div>
      </aside>

      <RelatedJobsUnit job={job} />
      <CrossDiscoveryRail
        placement="job_detail"
        kind="job"
        category={job.category || "jobs"}
        title={job.title}
        excludeIds={[job.id]}
        heading="More opportunities & career reads"
      />
    </SiteFrame>
  );
}


function RelatedJobsUnit({ job }: { job: { id: string; title: string; category?: string } }) {
  const [items, setItems] = useState<any[]>([]);
  useEffect(() => {
    void (async () => {
      try {
        const list = await relatedJobsAdFn({
          data: { category: job.category || "", title: job.title, excludeId: job.id, limit: 4 },
        });
        setItems(list || []);
      } catch {
        setItems([]);
      }
    })();
  }, [job.id, job.category, job.title]);
  if (!items.length) return null;
  return (
    <aside className="mt-10 rounded-2xl border border-line bg-card p-5 shadow-sm" aria-label="Related jobs">
      <p className="text-xs font-semibold uppercase tracking-wider text-teal-800">Related &amp; similar roles</p>
      <h2 className="mt-1 font-serif text-2xl text-ink">You may also like</h2>
      <ul className="mt-4 divide-y divide-line">
        {items.map((j) => (
          <li key={j.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
            <div>
              <Link to="/jobs/$slug" params={{ slug: j.slug }} className="font-semibold text-ink hover:text-teal-800">
                {j.title}
              </Link>
              <p className="text-xs text-mute">
                {j.companyName} · {j.category || "—"} · {j.city || "—"}
                {j.isUrgent || j.urgent ? " · Urgent" : ""}
              </p>
            </div>
            <Link to="/jobs/$slug" params={{ slug: j.slug }} className="text-xs font-semibold text-teal-800">
              View →
            </Link>
          </li>
        ))}
      </ul>
      <Link to="/jobs" className="mt-3 inline-block text-sm font-semibold text-teal-800">
        Browse all jobs →
      </Link>
    </aside>
  );
}
