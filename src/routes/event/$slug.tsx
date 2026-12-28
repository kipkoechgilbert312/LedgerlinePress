import { usePageHref } from "@/lib/use-page-href";
/**
 * Public event detail + registration.
 */
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getPublicEventFn, registerForEventFn } from "@/lib/news/api-functions";
import { startPaidBookingFn } from "@/lib/news/eventshub-completion-function";
import { btnClass, inputClass } from "@/components/ui";

export const Route = createFileRoute("/event/$slug")({
  head: ({ params }) => ({
    meta: [
      { title: `Event · LedgerlinePress` },
      { name: "description", content: "Event details on LedgerlinePress Events." },
    ],
  }),
  component: EventDetailPage,
});

function EventDetailPage() {
  const shareUrl = encodeURIComponent(usePageHref(""));
  const { slug } = Route.useParams();
  const [event, setEvent] = useState<any>(null);
  const [err, setErr] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    void getPublicEventFn({ data: { slug } })
      .then((e) => {
        if (!e) setErr("Event not found or not published.");
        else setEvent(e);
      })
      .catch(() => setErr("Could not load event."));
  }, [slug]);

  if (err) {
    return (
      <SiteFrame>
        <div className="mx-auto max-w-lg px-4 py-16 text-center">
          <p className="text-red-700">{err}</p>
          <Link to="/events" className="mt-4 inline-block text-indigo-700 underline">
            Back to Events
          </Link>
        </div>
      </SiteFrame>
    );
  }
  if (!event) {
    return (
      <SiteFrame>
        <div className="mx-auto max-w-lg px-4 py-16 text-center text-mute">Loading…</div>
      </SiteFrame>
    );
  }

  const when = event.startsAt
    ? new Date(event.startsAt).toLocaleString(undefined, { dateStyle: "full", timeStyle: "short" })
    : "";
  const price =
    event.isFree || !event.priceCents
      ? "Free"
      : `${event.currency || "KES"} ${(event.priceCents / 100).toLocaleString()}`;
  const shareText = encodeURIComponent(`${event.title} — ${when}`);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    startDate: event.startsAt,
    endDate: event.endsAt || undefined,
    eventAttendanceMode: event.isOnline
      ? "https://schema.org/OnlineEventAttendanceMode"
      : "https://schema.org/OfflineEventAttendanceMode",
    location: event.isOnline
      ? { "@type": "VirtualLocation", url: event.onlineUrl || undefined }
      : {
          "@type": "Place",
          name: event.locationName,
          address: event.locationAddress || event.city,
        },
    image: event.coverImage || undefined,
    offers: {
      "@type": "Offer",
      price: event.isFree ? 0 : (event.priceCents || 0) / 100,
      priceCurrency: event.currency || "KES",
      availability: "https://schema.org/InStock",
    },
  };

  return (
    <SiteFrame>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <article className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <Link to="/events" className="text-sm font-semibold text-indigo-700 no-underline">
          ← Events
        </Link>
        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          {event.coverImage ? (
            <img src={event.coverImage} alt="" className="aspect-[16/9] w-full object-cover" />
          ) : (
            <div className="aspect-[16/9] bg-gradient-to-br from-indigo-500 to-violet-700" />
          )}
          <div className="space-y-3 p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-orange-600">
              {event.category}
              {event.isFeatured ? " · Featured" : ""}
              {event.isSponsored ? " · Sponsored" : ""}
            </p>
            <h1 className="font-serif text-3xl font-semibold text-slate-900">{event.title}</h1>
            <p className="text-sm text-slate-600">
              <strong>When:</strong> {when || "Date to be confirmed"}
            </p>
            <p className="text-sm text-slate-600">
              <strong>Where:</strong>{" "}
              {event.isOnline ? "Online" : [event.locationName, event.city, event.locationAddress].filter(Boolean).join(" · ")}
            </p>
            <p className="text-sm text-slate-600">
              <strong>Admission:</strong> {price}
            </p>
            {event.organizerName ? (
              <p className="text-sm text-slate-600">
                <strong>Organizer:</strong> {event.organizerName}
              </p>
            ) : null}
            {event.description ? <p className="text-sm leading-relaxed text-slate-700">{event.description}</p> : null}
            {Array.isArray(event.chiefGuests) && event.chiefGuests.length ? (
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
                  Chief guest{event.chiefGuests.length > 1 ? "s" : ""} · portraits
                </p>
                <div className="mt-3 flex flex-wrap gap-4">
                  {event.chiefGuests.map((g: any, i: number) => (
                    <div key={i} className="flex max-w-[10rem] flex-col items-center text-center">
                      <div className="h-20 w-20 overflow-hidden rounded-full bg-slate-200 ring-2 ring-white shadow">
                        {g.photoUrl ? (
                          <img src={g.photoUrl} alt={g.name} className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full items-center justify-center text-lg font-bold text-slate-500">
                            {(g.name || "?").slice(0, 1)}
                          </div>
                        )}
                      </div>
                      <p className="mt-2 text-sm font-semibold text-slate-900">{g.name}</p>
                      {g.title ? <p className="text-[11px] text-slate-500">{g.title}</p> : null}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
            {Array.isArray(event.gallery) && event.gallery.length ? (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Event photos</p>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {event.gallery.map((u: string, i: number) => (
                    <img key={i} src={u} alt={`Event photo ${i + 1}`} className="aspect-[4/3] w-full rounded-xl object-cover" loading="lazy" />
                  ))}
                </div>
              </div>
            ) : null}
            {event.body ? (
              <div className="prose prose-sm max-w-none whitespace-pre-wrap text-slate-700">{event.body}</div>
            ) : null}

            <div className="flex flex-wrap gap-2 pt-2">
              <p className="w-full text-xs font-semibold uppercase tracking-wide text-slate-500">Share this event</p>
              <a
                className="rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white no-underline"
                href={`https://wa.me/?text=${shareText}%20${shareUrl}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp
              </a>
              <a
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 no-underline"
                href={`https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                X / Twitter
              </a>
              <a
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 no-underline"
                href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Facebook
              </a>
              <button
                type="button"
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
                onClick={() => {
                  const url = typeof window !== "undefined" ? window.location.href : "";
                  void navigator.clipboard?.writeText(url).then(() => setMsg("Link copied."));
                }}
              >
                Copy link
              </button>
            </div>
          </div>
        </div>

        <section className="mt-8 rounded-2xl border border-indigo-100 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-slate-900">Register</h2>
          <p className="mt-1 text-sm text-mute">Reserve your place. Paid checkout follows desk payment settings when required.</p>
          {msg ? <p className="mt-2 text-sm text-green-800">{msg}</p> : null}
          <form
            className="mt-4 space-y-2"
            onSubmit={(e) => {
              e.preventDefault();
              const paid = event.isFree === false && Number(event.priceCents) > 0;
              if (paid) {
                // Paid events start an M-Pesa payment. The ticket is issued only after the payment is confirmed.
                void startPaidBookingFn({ data: { eventId: event.id, name, email, phone } })
                  .then((r: any) => setMsg(r?.message || "Check your phone to confirm the payment."))
                  .catch((ex: any) => setMsg(ex?.message || "Booking failed"));
                return;
              }
              void registerForEventFn({
                data: { eventId: event.id, name, email, phone },
              })
                .then((r: any) => setMsg(r?.message || "Registration received."))
                .catch((ex: any) => setMsg(ex?.message || "Registration failed"));
            }}
          >
            <input className={inputClass + " w-full"} required placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} />
            <input className={inputClass + " w-full"} required type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input className={inputClass + " w-full"} placeholder={event.isFree === false && Number(event.priceCents) > 0 ? "M-Pesa number, for example 0712 345 678" : "Phone (optional)"} required={event.isFree === false && Number(event.priceCents) > 0} value={phone} onChange={(e) => setPhone(e.target.value)} />
            <button type="submit" className={btnClass + " bg-indigo-700 text-white"}>
              {event.registrationLabel || "Register"}
            </button>
          </form>
          {event.registrationUrl ? (
            <a href={event.registrationUrl} className="mt-3 inline-block text-sm text-indigo-700 underline" target="_blank" rel="noreferrer">
              External registration link
            </a>
          ) : null}
        </section>
      </article>
    </SiteFrame>
  );
}
