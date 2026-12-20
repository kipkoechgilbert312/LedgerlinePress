import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { listPressPackagesFn, submitPressReleaseFn } from "@/lib/news/api-functions";

export const Route = createFileRoute("/press/submit")({
  component: SubmitPress,
});

function SubmitPress() {
  const nav = useNavigate();
  const [packages, setPackages] = useState<any[]>([]);
  const [packageId, setPackageId] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [body, setBody] = useState("");
  const [payMethod, setPayMethod] = useState<"mpesa" | "wallet" | "pending">("mpesa");
  const [phone, setPhone] = useState("");
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void listPressPackagesFn().then((r) => {
      setPackages(r.packages || []);
      if (r.packages?.[0]) setPackageId(r.packages[0].id);
    });
  }, []);

  return (
    <main className="mx-auto max-w-xl px-4 py-8">
      <Link to="/press" className="text-sm text-claret">
        ← Press wire
      </Link>
      <h1 className="mt-2 font-display text-2xl font-semibold">Submit press release</h1>
      <p className="mt-1 text-sm text-mute">
        Choose a package and pay with M-Pesa or wallet. Releases may be reviewed before publishing.
      </p>

      <form
        className="mt-6 space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          setBusy(true);
          setErr("");
          void submitPressReleaseFn({
            data: {
              packageId,
              companyName,
              contactEmail,
              title,
              summary,
              body,
              payMethod,
              phone,
            },
          })
            .then((r) => {
              setMsg(r.message);
              if (r.status === "published") {
                void nav({ to: "/press/$slug", params: { slug: r.slug } });
              }
            })
            .catch((ex) => setErr(ex instanceof Error ? ex.message : "Failed"))
            .finally(() => setBusy(false));
        }}
      >
        <select
          className="w-full rounded border border-line px-3 py-2 text-sm"
          value={packageId}
          onChange={(e) => setPackageId(e.target.value)}
          required
        >
          {packages.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} — {(p.priceCents / 100).toLocaleString()} {p.currency}
            </option>
          ))}
        </select>
        <input
          className="w-full rounded border border-line px-3 py-2 text-sm"
          placeholder="Company name"
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          required
        />
        <input
          className="w-full rounded border border-line px-3 py-2 text-sm"
          placeholder="Contact email"
          type="email"
          value={contactEmail}
          onChange={(e) => setContactEmail(e.target.value)}
        />
        <input
          className="w-full rounded border border-line px-3 py-2 text-sm"
          placeholder="Headline"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <textarea
          className="w-full rounded border border-line px-3 py-2 text-sm"
          rows={2}
          placeholder="Summary"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
        />
        <textarea
          className="w-full rounded border border-line px-3 py-2 text-sm"
          rows={10}
          placeholder="Full release body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          required
        />
        <div className="flex flex-wrap gap-2 text-sm">
          <select
            className="rounded border border-line px-2 py-1.5"
            value={payMethod}
            onChange={(e) => setPayMethod(e.target.value as typeof payMethod)}
          >
            <option value="mpesa">M-Pesa</option>
            <option value="wallet">Wallet</option>
            <option value="pending">Other / invoice</option>
          </select>
          {payMethod === "mpesa" ? (
            <input
              className="rounded border border-line px-2 py-1.5"
              placeholder="2547…"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          ) : null}
        </div>
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-lg bg-claret py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          {busy ? "Processing…" : "Pay & submit"}
        </button>
      </form>
      {msg ? <p className="mt-4 text-sm text-emerald-800">{msg}</p> : null}
      {err ? <p className="mt-2 text-sm text-red-700">{err}</p> : null}
    </main>
  );
}
