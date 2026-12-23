import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { createHopeStoryFn } from "@/lib/news/api-functions";
import { SiteFrame } from "@/components/site-frame";

export const Route = createFileRoute("/hope/new")({
  component: NewHopeStory,
});

function NewHopeStory() {
  const nav = useNavigate();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState("assistance");
  const [locationName, setLocationName] = useState("");
  const [seekingHelp, setSeekingHelp] = useState(false);
  const [helpGoal, setHelpGoal] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("mpesa");
  const [paymentDetails, setPaymentDetails] = useState("");
  const [imageUrls, setImageUrls] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <SiteFrame>
    <main className="mx-auto max-w-xl px-4 py-8">
      <Link to="/hope" className="text-sm text-claret">
        ← Hope Stories
      </Link>
      <h1 className="mt-2 font-display text-2xl font-semibold">Share a hope story</h1>
      <p className="mt-1 text-sm text-mute">
        Post real photos and true accounts of assistance or survival. Scams will be banned.{" "}
        <Link to="/hope/terms" className="text-claret underline">
          Read terms
        </Link>
        .
      </p>

      <form
        className="mt-6 space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          const images = imageUrls
            .split(/\n|,/)
            .map((u) => u.trim())
            .filter(Boolean)
            .map((url) => ({ url }));
          void createHopeStoryFn({
            data: {
              title,
              body,
              category,
              locationName,
              seekingHelp,
              helpGoalCents: Math.round((Number(helpGoal) || 0) * 100),
              paymentMethod: seekingHelp ? paymentMethod : "",
              paymentDetails: seekingHelp ? paymentDetails : "",
              images,
            },
          })
            .then((r) => {
              if (r.status === "published") void nav({ to: "/hope/$id", params: { id: r.id } });
              else void nav({ to: "/hope/dashboard" });
            })
            .catch((err) => setError(err instanceof Error ? err.message : "Failed"))
            .finally(() => setBusy(false));
        }}
      >
        <input
          className="w-full rounded-lg border border-line px-3 py-2 text-sm"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <textarea
          className="w-full rounded-lg border border-line px-3 py-2 text-sm"
          rows={8}
          placeholder="Tell the real story — who was helped, what happened, how they are now…"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          required
        />
        <select
          className="w-full rounded-lg border border-line px-3 py-2 text-sm"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="assistance">Assistance given / received</option>
          <option value="survival">Survival / recovery</option>
          <option value="medical">Medical</option>
          <option value="education">Education</option>
          <option value="community">Community</option>
          <option value="other">Other</option>
        </select>
        <input
          className="w-full rounded-lg border border-line px-3 py-2 text-sm"
          placeholder="Location (optional)"
          value={locationName}
          onChange={(e) => setLocationName(e.target.value)}
        />
        <textarea
          className="w-full rounded-lg border border-line px-3 py-2 text-sm"
          rows={2}
          placeholder="Image URLs (one per line) — real photos only"
          value={imageUrls}
          onChange={(e) => setImageUrls(e.target.value)}
        />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={seekingHelp} onChange={(e) => setSeekingHelp(e.target.checked)} />
          I am seeking help from well-wishers
        </label>
        {seekingHelp ? (
          <div className="space-y-2 rounded-lg border border-amber-200 bg-amber-50 p-3">
            <input
              className="w-full rounded border border-line px-3 py-2 text-sm"
              placeholder="Help goal (e.g. 50000 for 50,000 KES)"
              value={helpGoal}
              onChange={(e) => setHelpGoal(e.target.value)}
            />
            <select
              className="w-full rounded border border-line px-3 py-2 text-sm"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              <option value="mpesa">M-Pesa</option>
              <option value="bank">Bank</option>
              <option value="paypal">PayPal</option>
              <option value="other">Other</option>
            </select>
            <input
              className="w-full rounded border border-line px-3 py-2 text-sm"
              placeholder="Payment details (phone, account…)"
              value={paymentDetails}
              onChange={(e) => setPaymentDetails(e.target.value)}
            />
          </div>
        ) : null}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-lg bg-claret py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          {busy ? "Submitting…" : "Submit story"}
        </button>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
      </form>
    </main>
    </SiteFrame>
  );
}
