/**
 * Site-wide SEO bootstrap — JSON-LD + document meta hints for every public route.
 * Improves Google discovery of news, jobs, entertainment, services and ads inventory.
 */
import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";

const SITE =
  (typeof process !== "undefined" && (process.env.BETTER_AUTH_URL || process.env.SITE_URL)) ||
  "https://www.ledgerlinepress.com";

function origin() {
  try {
    if (typeof window !== "undefined" && window.location?.origin) return window.location.origin;
  } catch {
    /* */
  }
  return String(SITE).replace(/\/$/, "");
}

function pathSchemas(pathname: string, base: string) {
  const p = pathname.replace(/\/+$/, "") || "/";
  const schemas: Record<string, unknown>[] = [];

  schemas.push({
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "LedgerlinePress",
    url: base,
    logo: `${base}/logo.svg`,
    sameAs: [],
  });

  schemas.push({
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "LedgerlinePress",
    url: base,
    potentialAction: {
      "@type": "SearchAction",
      target: `${base}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  });

  // Breadcrumbs for every path segment
  const parts = p.split("/").filter(Boolean);
  if (parts.length) {
    const items = [
      { "@type": "ListItem", position: 1, name: "Home", item: base },
      ...parts.map((seg, i) => ({
        "@type": "ListItem",
        position: i + 2,
        name: seg.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
        item: `${base}/${parts.slice(0, i + 1).join("/")}`,
      })),
    ];
    schemas.push({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: items,
    });
  }

  if (p.startsWith("/jobs") || p.startsWith("/careers") || p.startsWith("/companies")) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "CareerBridge Jobs",
      url: `${base}${p}`,
      about: "Job listings and career resources",
    });
  }
  if (p.startsWith("/entertainment")) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Ledgerline Entertainment",
      url: `${base}${p}`,
      about: "Memes, comedy and viral entertainment",
    });
  }
  if (p.startsWith("/heartbridge")) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "HeartBridge",
      url: `${base}${p}`,
    });
  }
  if (p.startsWith("/savings") || p.startsWith("/wealth")) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Wealth Builder",
      url: `${base}${p}`,
    });
  }
  if (p.startsWith("/classifieds")) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "SokoHub Marketplace",
      url: `${base}${p}`,
    });
  }
  if (p.startsWith("/hope")) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Hope Stories",
      url: `${base}${p}`,
    });
  }
  if (p === "/advertise" || p.startsWith("/advertise")) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "Advertise on LedgerlinePress",
      url: `${base}/advertise`,
      description: "Reach Kenyan and African audiences with sponsored placements and campaigns.",
    });
  }

  return schemas;
}

function injectScripts(schemas: Record<string, unknown>[]) {
  const existing = document.querySelectorAll("script[data-ll-seo]");
  existing.forEach((n) => n.remove());
  for (const s of schemas) {
    const el = document.createElement("script");
    el.type = "application/ld+json";
    el.setAttribute("data-ll-seo", "1");
    el.textContent = JSON.stringify(s);
    document.head.appendChild(el);
  }
}

/** Mount once under root — updates on every navigation. */
export function GlobalSeoBootstrap() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    // Skip private/work areas for index signals
    if (
      pathname.startsWith("/desk") ||
      pathname.startsWith("/login") ||
      pathname.startsWith("/register") ||
      pathname.startsWith("/api") ||
      pathname.includes("dashboard")
    ) {
      document.querySelectorAll("script[data-ll-seo]").forEach((n) => n.remove());
      return;
    }
    injectScripts(pathSchemas(pathname, origin()));
  }, [pathname]);

  return null;
}
