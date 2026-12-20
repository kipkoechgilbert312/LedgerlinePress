/**
 * Public tenant path entry: /t/:slug — identifies organisation context.
 */
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getTenantPublicFn } from "@/lib/tenant/tenant-function";

export const Route = createFileRoute("/t/$slug")({
  loader: async ({ params }) => {
    const r = await getTenantPublicFn({ data: { slug: params.slug } }).catch(() => ({
      tenant: null,
    }));
    return { tenant: r.tenant };
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: `${loaderData?.tenant?.displayName || loaderData?.tenant?.name || "Organisation"} · LedgerlinePress`,
      },
    ],
  }),
  component: TenantHome,
});

function TenantHome() {
  const { tenant } = Route.useLoaderData();
  if (!tenant) {
    return (
      <SiteFrame>
        <div className="mx-auto max-w-lg px-4 py-16 text-center">
          <h1 className="font-serif text-2xl">Organisation not found</h1>
          <Link to="/" className="mt-4 inline-block text-teal-800 underline">
            Back to LedgerlinePress
          </Link>
        </div>
      </SiteFrame>
    );
  }

  // Persist tenant context for subsequent client calls
  if (typeof window !== "undefined") {
    try {
      sessionStorage.setItem("ll-tenant-id", tenant.id);
      sessionStorage.setItem("ll-tenant-slug", tenant.slug);
    } catch {
      /* */
    }
  }

  return (
    <SiteFrame>
      <div className="mx-auto max-w-3xl px-4 py-12">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-700">Tenant workspace</p>
        <h1 className="mt-2 font-serif text-4xl text-slate-900">{tenant.displayName || tenant.name}</h1>
        {tenant.tagline ? <p className="mt-2 text-slate-600">{tenant.tagline}</p> : null}
        <p className="mt-4 text-sm text-slate-500">
          Path <code className="rounded bg-slate-100 px-1">/t/{tenant.slug}</code>
          {tenant.subdomain ? (
            <>
              {" "}
              · subdomain <code className="rounded bg-slate-100 px-1">{tenant.subdomain}</code>
            </>
          ) : null}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/"
            className="rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Read on platform home
          </Link>
          <Link
            to="/jobs"
            className="rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold"
          >
            Jobs
          </Link>
        </div>
        <p className="mt-8 text-xs text-slate-400">
          Content for this organisation is scoped by tenant_id in the shared database. Platform owner:
          LedgerlinePress.
        </p>
      </div>
    </SiteFrame>
  );
}
