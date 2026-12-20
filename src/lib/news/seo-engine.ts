/**
 * Central SEO head builder. Public content routes use pageMeta() so titles,
 * descriptions, canonical URLs, social tags and structured data follow one
 * rule set. Pure and client-safe: no server imports.
 *
 * Rules enforced here:
 * - Descriptions are plain text, never raw markdown, and never a generic
 *   placeholder: callers must pass a page-specific description.
 * - Every indexable page gets an absolute canonical URL.
 * - Structured data is emitted only from real fields the caller supplies.
 */

export const DEFAULT_ORIGIN = "https://www.ledgerlinepress.com";

export function siteOrigin(): string {
  const env =
    typeof process !== "undefined" ? process.env.SITE_URL || process.env.BETTER_AUTH_URL || "" : "";
  return String(env || DEFAULT_ORIGIN).replace(/\/$/, "");
}

/** Plain text for meta tags: strips markdown symbols and URLs, collapses space, cuts at a word boundary. */
export function cleanText(value: unknown, max = 160): string {
  const t = String(value ?? "")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/[#*_`>[\]()!|~]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const at = cut.lastIndexOf(" ");
  return (at > max * 0.6 ? cut.slice(0, at) : cut).trim();
}

export type PageMetaInput = {
  title: string;
  description: string;
  /** Path only, for example "/services/cv-review". */
  path: string;
  image?: string;
  type?: "website" | "article" | "profile";
  noindex?: boolean;
  jsonLd?: Record<string, unknown>[];
  siteName?: string;
};

export function pageMeta(input: PageMetaInput) {
  const origin = siteOrigin();
  const path = input.path === "/" ? "/" : input.path.replace(/\/+$/, "");
  const url = `${origin}${path}`;
  const title = cleanText(input.title, 70) || (input.siteName || "LedgerlinePress");
  const description = cleanText(input.description, 160);
  const image = input.image && /^https:\/\//.test(input.image) ? input.image : "";
  const site = input.siteName || "LedgerlinePress";

  const meta: Record<string, string>[] = [
    { title },
    { name: "robots", content: input.noindex ? "noindex,follow" : "index,follow,max-image-preview:large" },
    { property: "og:type", content: input.type || "website" },
    { property: "og:title", content: title },
    { property: "og:url", content: url },
    { property: "og:site_name", content: site },
    { name: "twitter:card", content: image ? "summary_large_image" : "summary" },
    { name: "twitter:title", content: title },
  ];
  if (description) {
    meta.push({ name: "description", content: description });
    meta.push({ property: "og:description", content: description });
    meta.push({ name: "twitter:description", content: description });
  }
  if (image) {
    meta.push({ property: "og:image", content: image });
    meta.push({ name: "twitter:image", content: image });
  }

  const links = input.noindex ? [] : [{ rel: "canonical", href: url }];
  const scripts = (input.jsonLd || []).map((obj) => ({
    type: "application/ld+json",
    children: JSON.stringify({ "@context": "https://schema.org", ...obj }),
  }));
  return { meta, links, scripts };
}

/** Schema.org ProfilePage for a public person profile. Emits only when a name exists. */
export function profilePageSchema(input: { url: string; name: string; description?: string; image?: string }) {
  if (!input.name) return null;
  return {
    "@type": "ProfilePage",
    url: input.url,
    mainEntity: {
      "@type": "Person",
      name: input.name,
      url: input.url,
      ...(input.description ? { description: cleanText(input.description, 300) } : {}),
      ...(input.image && /^https:\/\//.test(input.image) ? { image: input.image } : {}),
    },
  };
}

/** Schema.org Service for a listed service. Provider name is required for the schema to be useful. */
export function serviceSchema(input: { url: string; name: string; description?: string; providerName?: string; image?: string }) {
  if (!input.name) return null;
  return {
    "@type": "Service",
    name: input.name,
    url: input.url,
    ...(input.description ? { description: cleanText(input.description, 300) } : {}),
    ...(input.providerName ? { provider: { "@type": "Organization", name: input.providerName } } : {}),
    ...(input.image && /^https:\/\//.test(input.image) ? { image: input.image } : {}),
  };
}

/** Schema.org Course. Requires a name and a provider. */
export function courseSchema(input: { url: string; name: string; description?: string; providerName?: string }) {
  if (!input.name || !input.providerName) return null;
  return {
    "@type": "Course",
    name: input.name,
    url: input.url,
    ...(input.description ? { description: cleanText(input.description, 300) } : {}),
    provider: { "@type": "Organization", name: input.providerName },
  };
}

/** Keep only the schema objects that were actually built (nulls are dropped). */
export function compactSchema(...items: (Record<string, unknown> | null | undefined)[]) {
  return items.filter((x): x is Record<string, unknown> => Boolean(x));
}
