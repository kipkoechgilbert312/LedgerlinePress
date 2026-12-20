import { createServerFn } from "@tanstack/react-start";

/**
 * Counts one article share for a visitor (anonymous or signed in). One count per visitor,
 * per article, per channel, per day. The growth share log is written separately by its own function.
 */
export const recordArticleShareFn = createServerFn({ method: "POST" })
  .validator((d: any) => d || {})
  .handler(async ({ data }) => {
    const { recordShareEvent } = await import("./share-tracking.server");
    return recordShareEvent({
      slug: data?.slug ? String(data.slug) : undefined,
      articleId: data?.articleId ? String(data.articleId) : undefined,
      channel: data?.channel,
      visitorKey: data?.visitorKey,
    });
  });
