import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { SiteLocationBlock } from "@/components/site-location-block";
import { areaClass, btnClass, Field, inputClass } from "@/components/ui";
import { getPage, messageFn, submitContactMessageFn, getSupportStatusFn } from "@/lib/news/api-functions";

export const Route = createFileRoute("/contact")({
  loader: () => getPage({ data: "contact" }),
  head: ({ loaderData }) => ({
    meta: [
      { title: "Contact · Ledgerline" },
      { name: "description", content: "Contact the Ledgerline desk." },
      {
        name: "description",
        content: loaderData
          ? `${loaderData.chrome.contactEmail}, ${loaderData.chrome.contactAddress}`
          : "Contact Ledgerline.",
      },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const data = Route.useLoaderData();
  const [support, setSupport] = useState<{ online: boolean; offlineMessage: string } | null>(null);
  useEffect(() => {
    void getSupportStatusFn().then(setSupport).catch(() => null);
  }, []);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [body, setBody] = useState("");
  const [trap, setTrap] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  if (!data) return <div className="p-8"><a href="/" className="text-claret">Home</a><p className="mt-4">Contact page temporarily unavailable.</p></div>;
  return (
    <SiteFrame chrome={data.chrome}>
      <div className="grid gap-10 lg:grid-cols-2">
        <SiteLocationBlock className="lg:col-span-2" />
        <div>
          <h1 className="font-serif text-5xl">Contact</h1>
          {support && !support.online ? (
            <p className="mt-3 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-950">
              {support.offlineMessage}
            </p>
          ) : null}
          <p className="story-body mt-4 whitespace-pre-wrap">{data.body}</p>
          <dl className="mt-6 space-y-3 text-sm">
            <div>
              <dt className="font-semibold">Email</dt>
              <dd>
                <a className="text-claret" href={`mailto:${data.chrome.contactEmail}`}>
                  {data.chrome.contactEmail}
                </a>
              </dd>
            </div>
            {data.chrome.contactPhone && (data.chrome as any).showContactPhone !== false ? (
              <div>
                <dt className="font-semibold">Phone</dt>
                <dd>
                  <a className="text-claret" href={`tel:${String(data.chrome.contactPhone).replace(/\s/g, "")}`}>
                    {data.chrome.contactPhone}
                  </a>
                </dd>
              </div>
            ) : null}
            <div>
              <dt className="font-semibold">Desk</dt>
              <dd>{data.chrome.contactAddress}</dd>
            </div>
          </dl>
        </div>
        <form
          className="space-y-4 border border-line bg-card p-5"
          onSubmit={(event) => {
            event.preventDefault();
            setError("");
            setNote("");
            void messageFn({ data: { name, email, body, trap } }).then((res) => {
              if (!res.ok) setError(res.error);
              else {
                setNote(res.message);
                setName("");
                setEmail("");
                setBody("");
              }
            });
          }}
        >
          <Field label="Name">
            <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} required />
          </Field>
          <Field label="Email">
            <input
              type="email"
              className={inputClass}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </Field>
          <Field label="Message">
            <textarea className={areaClass} value={body} onChange={(e) => setBody(e.target.value)} required />
          </Field>
          <input className="sr-only" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
          <button type="submit" className={btnClass}>
            Send to the desk
          </button>
          {error ? <p className="text-sm font-semibold text-claret">{error}</p> : null}
          {note ? <p className="text-sm font-semibold">{note}</p> : null}
        </form>
      </div>
    </SiteFrame>
  );
}
