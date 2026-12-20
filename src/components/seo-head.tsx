import { useEffect, useState } from "react";
import { organizationJsonLd, publicSeoFn, type PublicSeo } from "@/lib/news/seo-public";
import { organizationSchema, websiteSchema } from "@/lib/news/seo-schema";

export function SeoHead() {
  const [seo, setSeo] = useState<PublicSeo | null>(null);

  useEffect(() => {
    void publicSeoFn().then(setSeo).catch(() => setSeo(null));
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const origin = window.location.origin;

    const ensureMeta = (attr: "name" | "property", key: string, content: string) => {
      if (!content) return;
      let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.content = content;
    };

    if (seo) {
      ensureMeta("name", "google-site-verification", seo.googleSiteVerification || "");
      ensureMeta("name", "msvalidate.01", seo.bingSiteVerification || "");
      ensureMeta("name", "yandex-verification", seo.yandexVerification || "");
      if (seo.seoKeywords) ensureMeta("name", "keywords", seo.seoKeywords);
    }
    ensureMeta("name", "robots", "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1");

    const org = organizationSchema(
      origin,
      {
        siteName: seo?.siteName || "LedgerlinePress",
        tagline: seo?.tagline || seo?.organizationDescription,
        logoUrl: seo?.logoUrl,
      },
      seo?.organizationSameAs || [],
    );
    const website = websiteSchema(origin, {
      siteName: seo?.siteName || "LedgerlinePress",
      tagline: seo?.tagline,
      logoUrl: seo?.logoUrl,
    });
    const orgPayload = seo ? organizationJsonLd(seo, origin) : org;

    const setLd = (id: string, data: unknown) => {
      let script = document.getElementById(id) as HTMLScriptElement | null;
      if (!script) {
        script = document.createElement("script");
        script.id = id;
        script.type = "application/ld+json";
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(data);
    };
    setLd("ll-org-jsonld", orgPayload);
    setLd("ll-website-jsonld", website);
  }, [seo]);

  return null;
}
