import { pageHead } from "@/lib/news/seo-page";
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { getTenderFn, submitTenderBidFn, myTenderAccountFn } from "@/lib/news/api-functions";

export const Route = createFileRoute("/tenders/$slug")({
  head: ({ params, matches }) => {
    const name = params.slug.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());
    return pageHead(`/tenders/${params.slug}`, name, `${name}: details on LedgerlinePress.`, matches);
  },
  component: TenderDetail,
});

function TenderDetail() {
  const { slug } = Route.useParams();
  const [tender, setTender] = useState<any>(null);
  const [settings, setSettings] = useState<any>(null);
  const [sub, setSub] = useState<any>(null);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [proposal, setProposal] = useState("");
  const [docUrl, setDocUrl] = useState("");
  const [amount, setAmount] = useState("");

  useEffect(() => {
    void getTenderFn({ data: { idOrSlug: slug } })
      .then((r) => {
        setTender(r.tender);
        setSettings(r.settings);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Not found"));
    void myTenderAccountFn()
      .then((a) => setSub(a.subscription))
      .catch(() => null);
  }, [slug]);

  if (error && !tender) {
    return (
      <main className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-red-700">{error}</p>
        <Link to="/tenders" className="mt-4 inline-block text-claret underline">
          Back to tenders
        </Link>
      </main>
    );
  }
  if (!tender) return <main className="p-8 text-center text-mute">Loading…</main>;

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Link to="/tenders" className="text-sm text-claret">
        ← Tenders
      </Link>
      <h1 className="mt-2 font-display text-2xl font-semibold md:text-3xl">{tender.title}</h1>
      <p className="mt-1 text-sm text-mute">
        {tender.organization} · {tender.organizationType}
        {tender.referenceCode ? ` · Ref ${tender.referenceCode}` : ""}
      </p>
      <div className="mt-4 flex flex-wrap gap-3 text-sm">
        {tender.closingAt ? (
          <span className="rounded-full border border-line px-3 py-1">
            Closes {String(tender.closingAt).slice(0, 16)}
          </span>
        ) : null}
        {tender.locationName ? (
          <span className="rounded-full border border-line px-3 py-1">{tender.locationName}</span>
        ) : null}
        {tender.budgetText ? (
          <span className="rounded-full border border-line px-3 py-1">Budget {tender.budgetText}</span>
        ) : null}
      </div>
      {tender.summary ? <p className="mt-6 text-sm leading-relaxed">{tender.summary}</p> : null}
      <div className="prose mt-4 max-w-none whitespace-pre-wrap text-sm">{tender.body}</div>

      {tender.documents?.length ? (
        <section className="mt-8">
          <h2 className="font-semibold">Documents</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {tender.documents.map((d: any, i: number) => (
              <li key={i}>
                <a href={d.url} className="text-claret underline" target="_blank" rel="noreferrer">
                  {d.label || "Document"}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mt-10 rounded-xl border border-line bg-card p-4">
        <h2 className="font-semibold">Submit a bid</h2>
        {settings?.requireSubToBid && !sub?.active ? (
          <p className="mt-2 text-sm text-amber-900">
            A bidder subscription is required.{" "}
            <Link to="/tenders/subscribe" className="font-semibold text-claret underline">
              Subscribe
            </Link>
          </p>
        ) : (
          <form
            className="mt-3 space-y-2"
            onSubmit={(e) => {
              e.preventDefault();
              void submitTenderBidFn({
                data: {
                  tenderId: tender.id,
                  companyName,
                  proposalSummary: proposal,
                  documentUrl: docUrl,
                  amountCents: Math.round((Number(amount) || 0) * 100),
                },
              })
                .then((r) => setMsg(r.message))
                .catch((err) => setError(err instanceof Error ? err.message : "Bid failed"));
            }}
          >
            <input
              className="w-full rounded border border-line px-3 py-2 text-sm"
              placeholder="Company / bidder name"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
            />
            <textarea
              className="w-full rounded border border-line px-3 py-2 text-sm"
              rows={4}
              placeholder="Proposal summary"
              value={proposal}
              onChange={(e) => setProposal(e.target.value)}
              required
            />
            <input
              className="w-full rounded border border-line px-3 py-2 text-sm"
              placeholder="Proposal document URL (optional)"
              value={docUrl}
              onChange={(e) => setDocUrl(e.target.value)}
            />
            <input
              className="w-full rounded border border-line px-3 py-2 text-sm"
              placeholder="Bid amount (e.g. 1500000)"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            <button type="submit" className="rounded bg-claret px-4 py-2 text-sm font-semibold text-white">
              Submit bid
            </button>
          </form>
        )}
        {msg ? <p className="mt-2 text-sm text-emerald-800">{msg}</p> : null}
        {error ? <p className="mt-2 text-sm text-red-700">{error}</p> : null}
      </section>
    </main>
  );
}
