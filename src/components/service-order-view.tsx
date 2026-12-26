import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { initiateServicePaymentFn } from "@/lib/news/api-functions";
import { placeOrderWithCvFn, revampOrderStatusFn } from "@/lib/news/revamp-orders-function";
import { money } from "@/lib/news/format";

/**
 * Order page shared by every premium service. Layout, copy and pricing come from the
 * service (admin-managed). Attachments appear only for services that accept them.
 */
/* ---------- admin-written description: "## Heading", "- bullet", "1. step", paragraphs ---------- */
function Description({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  let bullets: string[] = [];
  let steps: string[] = [];
  const flush = () => {
    if (bullets.length) {
      out.push(
        <ul key={`b${out.length}`} className="mt-4 space-y-3">
          {bullets.map((b, i) => (
            <li key={i} className="flex gap-3 text-[16px] leading-relaxed text-slate-700">
              <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-rose-500" aria-hidden="true" />
              {b}
            </li>
          ))}
        </ul>,
      );
      bullets = [];
    }
    if (steps.length) {
      out.push(
        <ol key={`s${out.length}`} className="mt-4 space-y-4">
          {steps.map((s, i) => (
            <li key={i} className="flex gap-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-950 text-sm font-black text-white">{i + 1}</span>
              <span className="pt-1 text-[16px] leading-relaxed text-slate-700">{s}</span>
            </li>
          ))}
        </ol>,
      );
      steps = [];
    }
  };
  for (const raw of String(text || "").split("\n")) {
    const line = raw.trim();
    if (!line) {
      flush();
      continue;
    }
    if (line.startsWith("## ")) {
      flush();
      out.push(
        <h3 key={`h${out.length}`} className="mt-10 font-serif text-2xl font-bold text-slate-950 first:mt-0">
          {line.slice(3)}
        </h3>,
      );
    } else if (line.startsWith("- ")) {
      bullets.push(line.slice(2));
    } else if (/^\d+\.\s/.test(line)) {
      steps.push(line.replace(/^\d+\.\s/, ""));
    } else {
      flush();
      out.push(
        <p key={`p${out.length}`} className="mt-4 text-[16px] leading-relaxed text-slate-700">
          {line}
        </p>,
      );
    }
  }
  flush();
  return <div>{out}</div>;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] || "");
    r.onerror = () => reject(new Error("Could not read the file."));
    r.readAsDataURL(file);
  });
}

type OrderState = {
  id: string;
  status: string;
  amountCents: number;
  currency: string;
  unlocked: boolean;
  cvAttached: boolean;
};

const inp =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-rose-400 focus:ring-2 focus:ring-rose-100";

export function ServiceOrderView({ service, chrome }: { service: any; chrome?: any }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [brief, setBrief] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [note, setNote] = useState("");
  const [order, setOrder] = useState<OrderState | null>(null);
  const [payPhone, setPayPhone] = useState("");

  // Poll the order until it is paid. Only the email that placed the order can read it.
  useEffect(() => {
    if (!order || order.unlocked || !email) return;
    const t = window.setInterval(() => {
      void revampOrderStatusFn({ data: { orderId: order.id, email } })
        .then((s: any) => {
          if (s) setOrder((o) => (o ? { ...o, ...s } : o));
        })
        .catch(() => null);
    }, 6000);
    return () => window.clearInterval(t);
  }, [order?.id, order?.unlocked, email]);

  if (!service) {
    return (
      <SiteFrame chrome={chrome}>
        <div className="mx-auto max-w-2xl px-5 py-24 text-center">
          <h1 className="font-serif text-4xl text-slate-950">This service is not available</h1>
          <p className="mt-3 text-slate-600">It may have been updated or withdrawn.</p>
          <Link to="/services" className="mt-6 inline-block font-semibold text-rose-700">See all services →</Link>
        </div>
      </SiteFrame>
    );
  }

  const svc: any = service;
  const onSale = svc.effectivePriceCents < svc.priceCents;
  const isRevamp = svc.serviceType === "cv_revamp";
  const acceptsFile = svc.allowAttachments !== false;
  const headline = svc.salesHeadline || svc.title;

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setNote("");
    if (acceptsFile && isRevamp && !file) return setErr("Attach your current CV so our editor can start as soon as payment is confirmed.");
    setBusy(true);
    try {
      const cvFile =
        acceptsFile && file ? { filename: file.name, mime: file.type, dataBase64: await fileToBase64(file) } : null;
      const o: any = await placeOrderWithCvFn({
        data: { serviceId: svc.id, customerName: name, customerEmail: email, customerPhone: phone, brief, cvFile },
      });
      setOrder({
        id: String(o.id),
        status: String(o.status),
        amountCents: Number(o.amountCents) || 0,
        currency: String(o.currency || "KES"),
        unlocked: ["paid", "in_progress", "delivered"].includes(String(o.status)),
        cvAttached: Boolean(o.cvAttached),
      });
      setPayPhone(phone);
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : "We could not place your order. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function payNow() {
    if (!order) return;
    setBusy(true);
    setErr("");
    try {
      const r: any = await initiateServicePaymentFn({ data: { orderId: order.id, phone: payPhone } });
      setNote(r?.message || "Check your phone and enter your M-Pesa PIN to approve the payment.");
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : "Payment could not be started. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <SiteFrame chrome={chrome}>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-rose-900 text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-amber-400/20 blur-3xl" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-5 py-14 sm:py-20">
          <Link to="/services" className="text-xs font-semibold uppercase tracking-widest text-white/60 no-underline hover:text-white">← All services</Link>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white/90 ring-1 ring-white/20">{svc.category}</span>
            {svc.turnaroundText ? (
              <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white/90 ring-1 ring-white/20">{svc.turnaroundText}</span>
            ) : null}
            {onSale ? (
              <span className="rounded-full bg-amber-400 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-neutral-900">
                {svc.discountLabel || `Save ${svc.discountPercent}%`}
              </span>
            ) : null}
          </div>
          <h1 className="mt-5 max-w-3xl font-serif text-4xl font-bold leading-[1.1] sm:text-5xl">{headline}</h1>
          {svc.summary ? <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/80">{svc.summary}</p> : null}
          <div className="mt-8 flex flex-wrap items-end gap-4">
            <p className="font-serif text-4xl font-bold tabular-nums">{money(svc.effectivePriceCents, svc.currency)}</p>
            {onSale ? <p className="pb-1 text-lg font-semibold text-white/50 line-through tabular-nums">{money(svc.priceCents, svc.currency)}</p> : null}
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-14 lg:grid-cols-[1.35fr_1fr]">
        {/* Story */}
        <article className="space-y-12">
          {svc.salesPoints?.length ? (
            <section className="rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white p-7">
              <h2 className="font-serif text-2xl font-bold text-slate-950">What you get</h2>
              <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                {svc.salesPoints.map((h: string) => (
                  <li key={h} className="flex gap-3 text-[15px] leading-relaxed text-slate-800">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-xs font-black text-white">✓</span>
                    {h}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {svc.body ? <Description text={svc.body} /> : null}

          {svc.guarantee ? (
            <section className="flex gap-5 rounded-3xl border border-amber-200 bg-amber-50 p-7">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-400 text-2xl">🛡️</span>
              <div>
                <h2 className="font-serif text-xl font-bold text-slate-950">Our promise to you</h2>
                <p className="mt-2 text-[15px] leading-relaxed text-slate-700">{svc.guarantee}</p>
              </div>
            </section>
          ) : null}

          {svc.faq?.length ? (
            <section>
              <h2 className="font-serif text-2xl font-bold text-slate-950">Questions people ask before they order</h2>
              <div className="mt-5 divide-y divide-slate-200 rounded-3xl border border-slate-200 bg-white">
                {svc.faq.map((f: { q: string; a: string }) => (
                  <details key={f.q} className="group px-6 py-5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-slate-950">
                      {f.q}
                      <span className="text-xl text-rose-600 transition group-open:rotate-45" aria-hidden="true">+</span>
                    </summary>
                    <p className="mt-3 text-[15px] leading-relaxed text-slate-600">{f.a}</p>
                  </details>
                ))}
              </div>
            </section>
          ) : null}
        </article>

        {/* Order card */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
            <div className="h-1.5 bg-gradient-to-r from-rose-500 via-orange-400 to-amber-300" aria-hidden="true" />
            <div className="p-7">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-slate-500">Your price</p>
                  <p className="mt-1 font-serif text-4xl font-bold tabular-nums text-slate-950">{money(svc.effectivePriceCents, svc.currency)}</p>
                  {onSale ? <p className="mt-1 text-sm font-semibold text-slate-400 line-through tabular-nums">{money(svc.priceCents, svc.currency)}</p> : null}
                </div>
                {onSale ? (
                  <span className="mb-1 rounded-full bg-rose-600 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white">
                    {svc.discountLabel || `Save ${svc.discountPercent}%`}
                  </span>
                ) : null}
              </div>
              {svc.paymentNote ? <p className="mt-3 text-sm leading-relaxed text-slate-600">{svc.paymentNote}</p> : null}

              {!order ? (
                <form className="mt-6 space-y-4" onSubmit={(e) => void placeOrder(e)}>
                  <Field label="Full name"><input required maxLength={120} value={name} onChange={(e) => setName(e.target.value)} className={inp} autoComplete="name" /></Field>
                  <Field label="Email (your order updates are sent here)"><input type="email" required maxLength={190} value={email} onChange={(e) => setEmail(e.target.value)} className={inp} autoComplete="email" /></Field>
                  <Field label="M-Pesa phone number"><input value={phone} maxLength={20} inputMode="tel" onChange={(e) => setPhone(e.target.value)} className={inp} placeholder="07xx xxx xxx" /></Field>
                  <Field label={isRevamp ? "Target role and industry" : "Anything we should know"}>
                    <textarea rows={3} maxLength={1500} value={brief} onChange={(e) => setBrief(e.target.value)} className={inp} placeholder={isRevamp ? "e.g. Accounts officer, banking sector" : ""} />
                  </Field>
                  {acceptsFile ? (
                  <Field label={isRevamp ? "Attach your current CV" : "Attach a CV (optional)"}>
                    <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-4">
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                        onChange={(e) => {
                          const f = e.target.files?.[0] || null;
                          if (f && f.size > 4 * 1024 * 1024) {
                            setErr("That file is larger than 4 MB. Please choose a smaller file.");
                            e.target.value = "";
                            setFile(null);
                            return;
                          }
                          setErr("");
                          setFile(f);
                        }}
                        className="block w-full text-sm text-slate-700 file:mr-3 file:rounded-full file:border-0 file:bg-slate-950 file:px-4 file:py-2 file:text-xs file:font-bold file:text-white"
                      />
                      <p className="mt-2 text-xs text-slate-500">
                        {file ? `Selected: ${file.name}` : "PDF or Word document, up to 4 MB."}
                      </p>
                    </div>
                  </Field>
                  ) : null}
                  <button type="submit" disabled={busy} className="h-14 w-full rounded-full bg-gradient-to-r from-rose-600 to-orange-500 text-sm font-extrabold text-white shadow-xl transition hover:-translate-y-0.5 disabled:opacity-60">
                    {busy ? "Placing your order…" : svc.ctaLabel || "Order now"}
                  </button>
                  {acceptsFile ? (
                    <p className="text-center text-[11px] text-slate-500">Attached files are only opened by our team after payment is confirmed.</p>
                  ) : null}
                </form>
              ) : (
                <div className="mt-6 space-y-4">
                  <div className={"rounded-2xl border p-5 " + (order.unlocked ? "border-emerald-200 bg-emerald-50" : "border-amber-200 bg-amber-50")}>
                    <p className="font-bold text-slate-900">{order.unlocked ? "✓ Payment confirmed. Thank you." : "Complete your payment"}</p>
                    {!order.unlocked ? (
                      <>
                        <p className="mt-1 text-sm text-slate-600">
                          Pay {money(order.amountCents, order.currency)} with M-Pesa. Reference <code className="font-semibold">{order.id.slice(0, 8)}</code>.
                        </p>
                        <div className="mt-3 flex gap-2">
                          <input value={payPhone} onChange={(e) => setPayPhone(e.target.value)} className={inp + " flex-1"} placeholder="07xx xxx xxx" />
                          <button type="button" disabled={busy} onClick={() => void payNow()} className="h-11 shrink-0 rounded-full bg-emerald-600 px-5 text-sm font-bold text-white disabled:opacity-60">
                            Pay now
                          </button>
                        </div>
                        <p className="mt-2 text-[11px] text-slate-500">This page updates by itself once your payment is confirmed.</p>
                      </>
                    ) : (
                      <p className="mt-2 text-sm text-slate-700">
                        {order.cvAttached
                          ? `Our editor has your CV and will send the finished work to ${email}.`
                          : `Your order is being prepared. We will send the finished work to ${email}.`}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {note ? <p className="mt-4 text-sm text-emerald-800">{note}</p> : null}
              {err ? <p className="mt-4 text-sm text-rose-700">{err}</p> : null}
            </div>
          </div>
        </aside>
      </div>
    </SiteFrame>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-slate-700">{label}</span>
      {children}
    </label>
  );
}
