import { useState } from "react";
import { cleanText, compactSchema, pageMeta, serviceSchema, siteOrigin } from "@/lib/news/seo-engine";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { btnClass, inputClass, areaClass, Field } from "@/components/ui";
import { getServiceFn, createOrderFn, getPage, listServicesFn } from "@/lib/news/api-functions";
import { breadcrumbSchema } from "@/lib/news/seo-schema";
import { rankRelatedServices } from "@/lib/news/internal-links";
import { money } from "@/lib/news/format";

export const Route = createFileRoute("/services/$slug")({
  loader: async ({ params }) => {
    try {
      const [service, page, all] = await Promise.all([
        getServiceFn({ data: { slug: params.slug } }).catch(() => null),
        getPage({ data: "about" }).catch(() => null),
        listServicesFn().catch(() => []),
      ]);
      // Related services: same category first, then featured, then catalogue order.
      const cat = (service as any)?.category || "";
      const related = rankRelatedServices(Array.isArray(all) ? (all as any[]) : [], params.slug, cat, 4);
      return { service, chrome: page?.chrome, related };
    } catch {
      return { service: null, chrome: undefined, related: [] };
    }
  },
  head: ({ loaderData, params }) => {
    const sv: any = (loaderData as any)?.service;
    return pageMeta({
      title: sv?.title ? `${sv.title} · Services` : "Service",
      description: cleanText(sv?.summary, 160),
      path: `/services/${params.slug}`,
      image: sv?.image || sv?.coverImage || "",
      noindex: !sv?.title,
      jsonLd: compactSchema(breadcrumbSchema(siteOrigin(), [{ name: "Services", path: "/services" }, { name: sv?.category || "Services", path: "/services" }, { name: sv?.title || "Service", path: `/services/${params.slug}` }]), serviceSchema({ url: `${siteOrigin()}/services/${params.slug}`, name: sv?.title || "", description: sv?.summary, providerName: sv?.providerName || sv?.provider_name || "", image: sv?.image || sv?.coverImage || "" })),
    });
  },
  component: ServiceOrderPage,
});

function ServiceOrderPage() {
  const { service, chrome, related } = Route.useLoaderData() as any;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [brief, setBrief] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [orderId, setOrderId] = useState("");

  /* chrome optional — SiteFrame supplies defaults */
  if (!service) {
    return (
      <SiteFrame chrome={chrome}>
        <h1 className="font-serif text-3xl">Service not found</h1>
        <Link to="/services" className="mt-4 inline-block text-claret">All services</Link>
      </SiteFrame>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr(""); setMsg("");
    try {
      const order = await createOrderFn({
        data: {
          serviceId: service!.id,
          customerName: name,
          customerEmail: email,
          customerPhone: phone,
          brief,
        },
      });
      setOrderId((order as any).id);
      setMsg(
        `Order placed (${((order as any).id).slice(0, 8)}…). Status: ${((order as any).status)}. ` +
          `Pay ${money(((order as any).amountCents), ((order as any).currency))} via the payment details on the site, then the desk will confirm.`,
      );
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : "Could not place order.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-2xl">
        <nav aria-label="Breadcrumb" className="text-sm text-mute">
          <Link to="/services" className="hover:text-claret">Services</Link>
          {service.category ? <span> / {service.category}</span> : null}
        </nav>
        <h1 className="mt-2 font-serif text-4xl">{service.title}</h1>
        <p className="mt-2 text-mute">{service.summary}</p>
        <p className="mt-4 font-serif text-3xl tabular-nums">{money(service.priceCents, service.currency)}</p>
        <div className="story-body mt-6 whitespace-pre-wrap text-sm">{service.body}</div>

        <form className="mt-10 space-y-4 border border-line p-5" onSubmit={(e) => void submit(e)}>
          <h2 className="font-serif text-2xl">Place order</h2>
          <Field label="Full name">
            <input className={inputClass} required value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="Email">
            <input type="email" className={inputClass} required value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Field label="Phone (M-Pesa / WhatsApp)">
            <input className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} />
          </Field>
          <Field label="Brief / instructions">
            <textarea className={areaClass} rows={6} required value={brief} onChange={(e) => setBrief(e.target.value)}
              placeholder="Describe what you need. For CV revamp, paste or describe your current CV and target roles." />
          </Field>
          <button type="submit" className={btnClass} disabled={busy}>
            {busy ? "Submitting…" : "Submit order"}
          </button>
          {msg ? <p className="text-sm text-green-800">{msg}</p> : null}
          {err ? <p className="text-sm text-claret">{err}</p> : null}
          {orderId ? (
            <p className="text-xs text-mute">
              Reference the order ID when paying: <code>{orderId}</code>
            </p>
          ) : null}
        </form>

        {Array.isArray(related) && related.length > 0 ? (
          <section className="mt-12 border-t border-line pt-8" aria-labelledby="related-services">
            <h2 id="related-services" className="font-serif text-2xl">More services you may need</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {related.map((r: any) => (
                <li key={r.slug}>
                  <Link to="/services/$slug" params={{ slug: r.slug }} className="block rounded-xl border border-line p-4 hover:border-claret">
                    <span className="text-xs font-semibold uppercase tracking-wider text-mute">{r.category}</span>
                    <span className="mt-1 block font-semibold text-ink">{r.title}</span>
                    <span className="mt-1 block text-sm text-mute">{r.summary}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm">
              <Link to="/services" className="font-semibold text-claret hover:underline">Browse all services</Link>
            </p>
          </section>
        ) : null}
      </div>
    </SiteFrame>
  );
}
