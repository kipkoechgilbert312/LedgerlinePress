import { useEffect, useState } from "react";
import { getSiteLocationFn } from "@/lib/news/api-functions";

/** Map + address + contact when admin has configured them */
export function SiteLocationBlock({ className = "" }: { className?: string }) {
  const [loc, setLoc] = useState<any>(null);
  useEffect(() => {
    void getSiteLocationFn().then(setLoc).catch(() => null);
  }, []);
  if (!loc) return null;
  const hasMap = loc.mapEmbedUrl || (loc.lat && loc.lng);
  if (!loc.address && !loc.email && !loc.phone && !hasMap) return null;

  const mapsSrc =
    loc.mapEmbedUrl ||
    (loc.lat && loc.lng
      ? `https://maps.google.com/maps?q=${encodeURIComponent(loc.lat + "," + loc.lng)}&z=15&output=embed`
      : loc.address
        ? `https://maps.google.com/maps?q=${encodeURIComponent(loc.address)}&z=15&output=embed`
        : "");

  return (
    <section className={`rounded-xl border border-line bg-card p-4 ${className}`}>
      <h2 className="font-serif text-lg text-claret">Find us</h2>
      {loc.address ? <p className="mt-2 text-sm whitespace-pre-wrap">{loc.address}</p> : null}
      {loc.hours ? <p className="mt-1 text-xs text-mute">{loc.hours}</p> : null}
      <dl className="mt-2 space-y-1 text-sm">
        {loc.email ? (
          <div>
            <span className="text-mute">Email: </span>
            <a className="text-claret" href={`mailto:${loc.email}`}>
              {loc.email}
            </a>
          </div>
        ) : null}
        {loc.phone ? (
          <div>
            <span className="text-mute">Phone: </span>
            <a className="text-claret" href={`tel:${loc.phone}`}>
              {loc.phone}
            </a>
          </div>
        ) : null}
      </dl>
      {mapsSrc ? (
        <div className="mt-3 overflow-hidden rounded-lg border border-line aspect-video">
          <iframe
            title="Map"
            src={mapsSrc}
            className="h-full w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      ) : null}
    </section>
  );
}
