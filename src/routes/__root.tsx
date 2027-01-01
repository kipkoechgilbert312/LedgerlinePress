import { RefreshRoot } from "@/components/feed-refresh";
import { seoRulesFn } from "@/lib/news/seo-manager";
import { siteBrandingFn } from "@/lib/news/site-branding-function";
import { useEffect } from "react";
import { createRootRoute, HeadContent, Outlet, Scripts, useRouterState } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { AuthModalProvider } from "@/components/auth-modal";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { MaintenanceGate } from "@/components/maintenance-gate";
import { GlobalSiteAds } from "@/components/global-site-ads";
import { GlobalSeoBootstrap } from "@/components/global-seo";
import { SitewidePollCelebration } from "@/components/sitewide-poll-celebration";
import { SystemErrorCapture } from "@/components/system-error-capture";
import { TypographyProvider } from "@/components/typography-provider";
import { ShareReferralTracker } from "@/components/share-referral";
import appCss from "../styles.css?url";

const FONTS =
  "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,650&family=Source+Sans+3:wght@400;600;700&family=Roboto:wght@400;600;700&family=Open+Sans:wght@400;600;700&family=Lato:wght@400;700&family=Merriweather:wght@400;700&family=Playfair+Display:wght@500;700&family=Inter:wght@400;600;700&display=swap";

function RootError({ error }: { error: Error }) {
  return (
    <main className="mx-auto max-w-lg px-4 py-16 text-center">
      <h1 className="font-serif text-2xl text-claret">Something went wrong</h1>
      <p className="mt-3 text-sm text-mute">{error?.message || "Unexpected error"}</p>
      <p className="mt-6 flex flex-wrap justify-center gap-3 text-sm">
        <a href="/" className="text-claret underline">Home</a>
        <a href="/login" className="text-claret underline">Sign in</a>
        <a href="/desk" className="text-claret underline">Desk</a>
        <button type="button" className="text-claret underline" onClick={() => window.location.reload()}>
          Reload
        </button>
      </p>
    </main>
  );
}

/** Favicon from admin settings; the built-in SVG is the fallback. The type follows the file extension. */
function faviconLink(favicon: string) {
  const href = favicon || "/favicon.svg";
  const type = /\.svg(\?|$)/i.test(href) ? "image/svg+xml"
    : /\.png(\?|$)/i.test(href) ? "image/png"
    : /\.(ico)(\?|$)/i.test(href) ? "image/x-icon"
    : /\.(jpe?g)(\?|$)/i.test(href) ? "image/jpeg"
    : /\.webp(\?|$)/i.test(href) ? "image/webp"
    : undefined;
  return { rel: "icon", type, href };
}

export const Route = createRootRoute({
  errorComponent: ({ error }) => <RootError error={error as Error} />,
  loader: async () => ({
    seoRules: await seoRulesFn().catch(() => []),
    branding: await siteBrandingFn().catch(() => null),
  }),
  staleTime: 60_000,
  head: ({ loaderData }) => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "LedgerlinePress — News, Jobs, Entertainment & Opportunity" },
      { name: "description", content: "Kenya and Africa news, CareerBridge jobs, Ledgerline Entertainment, HeartBridge, Wealth Builder and community services — trusted journalism and opportunity." },
      { name: "theme-color", content: "#171410" },
      { name: "robots", content: "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1" },
      { name: "googlebot", content: "index,follow,max-image-preview:large" },
      { property: "og:site_name", content: "LedgerlinePress" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "format-detection", content: "telephone=no" },
      { name: "referrer", content: "strict-origin-when-cross-origin" },
      { httpEquiv: "X-Content-Type-Options", content: "nosniff" },
      { httpEquiv: "X-Frame-Options", content: "SAMEORIGIN" },
      {
        httpEquiv: "Content-Security-Policy",
        content:
          "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'self'; form-action 'self'; img-src 'self' data: blob: https:; media-src 'self' blob: https:; font-src 'self' data: https:; style-src 'self' 'unsafe-inline' https:; script-src 'self' 'unsafe-inline' 'unsafe-eval' https:; connect-src 'self' https: wss:;",
      },
    ],
    links: [
      faviconLink((loaderData as any)?.branding?.faviconUrl || ""),
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: FONTS },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "alternate", type: "application/rss+xml", title: "RSS", href: "/rss.xml" },
      { rel: "apple-touch-icon", href: "/logo.svg" },
    ],
  }),
  component: RootComponent,
});

function RootComponent() {
  return (
    <html lang="en" className="antialiased" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <PreviewHostBridge />
        <GlobalSeoBootstrap />
        <AuthProvider>
          <AuthModalProvider>
            <TypographyProvider />
            <CaptureCodes />
            <SystemErrorCapture />
            <MaintenanceGate>
              <GlobalSiteAds position="top" />
              <SitewidePollCelebration />
              <ShareReferralTracker />
              <RefreshRoot>
                <Outlet />
              </RefreshRoot>
              <GlobalSiteAds position="bottom" />
            </MaintenanceGate>
          </AuthModalProvider>
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  );
}

function CaptureCodes() {
  const search = useRouterState({ select: (s) => s.location.searchStr });
  useEffect(() => {
    const params = new URLSearchParams(search);
    const ref = params.get("ref");
    const invite = params.get("invite");
    if (ref) sessionStorage.setItem("ll-ref", ref.slice(0, 32));
    if (invite) sessionStorage.setItem("ll-invite", invite.slice(0, 32));
  }, [search]);
  return null;
}
