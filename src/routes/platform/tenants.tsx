/**
 * Platform super-admin: list and create media organisation tenants.
 */
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteFrame } from "@/components/site-frame";
import { btnClass, inputClass } from "@/components/ui";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import {
  listTenantsAdminFn,
  createTenantAdminFn,
} from "@/lib/tenant/tenant-function";

export const Route = createFileRoute("/platform/tenants")({
  head: () => ({
    meta: [
      { title: "Tenants · Platform · LedgerlinePress" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PlatformTenantsPage,
});

function PlatformTenantsPage() {
  const { user, isPending } = useCurrentUserState();
  const [tenants, setTenants] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [subdomain, setSubdomain] = useState("");
  const [email, setEmail] = useState("");

  async function load() {
    try {
      const r = await listTenantsAdminFn();
      setTenants(r.tenants || []);
      setMsg("");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Could not load tenants");
      setTenants([]);
    }
  }

  useEffect(() => {
    if (user) void load();
  }, [user]);

  if (isPending) {
    return (
      <SiteFrame>
        <p className="p-8 text-sm text-mute">Loading…</p>
      </SiteFrame>
    );
  }

  if (!user) {
    return (
      <SiteFrame>
        <div className="mx-auto max-w-lg px-4 py-16 text-center">
          <h1 className="font-serif text-2xl">Platform tenants</h1>
          <p className="mt-2 text-sm text-mute">Sign in as a platform admin.</p>
          <Link to="/login" className={btnClass + " mt-4 inline-block"}>
            Sign in
          </Link>
        </div>
      </SiteFrame>
    );
  }

  return (
    <SiteFrame>
      <div className="mx-auto max-w-4xl px-4 py-10">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-700">
          Multi-tenant platform
        </p>
        <h1 className="mt-1 font-serif text-3xl text-slate-900">Media organisations</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          LedgerlinePress runs as one application for many independent newspapers. Each tenant has its
          own branding, members, and content scoped by <code className="text-xs">tenant_id</code>.
          Shared database, shared schema — isolation in every query.
        </p>

        {msg ? (
          <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950">
            {msg}
          </p>
        ) : null}

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold">Create tenant</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <input
              className={inputClass}
              placeholder="Organisation name (e.g. Nairobi News)"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!slug) {
                  setSlug(
                    e.target.value
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, "-")
                      .replace(/^-|-$/g, "")
                      .slice(0, 40),
                  );
                }
              }}
            />
            <input
              className={inputClass}
              placeholder="Slug (nairobi-news)"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
            />
            <input
              className={inputClass}
              placeholder="Subdomain (nairobi)"
              value={subdomain}
              onChange={(e) => setSubdomain(e.target.value)}
            />
            <input
              className={inputClass}
              placeholder="Contact email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <button
            type="button"
            className={btnClass + " mt-3"}
            disabled={busy || name.trim().length < 2 || slug.trim().length < 2}
            onClick={() =>
              void (async () => {
                setBusy(true);
                setMsg("");
                try {
                  await createTenantAdminFn({
                    data: {
                      name: name.trim(),
                      slug: slug.trim(),
                      subdomain: subdomain.trim() || slug.trim(),
                      contactEmail: email.trim(),
                    },
                  });
                  setName("");
                  setSlug("");
                  setSubdomain("");
                  setEmail("");
                  setMsg("Tenant created");
                  await load();
                } catch (e) {
                  setMsg(e instanceof Error ? e.message : "Create failed");
                } finally {
                  setBusy(false);
                }
              })()
            }
          >
            Create organisation
          </button>
        </section>

        <section className="mt-8">
          <h2 className="text-sm font-semibold text-slate-700">Tenants</h2>
          <ul className="mt-3 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
            {tenants.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                <div>
                  <p className="font-semibold text-slate-900">{t.displayName || t.name}</p>
                  <p className="text-xs text-slate-500">
                    /t/{t.slug}
                    {t.subdomain ? ` · ${t.subdomain}.*` : ""}
                    {t.customDomain ? ` · ${t.customDomain}` : ""}
                    {" · "}
                    {t.plan} · {t.status}
                  </p>
                </div>
                <Link
                  to="/t/$slug"
                  params={{ slug: t.slug }}
                  className="text-sm font-medium text-teal-800 underline"
                >
                  Open path
                </Link>
              </li>
            ))}
            {!tenants.length ? (
              <li className="px-4 py-6 text-sm text-slate-500">No tenants loaded.</li>
            ) : null}
          </ul>
        </section>
      </div>
    </SiteFrame>
  );
}
