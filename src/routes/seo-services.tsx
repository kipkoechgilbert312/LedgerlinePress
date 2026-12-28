import { pageHead } from "@/lib/news/seo-page";
import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  listLocalSeoPacksFn,
  listSeoServicePackagesFn,
  listPrPackagesFn,
  orderLocalSeoPackFn,
  orderSeoServicePackageFn,
  orderPrPackageFn,
} from "@/lib/news/seo-revenue-suite-function";
import { SiteFrame } from "@/components/site-frame";
import { btnClass, inputClass, areaClass } from "@/components/ui";

export const Route = createFileRoute("/seo-services")({
  head: ({ matches }) => pageHead("/seo-services", "Seo Services", "Search visibility services from LedgerlinePress for businesses and publishers.", matches),
  component: SeoServicesPage,
});

function SeoServicesPage() {
  const [local, setLocal] = useState<any[]>([]);
  const [svc, setSvc] = useState<any[]>([]);
  const [pr, setPr] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState({ name: "", email: "", phone: "", city: "", website: "", brief: "" });

  useEffect(() => {
    void Promise.all([listLocalSeoPacksFn(), listSeoServicePackagesFn(), listPrPackagesFn()]).then(
      ([a, b, c]) => {
        setLocal(a as any[]);
        setSvc(b as any[]);
        setPr(c as any[]);
      },
    );
  }, []);

  return (
    <SiteFrame>
      <div className="mx-auto max-w-3xl space-y-10 px-4 py-10">
        <header>
          <h1 className="font-serif text-3xl text-claret">SEO & visibility services</h1>
          <p className="mt-2 text-sm text-mute">
            Local SEO packs, monthly content packages, and clearly labelled sponsored coverage from LedgerlinePress.
          </p>
        </header>

        <section>
          <h2 className="text-lg font-semibold">Local SEO packs (SMEs)</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {local.map((p) => (
              <div key={p.id} className="rounded-xl border border-line p-4">
                <h3 className="font-semibold">{p.name}</h3>
                <p className="text-sm text-mute">{p.description}</p>
                <p className="mt-2 text-claret font-semibold">
                  {(Number(p.price_cents) / 100).toLocaleString()} {p.currency}
                </p>
                <button
                  type="button"
                  className={btnClass + " mt-3"}
                  onClick={() => {
                    if (!form.name || !form.email) {
                      setMsg("Enter business name and email below first.");
                      return;
                    }
                    void orderLocalSeoPackFn({
                      data: {
                        packId: p.id,
                        businessName: form.name,
                        contactEmail: form.email,
                        contactPhone: form.phone,
                        city: form.city,
                      },
                    }).then((r) => setMsg(r.message));
                  }}
                >
                  Order
                </button>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-lg font-semibold">Monthly SEO content packages</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {svc.map((p) => (
              <div key={p.id} className="rounded-xl border border-line p-4">
                <h3 className="font-semibold">{p.name}</h3>
                <p className="text-sm text-mute">{p.description}</p>
                <p className="mt-2 text-claret font-semibold">
                  {(Number(p.price_cents) / 100).toLocaleString()} {p.currency}/mo
                </p>
                <button
                  type="button"
                  className={btnClass + " mt-3"}
                  onClick={() => {
                    if (!form.name || !form.email) {
                      setMsg("Enter name and email below first.");
                      return;
                    }
                    void orderSeoServicePackageFn({
                      data: {
                        packageId: p.id,
                        clientName: form.name,
                        clientEmail: form.email,
                        websiteUrl: form.website,
                      },
                    }).then((r) => setMsg(r.message));
                  }}
                >
                  Order
                </button>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-lg font-semibold">Sponsored / PR marketplace</h2>
          <p className="text-xs text-mute">All published pieces are labelled as sponsored.</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {pr.map((p) => (
              <div key={p.id} className="rounded-xl border border-line p-4">
                <h3 className="font-semibold">{p.name}</h3>
                <p className="text-sm text-mute">{p.description}</p>
                <p className="mt-2 text-claret font-semibold">
                  {(Number(p.price_cents) / 100).toLocaleString()} {p.currency}
                </p>
                <button
                  type="button"
                  className={btnClass + " mt-3"}
                  onClick={() => {
                    if (!form.name || !form.email) {
                      setMsg("Enter brand name and email below first.");
                      return;
                    }
                    void orderPrPackageFn({
                      data: {
                        packageId: p.id,
                        brandName: form.name,
                        contactEmail: form.email,
                        targetUrl: form.website,
                        brief: form.brief,
                      },
                    }).then((r) => setMsg(r.message));
                  }}
                >
                  Request placement
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-line bg-card p-4 space-y-2">
          <h2 className="text-sm font-semibold">Your details</h2>
          <input className={inputClass + " w-full"} placeholder="Business / brand name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className={inputClass + " w-full"} placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className={inputClass + " w-full"} placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <input className={inputClass + " w-full"} placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          <input className={inputClass + " w-full"} placeholder="Website URL" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
          <textarea className={areaClass + " w-full"} placeholder="Brief (for PR)" rows={3} value={form.brief} onChange={(e) => setForm({ ...form, brief: e.target.value })} />
          {msg ? <p className="text-sm text-teal-800">{msg}</p> : null}
        </section>
      </div>
    </SiteFrame>
  );
}
