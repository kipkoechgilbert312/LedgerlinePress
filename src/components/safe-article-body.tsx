import { bodyToSafeHtml, safePlainText } from "@/components/markdown-safe";

/** Renders article body without leaking ##, **, or raw HTML tags as text */
export function SafeArticleBody({ htmlOrMd, className = "story-body" }: { htmlOrMd: string; className?: string }) {
  const safe = bodyToSafeHtml(htmlOrMd);
  return <div className={className} dangerouslySetInnerHTML={{ __html: safe }} />;
}

export function SafeHeadline({ text, className }: { text: string; className?: string }) {
  return <span className={className}>{safePlainText(text, 200)}</span>;
}
