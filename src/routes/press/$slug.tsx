import { pageHead } from "@/lib/news/seo-page";
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { getPressReleaseFn } from "@/lib/news/api-functions";

export const Route = createFileRoute("/press/$slug")({
  head: ({ params, matches }) => {
    const name = params.slug.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());
    return pageHead(`/press/${params.slug}`, name, `${name}: details on LedgerlinePress.`, matches);
  },
  component: PressDetail,
});

function PressDetail() {
  const { slug } = Route.useParams();
  const [release, setRelease] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    void getPressReleaseFn({ data: { slug } })
      .then((r) => setRelease(r.release))
      .catch((e) => setError(e instanceof Error ? e.message : "Not found"));
  }, [slug]);

  if (error && !release) {
    return (
      <main className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-red-700">{error}</p>
        <Link to="/press" className="mt-4 inline-block text-claret underline">
          Back to wire
        </Link>
      </main>
    );
  }
  if (!release) return <main className="p-8 text-center text-mute">Loading…</main>;

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <Link to="/press" className="text-sm text-claret">
        ← Press wire
      </Link>
      <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-mute">Press release</p>
      <h1 className="mt-1 font-display text-3xl font-semibold">{release.title}</h1>
      <p className="mt-2 text-sm text-mute">
        {release.companyName}
        {release.publishedAt ? ` · ${String(release.publishedAt).slice(0, 10)}` : ""}
      </p>
      {release.summary ? <p className="mt-4 text-sm font-medium leading-relaxed">{release.summary}</p> : null}
      <div className="prose mt-6 max-w-none whitespace-pre-wrap text-sm leading-relaxed">
        {release.body}
      </div>
      {release.media?.length ? (
        <div className="mt-6 grid gap-2">
          {release.media.map((url: string, i: number) => (
            <img loading="lazy" decoding="async" key={i} src={url} alt="" className="rounded-lg" />
          ))}
        </div>
      ) : null}
    </main>
  );
}
