/** Structured data builders for LedgerlinePress (Schema.org JSON-LD). */
export type SiteChromeLite = {
  siteName?: string;
  tagline?: string;
  logoUrl?: string;
  contactEmail?: string;
  contactPhone?: string;
};

function abs(origin: string, u?: string | null) {
  if (!u) return "";
  if (u.startsWith("http://") || u.startsWith("https://")) return u;
  const o = (origin || "").replace(/\/$/, "");
  return o ? `${o}${u.startsWith("/") ? u : `/${u}`}` : u;
}

export function organizationSchema(origin: string, chrome: SiteChromeLite, sameAs: string[] = []) {
  const name = chrome.siteName || "LedgerlinePress";
  return {
    "@context": "https://schema.org",
    "@type": "NewsMediaOrganization",
    name,
    url: origin || undefined,
    logo: { "@type": "ImageObject", url: abs(origin, chrome.logoUrl || "/logo.svg") },
    description: chrome.tagline || "Press. Community. Progress.",
    email: chrome.contactEmail || undefined,
    telephone: chrome.contactPhone || undefined,
    sameAs: sameAs.length ? sameAs : undefined,
    publishingPrinciples: abs(origin, "/ethics"),
    diversityPolicy: abs(origin, "/ethics"),
    ethicsPolicy: abs(origin, "/ethics"),
    masthead: abs(origin, "/about"),
    correctionsPolicy: abs(origin, "/corrections"),
  };
}

export function websiteSchema(origin: string, chrome: SiteChromeLite) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: chrome.siteName || "LedgerlinePress",
    url: origin || undefined,
    description: chrome.tagline || "News and community reporting",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${(origin || "").replace(/\/$/, "")}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbSchema(origin: string, items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: abs(origin, it.path),
    })),
  };
}

export function newsArticleSchema(input: {
  origin: string;
  title: string;
  description: string;
  url: string;
  image?: string | string[];
  datePublished?: string;
  dateModified?: string;
  authorName?: string;
  authorUrl?: string;
  siteName?: string;
  logoUrl?: string;
  section?: string;
  keywords?: string;
  isSponsored?: boolean;
  wordCount?: number;
  inLanguage?: string;
}) {
  const images = Array.isArray(input.image)
    ? input.image.filter(Boolean).map((u) => abs(input.origin, u))
    : input.image
      ? [abs(input.origin, input.image)]
      : [];
  const schema: Record<string, any> = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: (input.title || "").slice(0, 110),
    description: (input.description || "").slice(0, 300),
    mainEntityOfPage: { "@type": "WebPage", "@id": input.url },
    url: input.url,
    datePublished: input.datePublished || undefined,
    dateModified: input.dateModified || input.datePublished || undefined,
    author: input.authorName
      ? { "@type": "Person", name: input.authorName, url: input.authorUrl || undefined }
      : { "@type": "Organization", name: input.siteName || "LedgerlinePress" },
    publisher: {
      "@type": "Organization",
      name: input.siteName || "LedgerlinePress",
      logo: {
        "@type": "ImageObject",
        url: abs(input.origin, input.logoUrl || "/logo.svg"),
      },
    },
    image: images.length ? images : undefined,
    articleSection: input.section || undefined,
    keywords: input.keywords || undefined,
    isAccessibleForFree: !input.isSponsored,
    inLanguage: input.inLanguage || "en-KE",
  };
  if (input.wordCount && input.wordCount > 0) {
    schema.wordCount = input.wordCount;
  }
  // Partner-safe disclosure for paid / branded content
  if (input.isSponsored) {
    schema.isAccessibleForFree = true; // still free to read; paid placement
    schema.about = "Sponsored content";
    schema.creativeWorkStatus = "Published";
    schema.funding = {
      "@type": "Grant",
      name: "Sponsored placement",
      funder: { "@type": "Organization", name: "Advertiser" },
    };
  }
  return schema;
}

export function faqSchema(pairs: { question: string; answer: string }[]) {
  if (!pairs.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: pairs.map((p) => ({
      "@type": "Question",
      name: p.question,
      acceptedAnswer: { "@type": "Answer", text: p.answer },
    })),
  };
}

export function clientSeoQualityGate(input: {
  title?: string;
  summary?: string;
  body?: string;
  imageUrl?: string;
  noindex?: boolean;
}) {
  const blockers: string[] = [];
  const warnings: string[] = [];
  let score = 100;
  const title = (input.title || "").trim();
  const summary = (input.summary || "").trim();
  const body = (input.body || "").trim();
  if (title.length < 12) { blockers.push("Title is too short (min ~12 characters)."); score -= 40; }
  else if (title.length > 70) { warnings.push("Title is long for Google SERP (ideal ≤ 70)."); score -= 5; }
  if (summary.length < 40) { blockers.push("Meta / dek description is thin (min ~40 characters)."); score -= 25; }
  else if (summary.length > 160) { warnings.push("Meta description is long (ideal ≤ 160)."); score -= 3; }
  if (body.length < 120) { blockers.push("Body is too thin for indexing."); score -= 30; }
  else if (body.length < 300) { warnings.push("Body is short — add context for readers and SEO."); score -= 10; }
  if (!input.imageUrl) { warnings.push("Add a hero image for social shares and News."); score -= 8; }
  if (input.noindex) { blockers.push("noindex is set — page will not rank."); score = 0; }
  score = Math.max(0, Math.min(100, score));
  return { score, passed: blockers.length === 0 && score >= 50, blockers, warnings };
}
