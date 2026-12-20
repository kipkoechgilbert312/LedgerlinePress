import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { createTenderFn } from "@/lib/news/api-functions";

export const Route = createFileRoute("/tenders/new")({
  component: NewTender,
});

function NewTender() {
  const nav = useNavigate();
  const [title, setTitle] = useState("");
  const [organization, setOrganization] = useState("");
  const [organizationType, setOrganizationType] = useState("government");
  const [summary, setSummary] = useState("");
  const [body, setBody] = useState("");
  const [referenceCode, setReferenceCode] = useState("");
  const [locationName, setLocationName] = useState("");
  const [budgetText, setBudgetText] = useState("");
  const [closingAt, setClosingAt] = useState("");
  const [docs, setDocs] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <main className="mx-auto max-w-xl px-4 py-8">
      <Link to="/tenders" className="text-sm text-claret">
        ← Tenders
      </Link>
      <h1 className="mt-2 font-display text-2xl font-semibold">Post a tender / RFP</h1>
      <form
        className="mt-6 space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          setBusy(true);
          const documentUrls = docs
            .split("\n")
            .map((l) => l.trim())
            .filter(Boolean)
            .map((url) => ({ url }));
          void createTenderFn({
            data: {
              title,
              organization,
              organizationType,
              summary,
              body,
              referenceCode,
              locationName,
              budgetText,
              closingAt: closingAt || undefined,
              documentUrls,
              publish: true,
            },
          })
            .then((r) => nav({ to: "/tenders/$slug", params: { slug: r.slug } }))
            .catch((err) => setError(err instanceof Error ? err.message : "Failed"))
            .finally(() => setBusy(false));
        }}
      >
        <input
          className="w-full rounded border border-line px-3 py-2 text-sm"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <input
          className="w-full rounded border border-line px-3 py-2 text-sm"
          placeholder="Issuing organization"
          value={organization}
          onChange={(e) => setOrganization(e.target.value)}
          required
        />
        <select
          className="w-full rounded border border-line px-3 py-2 text-sm"
          value={organizationType}
          onChange={(e) => setOrganizationType(e.target.value)}
        >
          <option value="government">Government</option>
          <option value="corporate">Corporate</option>
          <option value="ngo">NGO</option>
          <option value="other">Other</option>
        </select>
        <input
          className="w-full rounded border border-line px-3 py-2 text-sm"
          placeholder="Reference code"
          value={referenceCode}
          onChange={(e) => setReferenceCode(e.target.value)}
        />
        <textarea
          className="w-full rounded border border-line px-3 py-2 text-sm"
          rows={2}
          placeholder="Short summary"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
        />
        <textarea
          className="w-full rounded border border-line px-3 py-2 text-sm"
          rows={6}
          placeholder="Full description / scope"
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
        <input
          className="w-full rounded border border-line px-3 py-2 text-sm"
          placeholder="Location"
          value={locationName}
          onChange={(e) => setLocationName(e.target.value)}
        />
        <input
          className="w-full rounded border border-line px-3 py-2 text-sm"
          placeholder="Budget (text)"
          value={budgetText}
          onChange={(e) => setBudgetText(e.target.value)}
        />
        <input
          type="datetime-local"
          className="w-full rounded border border-line px-3 py-2 text-sm"
          value={closingAt}
          onChange={(e) => setClosingAt(e.target.value)}
        />
        <textarea
          className="w-full rounded border border-line px-3 py-2 text-sm"
          rows={2}
          placeholder="Document URLs (one per line)"
          value={docs}
          onChange={(e) => setDocs(e.target.value)}
        />
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-lg bg-claret py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          {busy ? "Publishing…" : "Publish tender"}
        </button>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
      </form>
    </main>
  );
}
