/** SEO helpers for story pages */
export function buildStoryMeta(input: {
  title: string;
  dek: string;
  seoTitle?: string;
  seoDescription?: string;
  canonical: string;
  image?: string;
  siteName: string;
}) {
  const title = (input.seoTitle || input.title || "Story").slice(0, 70);
  const description = (input.seoDescription || input.dek || "").slice(0, 160);
  return {
    title: `${title} · ${input.siteName}`,
    description,
    canonical: input.canonical,
    openGraph: {
      title,
      description,
      url: input.canonical,
      type: "article",
      siteName: input.siteName,
      image: input.image || "",
    },
  };
}
