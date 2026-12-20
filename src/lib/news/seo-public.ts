/**
 * Public SEO helpers for Google discovery (verification, Organization JSON-LD).
 */
import { getSql } from "@/lib/db";
import { createServerFn } from "@tanstack/react-start";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function flag(v: unknown) {
  return v === true || v === "t" || v === "true" || v === 1;
}

export type PublicSeo = {
  siteName: string;
  tagline: string;
  logoUrl: string;
  googleSiteVerification: string;
  bingSiteVerification: string;
  yandexVerification: string;
  seoTitleSuffix: string;
  organizationDescription: string;
  organizationSameAs: string[];
  defaultOgImage: string;
  seoKeywords: string;
  recipesEnabled: boolean;
  articleFormatEnabled: boolean;
  enabledEditors: string[];
  defaultEditor: string;
};

export async function getPublicSeo(): Promise<PublicSeo> {
  try {
    const sql = await getSql();
    const rows = await sql`select * from site_settings where id = 1`;
    const r = (rows[0] || {}) as Record<string, any>;
    let sameAs: string[] = [];
    try {
      const parsed = JSON.parse(String(r.organization_same_as || "[]"));
      if (Array.isArray(parsed)) sameAs = parsed.map(String).filter(Boolean).slice(0, 20);
    } catch {
      sameAs = [];
    }
    let editors: string[] = ["markdown", "richtext", "block"];
    try {
      const e = JSON.parse(String(r.enabled_editors || "[]"));
      if (Array.isArray(e) && e.length) editors = e.map(String);
    } catch {
      /* keep default */
    }
    return {
      siteName: text(r.site_name) || "Ledgerline",
      tagline: text(r.tagline),
      logoUrl: text(r.logo_url) || "/logo.svg",
      googleSiteVerification: text(r.google_site_verification),
      bingSiteVerification: text(r.bing_site_verification),
      yandexVerification: text(r.yandex_verification),
      seoTitleSuffix: text(r.seo_title_suffix),
      organizationDescription: text(r.organization_description) || text(r.tagline),
      organizationSameAs: sameAs,
      defaultOgImage: text(r.default_og_image) || "/og.jpg",
      seoKeywords: text(r.seo_keywords),
      recipesEnabled: r.recipes_enabled === undefined || r.recipes_enabled === null ? true : flag(r.recipes_enabled),
      articleFormatEnabled:
        r.article_format_enabled === undefined || r.article_format_enabled === null
          ? true
          : flag(r.article_format_enabled),
      enabledEditors: editors,
      defaultEditor: text(r.default_editor) || "markdown",
    };
  } catch {
    return {
      siteName: "Ledgerline",
      tagline: "",
      logoUrl: "/logo.svg",
      googleSiteVerification: "",
      bingSiteVerification: "",
      yandexVerification: "",
      seoTitleSuffix: "",
      organizationDescription: "",
      organizationSameAs: [],
      defaultOgImage: "/og.jpg",
      seoKeywords: "",
      recipesEnabled: true,
      articleFormatEnabled: true,
      enabledEditors: ["markdown", "richtext", "block"],
      defaultEditor: "markdown",
    };
  }
}

export function organizationJsonLd(seo: PublicSeo, origin: string) {
  const logo = seo.logoUrl.startsWith("http") ? seo.logoUrl : `${origin}${seo.logoUrl.startsWith("/") ? "" : "/"}${seo.logoUrl}`;
  const o = origin.replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "NewsMediaOrganization",
    name: seo.siteName,
    url: o,
    logo: { "@type": "ImageObject", url: logo },
    description: seo.organizationDescription || seo.tagline,
    sameAs: seo.organizationSameAs?.length ? seo.organizationSameAs : undefined,
    publishingPrinciples: `${o}/ethics`,
    ethicsPolicy: `${o}/ethics`,
    masthead: `${o}/about`,
    correctionsPolicy: `${o}/corrections`,
    diversityPolicy: `${o}/ethics`,
  };
}

export const publicSeoFn = createServerFn({ method: "GET" }).handler(async () => getPublicSeo());
