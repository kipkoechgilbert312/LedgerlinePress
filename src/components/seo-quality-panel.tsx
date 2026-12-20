import { clientSeoQualityGate } from "@/lib/news/seo-schema";

type Props = {
  title: string;
  summary: string;
  body: string;
  imageUrl?: string;
  noindex?: boolean;
  className?: string;
};

export function SeoQualityPanel({ title, summary, body, imageUrl, noindex, className }: Props) {
  const result = clientSeoQualityGate({ title, summary, body, imageUrl, noindex });
  const tone = result.passed ? "border-teal-200 bg-teal-50 text-teal-950" : "border-amber-200 bg-amber-50 text-amber-950";
  return (
    <div className={"rounded-xl border p-4 text-sm " + tone + (className ? " " + className : "")}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold">SEO quality gate</p>
        <p className="tabular-nums text-xs font-bold">
          Score {result.score}/100 · {result.passed ? "Ready to publish" : "Required — fix blockers before Publish"}
        </p>
      </div>
      {result.blockers.length ? (
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {result.blockers.map((b) => (
            <li key={b}><span className="font-medium">Blocker:</span> {b}</li>
          ))}
        </ul>
      ) : null}
      {result.warnings.length ? (
        <ul className="mt-2 list-disc space-y-1 pl-5 opacity-90">
          {result.warnings.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      ) : null}
      {result.passed && !result.warnings.length ? (
        <p className="mt-2 text-xs">Title, description, and body meet partner-friendly indexing rules. Publish is allowed.</p>
      ) : null}
    </div>
  );
}
