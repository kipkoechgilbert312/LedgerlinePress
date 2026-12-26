import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome, getCertificateFn } from "@/lib/news/api-functions";
import { btnClass } from "@/components/ui";

export const Route = createFileRoute("/courses/certificate/$code")({
  loader: async ({ params }) => {
    const [home, data] = await Promise.all([
      getHome(),
      getCertificateFn({ data: { code: params.code } }),
    ]);
    return { chrome: home.chrome, certificate: data.certificate, branding: data.branding };
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: `Certificate ${loaderData?.certificate?.certificate_code || ""} · Ledgerline`,
      },
    ],
  }),
  component: CertificatePage,
});

function CertificatePage() {
  const { chrome, certificate: cert, branding } = Route.useLoaderData();

  if (!cert) {
    return (
      <SiteFrame chrome={chrome}>
        <p className="py-12 text-center text-mute">Certificate not found.</p>
      </SiteFrame>
    );
  }

  const issuer = cert.issuer_name || branding?.certificate_issuer_name || "Ledgerline";
  const stamp = cert.stamp_text || branding?.certificate_stamp_text || "Ledgerline Press";
  const footer =
    branding?.certificate_footer ||
    "This certificate confirms successful completion of the course requirements.";

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-3xl px-3 py-8">
        <div className="flex justify-end gap-2 print:hidden">
          <button type="button" className={btnClass} onClick={() => window.print()}>
            Download / Print PDF
          </button>
          <Link to="/courses" className="rounded-lg border border-line px-3 py-2 text-sm">
            Courses
          </Link>
        </div>

        <div
          id="certificate"
          className="mt-4 border-4 border-claret bg-paper p-8 text-center shadow-lg sm:p-12"
          style={{ fontFamily: "Georgia, serif" }}
        >
          <p className="text-xs uppercase tracking-[0.3em] text-mute">Certificate of completion</p>
          <h1 className="mt-4 font-serif text-3xl text-claret sm:text-4xl">{issuer}</h1>
          <p className="mt-6 text-sm text-mute">This is to certify that</p>
          <p className="mt-2 font-serif text-2xl font-bold text-ink sm:text-3xl">{cert.recipient_name}</p>
          <p className="mt-4 text-sm text-mute">has successfully completed</p>
          <p className="mt-2 font-serif text-xl text-ink">{cert.course_title}</p>
          <p className="mt-4 text-sm">
            with a score of <strong>{Number(cert.score_percent).toFixed(0)}%</strong>
          </p>
          <p className="mt-2 text-xs text-mute">
            Issued {new Date(cert.issued_at).toLocaleDateString()} · Code {cert.certificate_code}
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-2">
            {branding?.certificate_stamp_url ? (
              <img loading="lazy" decoding="async" src={branding.certificate_stamp_url} alt="" className="h-20 object-contain opacity-90" />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-claret/60 text-center text-[10px] font-bold uppercase leading-tight text-claret">
                {stamp}
              </div>
            )}
            <p className="text-xs font-semibold uppercase tracking-wider text-claret">{stamp}</p>
          </div>

          <p className="mt-8 text-xs text-mute">{footer}</p>
        </div>
      </div>
    </SiteFrame>
  );
}
