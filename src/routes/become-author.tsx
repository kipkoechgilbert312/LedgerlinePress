import { pageHead } from "@/lib/news/seo-page";
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome } from "@/lib/news/home-function";
import { submitAuthorAppFn } from "@/lib/news/varient-parity";

export const Route = createFileRoute("/become-author")({
  head: ({ matches }) => pageHead("/become-author", "Become Author", "Apply to write for LedgerlinePress and share your reporting, guides and stories with readers.", matches),
  loader: async () => {
    const home = await getHome();
    return { chrome: home.chrome };
  },
  component: BecomeAuthorPage,
});

function BecomeAuthorPage() {
  const { chrome } = Route.useLoaderData();
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [samplesUrl, setSamplesUrl] = useState("");
  const [topics, setTopics] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    setErr("");
    try {
      const res = await submitAuthorAppFn({
        data: { displayName, bio, samplesUrl, topics },
      });
      if (res.ok) setMsg("Application submitted. We will review and email you.");
      else setErr(res.error || "Could not submit. Sign in first.");
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : "Failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-xl px-4 py-12">
        <h1 className="font-serif text-3xl font-semibold">Become an author</h1>
        <p className="mt-2 text-sm text-mute">
          Apply to write for {(chrome as { siteName?: string })?.siteName || "Ledgerline"}. Approved
          writers get a desk, earnings, and a public profile.
        </p>
        <p className="mt-3 rounded border border-line bg-card/60 p-3 text-sm text-mute">
          <strong className="text-ink">Verification is free.</strong> We review applications on quality
          and profile completeness. Optionally, after you apply, you may pay a{" "}
          <em>review prioritization</em> fee only to move your application earlier in the queue.
          Paying does <strong>not</strong> guarantee approval and is never required to publish.
          Standard free review remains available.{" "}
          <a className="text-claret underline" href="/how-it-works/author_verify">How verification works</a>.
        </p>
        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <label className="block text-sm">
            Display name
            <input
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="mt-1 w-full rounded border border-line bg-bg px-3 py-2"
            />
          </label>
          <label className="block text-sm">
            Bio / pitch
            <textarea
              required
              rows={5}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="mt-1 w-full rounded border border-line bg-bg px-3 py-2"
              placeholder="Tell us about your experience and the beats you cover…"
            />
          </label>
          <label className="block text-sm">
            Sample work URL
            <input
              value={samplesUrl}
              onChange={(e) => setSamplesUrl(e.target.value)}
              className="mt-1 w-full rounded border border-line bg-bg px-3 py-2"
              placeholder="https://"
            />
          </label>
          <label className="block text-sm">
            Topics
            <input
              value={topics}
              onChange={(e) => setTopics(e.target.value)}
              className="mt-1 w-full rounded border border-line bg-bg px-3 py-2"
              placeholder="Politics, business, culture…"
            />
          </label>
          {err ? <p className="text-sm text-red-600">{err}</p> : null}
          {msg ? <p className="text-sm text-green-700">{msg}</p> : null}
          <button
            type="submit"
            disabled={busy}
            className="rounded-lg bg-claret px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50"
          >
            {busy ? "Submitting…" : "Submit application"}
          </button>
        </form>
      </div>
</SiteFrame>
  );
}
