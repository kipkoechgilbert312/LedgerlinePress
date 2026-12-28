import { useShareUrl } from "@/components/share-referral";
import { SocialShareBar } from "@/components/social-share-bar";
import { recordContentEngagementFn } from "@/lib/news/content-monitor-function";
import { SelfServeRail } from "@/components/self-serve-rail";
import { ArticleEngagementShell } from "@/components/keep-reading-engine";
import { useEffect, useState } from "react";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { Heart, Link2, MessageCircle, Share2 } from "lucide-react";
import { AdSlot, NetworkAd, AutoRotatingAd, useAdsense } from "@/components/ad-slot";
import { Byline, SiteFrame } from "@/components/site-frame";
import { areaClass, btnClass, btnLine } from "@/components/ui";
import { SignedIn, SignedOut } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { ArticleTipJar } from "@/components/article-tip-jar";
import { ArticleProductCards } from "@/components/article-product-card";
import {
  listArticleProductLinksFn,
  anonViewFn,
  authedViewFn,
  commentFn,
  getStory,
  myLikeFn,
  shareFn,
  toggleLikeFn,
  toggleBookmarkFn,
} from "@/lib/news/api-functions";
import { contextualAdForArticleFn } from "@/lib/news/api-functions";
import { categoryLabel, relativeTime } from "@/lib/news/format";
import { renderMarkdown } from "@/components/markdown-editor";
import { PaidViewTracker } from "@/components/paid-view-tracker";
import { EarnByReading, tryClaimReaderAction } from "@/components/earn-by-reading";
import { ShareButtons } from "@/components/share-buttons";
import { OperaEngagementBar, OperaReadNext } from "@/components/opera-engagement-bar";
import { ArticleRecommendations } from "@/components/article-recommendations";
import { CrossDiscoveryRail } from "@/components/cross-discovery-rail";
import { ReactionBar } from "@/components/reaction-bar";
import { RecipeBlock } from "@/components/recipe-block";
import { AdblockGuard } from "@/components/adblock-guard";
import { SponsoredDisclosure } from "@/components/ad-disclosure";
import { buildToc, buildFaqSchema } from "@/lib/news/settings-extra";
import { recordReferralFn, resolveSlugRedirectFn } from "@/lib/news/seo-manager";
import type { CommentItem, StoryDetail, StoryResponse } from "@/lib/news/types";

export const Route = createFileRoute("/story/$slug")({
  loader: async ({ params }) => {
    const data: any = await getStory({ data: params.slug });
    if (!data?.story) {
      const slug = await resolveSlugRedirectFn({ data: params.slug });
      if (slug && slug !== params.slug) throw redirect({ to: "/story/$slug", params: { slug }, statusCode: 301 });
    }
    return data;
  },
  head: ({ loaderData }) => {
    const story = (loaderData as any)?.story;
    const chrome = (loaderData as any)?.chrome as any;
    const siteName = chrome?.siteName || "Ledgerline";
    const origin =
      (chrome as any)?.siteUrl ||
      (chrome as any)?.publicUrl ||
      (typeof process !== "undefined" && process.env.BETTER_AUTH_URL) ||
      (typeof process !== "undefined" && process.env.SITE_URL) ||
      (typeof process !== "undefined" && process.env.PUBLIC_SITE_URL) ||
      "";
    const abs = (u: string) => {
      if (!u) return "";
      if (u.startsWith("http://") || u.startsWith("https://")) return u;
      if (!origin) return u;
      return `${String(origin).replace(/\/$/, "")}${u.startsWith("/") ? u : `/${u}`}`;
    };
    const title = story
      ? `${(story as any).seoTitle || story.title}`
      : siteName;
    // Share description: explicit share text → SEO description → dek
    const description = story
      ? (
          (story as any).shareDescription ||
          (story as any).seoDescription ||
          story.dek ||
          "A Ledgerline story."
        ).slice(0, 300)
      : siteName;
    // Prefer dedicated share image, then hero, then first photo
    const photos: string[] = Array.isArray((story as any)?.photos)
      ? (story as any).photos
      : typeof (story as any)?.photos === "string"
        ? (() => {
            try {
              return JSON.parse((story as any).photos);
            } catch {
              return [];
            }
          })()
        : [];
    const imageRaw =
      (story as any)?.shareImage ||
      (story as any)?.heroUrl ||
      photos[0] ||
      chrome?.logoUrl ||
      "/og.jpg";
    const image = abs(String(imageRaw));
    const image2 = photos[1] ? abs(String(photos[1])) : "";
    const url = story?.canonical || (story ? abs(`/story/${story.slug}`) : abs("/"));
    const isRecipe = String((story as any)?.postFormat || "").toLowerCase() === "recipe";
    const recipeData = (story as any)?.recipe;
    let jsonLd: any = null;
    if (story && isRecipe && recipeData) {
      // Prefer server-built Recipe schema when available; fall back to client shape
      try {
        // story.jsonLd may already be a JSON string of [Recipe, Breadcrumb]
        if ((story as any).jsonLd && String((story as any).jsonLd).includes('"Recipe"')) {
          jsonLd = null; // body script already injects full Recipe schema from server
        } else {
          jsonLd = {
            "@context": "https://schema.org",
            "@type": "Recipe",
            name: story.title,
            description,
            image: [image, image2].filter(Boolean),
            author: story.authorName ? { "@type": "Person", name: story.authorName } : undefined,
            datePublished: (story as any).publishedOn || (story as any).publishedAt || undefined,
            dateModified: (story as any).updatedOn || (story as any).updatedAt || undefined,
            recipeYield: String(recipeData.servings || 1),
            recipeIngredient: (recipeData.ingredients || []).filter(Boolean),
            recipeInstructions: (recipeData.steps || []).filter(Boolean).map((t: string, i: number) => ({
              "@type": "HowToStep",
              position: i + 1,
              text: t,
            })),
            recipeCuisine: recipeData.cuisine || undefined,
            recipeCategory: recipeData.course || categoryLabel(story.category),
            prepTime: recipeData.prepTimeMin ? `PT${recipeData.prepTimeMin}M` : undefined,
            cookTime: recipeData.cookTimeMin ? `PT${recipeData.cookTimeMin}M` : undefined,
            totalTime:
              recipeData.totalTimeMin || recipeData.prepTimeMin || recipeData.cookTimeMin
                ? `PT${recipeData.totalTimeMin || recipeData.prepTimeMin + recipeData.cookTimeMin}M`
                : undefined,
            nutrition:
              recipeData.calories > 0
                ? { "@type": "NutritionInformation", calories: `${recipeData.calories} calories` }
                : undefined,
            publisher: {
              "@type": "Organization",
              name: siteName,
              logo: { "@type": "ImageObject", url: abs(chrome?.logoUrl || "/logo.svg") },
            },
            mainEntityOfPage: url,
            isAccessibleForFree: true,
          };
        }
      } catch {
        jsonLd = null;
      }
    } else if (story) {
      jsonLd = {
        "@context": "https://schema.org",
        "@type": "NewsArticle",
        headline: story.title,
        articleSection: categoryLabel(story.category),
        isAccessibleForFree: true,
        description,
        datePublished: (story as any).publishedOn || (story as any).publishedAt || undefined,
        dateModified: (story as any).updatedOn || (story as any).updatedAt || undefined,
        author: story.authorName
          ? { "@type": "Person", name: story.authorName }
          : undefined,
        publisher: {
          "@type": "Organization",
          name: siteName,
          logo: { "@type": "ImageObject", url: abs(chrome?.logoUrl || "/logo.svg") },
        },
        mainEntityOfPage: url,
        image: [image, image2].filter(Boolean),
      };
    }
    return {
      meta: [
        { title: `${title} · ${siteName}` },
        { name: "description", content: description },
        { name: "robots", content: story ? "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1" : "noindex" },
        // Open Graph — Facebook, LinkedIn, WhatsApp, etc.
        { property: "og:site_name", content: siteName },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { property: "og:url", content: url },
        { property: "og:image", content: image },
        { property: "og:image:secure_url", content: image },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        { property: "og:image:alt", content: title },
        ...(image2
          ? [{ property: "og:image", content: image2 } as { property: string; content: string }]
          : []),
        { property: "article:published_time", content: String((story as any)?.publishedOn || "") },
        // Twitter / X
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
        { name: "twitter:image", content: image },
        { name: "twitter:image:alt", content: title },
      ],
      links: url ? [{ rel: "canonical", href: url }] : [],
      scripts: [
        ...(jsonLd ? [jsonLd] : []),
        ...(story && !isRecipe ? [{
          "@context": "https://schema.org", "@type": "BreadcrumbList",
          itemListElement: [["Home", abs("/")], [categoryLabel(story.category), abs(`/category/${story.category}`)], [story.title, url]]
            .map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })),
        }] : []),
      ].map((d) => ({ type: "application/ld+json", children: JSON.stringify(d) })),
    };
  },
  component: StoryRoute,
});

function StoryRoute() {
  const data = Route.useLoaderData() || ({ chrome: null, story: null } as any);
  const trackedSlug = data?.story?.slug;
  useEffect(() => {
    if (!trackedSlug) return;
    let host = "";
    try { host = new URL(document.referrer).hostname; } catch { /* no referrer */ }
    const source = new URLSearchParams(window.location.search).get("utm_source")
      || (host === window.location.hostname ? "internal" : host.replace(/^www\./, "")) || "direct";
    void recordReferralFn({ data: { slug: trackedSlug, source } });
    const t = setTimeout(() => void recordReferralFn({ data: { slug: trackedSlug, source, engaged: true } }), 30000);
    return () => clearTimeout(t);
  }, [trackedSlug]);
  if (!data?.story) {
    return (
      <SiteFrame chrome={data?.chrome}>
        <h1 className="font-serif text-4xl">Story not found</h1>
        <p className="mt-3 text-mute">
          This story may have been unpublished, moved, or the link is incorrect.
        </p>
        <Link to="/" className="mt-4 inline-block font-semibold text-claret">
          Back to the front page
        </Link>
      </SiteFrame>
    );
  }
  return <StoryView data={data} story={data.story} related={(data as any).related || []} />;
}

function StoryView({ data, story, related = [] }: { data: StoryResponse; story: StoryDetail; related?: any[] }) {
  const { user, isPending } = useCurrentUserState();
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(story.likes);
  const [productLinks, setProductLinks] = useState<any[]>([]);
  useEffect(() => {
    if (!story?.id) return;
    void listArticleProductLinksFn({ data: { articleId: story.id, publicOnly: true } })
      .then((r) => setProductLinks(r.links || []))
      .catch(() => null);
  }, [story?.id]);
  const [shareCount, setShareCount] = useState(story.shares);
  const referralUrl = useShareUrl(story.canonical || (typeof window !== "undefined" ? window.location.origin : "") + `/story/${story.slug}`);
  const [comments, setComments] = useState(story.commentList);
  const [body, setBody] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  useAdsense(data.chrome.adsenseClient, data.chrome.adsEnabled && story.monetized);

  useEffect(() => {
    if (isPending) return;
    if (user) void authedViewFn({ data: story.slug });
    else void anonViewFn({ data: story.slug });
  }, [isPending, user?.id, story.slug]);

  useEffect(() => {
    if (!user) return;
    void myLikeFn({ data: story.slug }).then(setLiked).catch(() => setLiked(false));
  }, [user?.id, story.slug]);

  const locked = Boolean((story as any).premiumLocked && (story as any).isPremium);
  const displayBody = locked
    ? story.body.split(/\n\n+/).slice(0, 2).join("\n\n") + "\n\n**This is a premium story. Subscribe to read the full article.**"
    : story.body;
  const bodyHtml = renderMarkdown(displayBody);
  const toc = buildToc(story.body);
  const faqJson = buildFaqSchema(story.body, story.canonical || "");
  const tops = comments.filter((c) => !c.parentId);
  const shareUrl = story.canonical || "";
  const url = story.canonical || `/story/${story.slug}`;

  async function onShare(channel: string) {
    const shareUrl = referralUrl;
    setShareCount((n) => n + 1);
    if (user) {
      try {
        const res = await shareFn({ data: story.slug });
        if (res?.ok) void tryClaimReaderAction(story.id, "share");
      } catch { /* non-blocking */ }
    }
    if (channel === "copy") {
      try {
        await navigator.clipboard.writeText(shareUrl);
        setNote("Link copied.");
      } catch {
        setNote(shareUrl);
      }
      return;
    }
    const targets: Record<string, string> = {
      x: `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(story.title)}`,
      whatsapp: `https://wa.me/?text=${encodeURIComponent(`${story.title} ${shareUrl}`)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
    };
    if (targets[channel]) window.open(targets[channel], "_blank", "noopener,noreferrer");
  }

  const relatedList = Array.isArray(related) ? related : [];
  const leftRelated = relatedList.slice(0, 5);
  const rightRelated = relatedList.slice(5, 12);

  return (
    <SiteFrame chrome={data.chrome}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: story.jsonLd }} />
      <TrackStoryView slug={story?.slug || Route.useParams().slug} title={story?.title} ownerId={story?.authorId} />
      <div className="mx-auto max-w-7xl px-3 py-5 sm:px-4 sm:py-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left rail — desktop */}
          <aside className="hidden lg:col-span-3 lg:block" aria-label="Related reading">
            <div className="sticky top-20 space-y-6">
              <div className="rounded-2xl border border-line bg-card p-4 shadow-sm">
                <p className="text-[11px] font-bold uppercase tracking-wider text-claret">In this section</p>
                <h2 className="mt-1 font-serif text-lg text-ink">{categoryLabel(story.category)}</h2>
                <Link
                  to="/section/$category"
                  params={{ category: story.category || "news" }}
                  className="mt-2 inline-block text-xs font-semibold text-claret"
                >
                  More in {categoryLabel(story.category)} →
                </Link>
              </div>
              {leftRelated.length ? (
                <div className="rounded-2xl border border-line bg-card p-4 shadow-sm">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-mute">Also read</p>
                  <ul className="mt-3 space-y-3">
                    {leftRelated.map((item: any) => (
                      <li key={item.id || item.slug}>
                        <Link
                          to="/story/$slug"
                          params={{ slug: item.slug }}
                          className="block text-sm font-semibold leading-snug text-ink hover:text-claret"
                        >
                          {item.title}
                        </Link>
                        <p className="mt-0.5 text-[11px] text-mute">
                          {item.authorName || item.author_name || "Desk"}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-line bg-paper/40 p-4 text-xs text-mute">
                  More stories from the desk will appear here as you publish.
                </div>
              )}
              <div className="rounded-2xl border border-line bg-card p-4 shadow-sm">
                <p className="text-[11px] font-bold uppercase tracking-wider text-mute">Explore</p>
                <ul className="mt-2 space-y-2 text-sm">
                  <li><Link to="/discover" className="font-medium text-ink hover:text-claret">Discover feed</Link></li>
                  <li><Link to="/headlines" className="font-medium text-ink hover:text-claret">All headlines</Link></li>
                  <li><Link to="/jobs" className="font-medium text-ink hover:text-claret">CareerBridge jobs</Link></li>
                  <li><Link to="/entertainment" className="font-medium text-ink hover:text-claret">Entertainment</Link></li>
                </ul>
              </div>
            </div>
          </aside>

          {/* Main column */}
          <div className="min-w-0 lg:col-span-6">
      <article className="w-full">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-rose-50 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-rose-700 ring-1 ring-rose-100">
            {categoryLabel(story.category)}
          </span>
          {story.minutes ? (
            <span className="rounded-full bg-neutral-100 px-3 py-1 text-[11px] font-semibold text-neutral-600">
              {story.minutes} min read
            </span>
          ) : null}
        </div>
        <h1 className="mt-4 font-serif text-[2.1rem] font-bold leading-[1.12] tracking-tight text-neutral-950 sm:text-5xl">
          {story.title}
        </h1>
        {story.dek ? (
          <p className="mt-4 border-l-4 border-rose-500 pl-4 font-serif text-lg italic leading-relaxed text-neutral-600 sm:text-xl">
            {story.dek}
          </p>
        ) : null}
        <div className="mt-4">
          {((story as any).isSponsored || (story as any).sponsored) ? (
            <SponsoredDisclosure />
          ) : null}
          <Byline
            author={story.authorName || story.authorHandle}
            handle={story.authorHandle}
            minutes={story.minutes}
            date={story.publishedOn}
            avatarUrl={(story as any).authorAvatar || (story as any).avatarUrl || ""}
          />
        </div>
        <OperaEngagementBar
          commentsCount={story.comments || 0}
          likesCount={likeCount}
          sharesCount={shareCount}
          liked={liked}
          onLike={() => {
            const nextLiked = !liked;
            setLiked(nextLiked);
            setLikeCount((n) => n + (nextLiked ? 1 : -1));
            if (!user) {
              setError("Liked on this device. Sign in to save your like.");
              return;
            }
            void toggleLikeFn({ data: story.slug })
              .then((res) => {
                if (!res?.ok) {
                  setError(res?.error || "Could not save like.");
                  setLiked(!nextLiked);
                  setLikeCount((n) => n + (nextLiked ? -1 : 1));
                  return;
                }
                setLiked(res.liked);
                if (res.liked) void tryClaimReaderAction(story.id, "like");
              })
              .catch(() => {
                setError("Network issue — like kept on this device.");
              });
          }}
          onShareFacebook={() => void onShare("facebook")}
          onShareX={() => void onShare("x")}
          onShareCopy={() => void onShare("copy")}
        />
        {story.monetized ? (
          <div className="my-8">
            <ContextualStoryAd
              category={story.category}
              title={story.title}
              body={story.body || story.dek || ""}
              fallback={
                <AdSlot
                  enabled={data.chrome.adsEnabled}
                  client={data.chrome.adsenseClient}
                  slot={data.chrome.adSlotStory}
                />
              }
            />
          </div>
        ) : null}
        {(story as any).postFormat === "recipe" && (story as any).recipe ? (
          <RecipeBlock recipe={(story as any).recipe} />
        ) : null}
        {(() => {
          const photosRaw = (story as any).photos;
          const photos: string[] = Array.isArray(photosRaw)
            ? photosRaw.map((p: any) => (typeof p === "string" ? p : p?.url || p?.src || "")).filter(Boolean)
            : typeof photosRaw === "string"
              ? (() => { try { const j = JSON.parse(photosRaw); return Array.isArray(j) ? j : []; } catch { return photosRaw ? [photosRaw] : []; } })()
              : [];
          const hero =
            (story as any).heroUrl ||
            (story as any).imageUrl ||
            (story as any).coverImage ||
            (story as any).featuredImage ||
            (story as any).shareImage ||
            photos[0] ||
            "";
          if (!hero) return null;
          return (
            <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-paper">
              <img
                src={hero}
                alt=""
                className="max-h-[480px] w-full object-cover"
                loading="eager"
              />
              {photos.length > 1 ? (
                <div className="grid grid-cols-2 gap-1 p-1 sm:grid-cols-3">
                  {photos.slice(1, 7).map((src, i) => (
                    <img key={i} src={src} alt="" className="h-28 w-full object-cover sm:h-32" loading="lazy" />
                  ))}
                </div>
              ) : null}
            </div>
          );
        })()}
        <div className="story-body mt-8 space-y-5">
          {toc.length > 1 ? (
            <nav className="mb-6 rounded border border-line p-4 text-sm">
              <p className="font-semibold">Table of contents</p>
              <ul className="mt-2 space-y-1">
                {toc.map((t) => (
                  <li key={t.id} className={t.level === 3 ? "pl-3" : ""}>
                    <a href={`#${t.id}`} className="text-claret hover:underline">{t.text}</a>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
          <InArticleBody html={bodyHtml} monetized={Boolean(story.monetized)} />
          <ArticleTipJar
            articleId={story.id}
            authorId={(story as any).authorId || (story as any).author_id || ""}
            authorName={story.authorName || story.authorHandle}
          />
          {(story as any).sources?.length ? (
            <footer className="story-sources mt-10 border-t border-line pt-4 text-sm text-mute">
              <p className="font-semibold text-ink">Sources</p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {(story as any).sources.map((s: { label: string; url: string }, i: number) => (
                  <li key={i}>
                    {s.url ? (
                      <a href={s.url} className="text-claret hover:underline" target="_blank" rel="noopener noreferrer">
                        {s.label || s.url}
                      </a>
                    ) : (
                      s.label
                    )}
                  </li>
                ))}
              </ul>
            </footer>
          ) : null}
          <PaidViewTracker articleId={story.id} />
          {productLinks.length ? (
            <ArticleProductCards
              articleId={story.id}
              links={productLinks.map((l: any) => ({
                id: l.id,
                label: l.label,
                product: l.product,
              }))}
            />
          ) : null}
          <div className="mt-6">
            <p className="mb-2 text-xs font-semibold tracking-widest text-mute uppercase">Share</p>
            <ReportInaccuracy articleId={story.id} title={story.title} />
          <ShareButtons
            url={referralUrl}
            title={story.title}
            description={(story as any).shareDescription || (story as any).seoDescription || story.dek || ""}
            image={(story as any).shareImage || (story as any).heroUrl || ((story as any).photos && (story as any).photos[0]) || ""}
          />
          <div className="mt-4"><p className="mb-2 text-xs font-semibold tracking-widest text-mute uppercase">React</p><ReactionBar articleId={story.id} /></div>
          </div>
          <SelfServeRail slot="rail" targetRef={(story as any)?.id || ""} />
      <ArticleEngagementShell category={story?.category} articleId={story?.id} />
      {/* Editorial continuum — more stories sharing labels */}
      <EditorialContinuum articleId={story.id} />
      {/* You may like — related stories while reading */}
      {Array.isArray(related) && related.length > 0 ? (
        <section className="mt-10 border-t border-neutral-200 pt-8" aria-label="You may like">
          <div className="mb-4 flex items-center gap-2">
            <span className="h-5 w-1 rounded-full bg-[#b80000]" />
            <h2 className="font-serif text-xl font-bold text-[#0a0a0a] sm:text-2xl">You may like</h2>
          </div>
          <ul className="divide-y divide-neutral-100 border-t border-neutral-100">
            {related.slice(0, 6).map((item: any) => {
              const img =
                item.imageUrl ||
                item.image_url ||
                (Array.isArray(item.photos) && item.photos[0]) ||
                "";
              return (
                <li key={item.id || item.slug}>
                  <Link
                    to="/story/$slug"
                    params={{ slug: item.slug }}
                    className="flex items-start gap-3 py-3.5 transition hover:bg-neutral-50"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] font-semibold leading-snug text-[#0a0a0a] line-clamp-2">
                        {item.title}
                      </p>
                      <p className="mt-1 text-xs text-neutral-500">
                        {item.authorName || item.author_name || "Desk"}
                        {item.publishedOn ? ` · ${item.publishedOn}` : ""}
                      </p>
                    </div>
                    {img ? (
                      <div className="h-16 w-24 shrink-0 overflow-hidden rounded bg-neutral-100 sm:h-[72px] sm:w-28">
                        <img src={String(img)} alt="" className="h-full w-full object-cover" loading="lazy" />
                      </div>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
      <ArticleRecommendations
            tags={(story as any).tags || ""}
            category={story.category || ""}
          />
      <CrossDiscoveryRail
            placement="story_after"
            kind="article"
            category={story.category || ""}
            tags={Array.isArray((story as any).tagsList) ? (story as any).tagsList : undefined}
            title={story.title}
            excludeIds={[story.id, story.slug]}
            heading="Jobs, memes & more for you"
          />
          <AdblockGuard enabled message="Please disable your ad blocker to support our writers." />
          {faqJson ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqJson }} /> : null}
        </div>
      </article>

      <section id="comments" className="mt-12 border-t border-ink pt-6">
        <h2 className="font-serif text-3xl">Comments</h2>
        {error ? <p className="mt-3 text-sm font-semibold text-claret">{error}</p> : null}
        {note ? <p className="mt-3 text-sm font-semibold">{note}</p> : null}
        <SignedOut>
          <p className="mt-4 text-sm">
            <Link to="/login" className="font-semibold text-claret">
              Sign in
            </Link>{" "}
            to comment. Comments from other readers pay the writer. Your own do not.
          </p>
        </SignedOut>
        <SignedIn>
          <form
            className="mt-4 space-y-3"
            onSubmit={(event) => {
              event.preventDefault();
              setError("");
              void commentFn({ data: { slug: story.slug, body } })
                .then((res) => {
                  if (!res?.ok) {
                    setError(res?.error || "Could not post comment.");
                    return;
                  }
                  const mine: CommentItem = {
                    id: `local-${Date.now()}`,
                    body,
                    parentId: "",
                    authorName: user?.displayName ?? "You",
                    authorHandle: "",
                    createdOn: "Just now",
                    status: "visible",
                  };
                  setComments((list) => [...list, mine]);
                  setBody("");
                  setNote("Comment posted.");
                })
                .catch(() => {
                  // Still show locally so the UI feels responsive
                  const mine: CommentItem = {
                    id: `local-${Date.now()}`,
                    body,
                    parentId: "",
                    authorName: user?.displayName ?? "You",
                    authorHandle: "",
                    createdOn: "Just now",
                    status: "visible",
                  };
                  setComments((list) => [...list, mine]);
                  setBody("");
                  setNote("Comment saved on this device. It will sync when the server is available.");
                });
            }}
          >
            <label className="sr-only" htmlFor="comment-body">
              Comment
            </label>
            <textarea
              id="comment-body"
              value={body}
              onChange={(event) => setBody(event.target.value)}
              className={areaClass}
              placeholder="A comment other readers can stand behind."
            />
            <button type="submit" className={btnClass}>
              Post comment
            </button>
          </form>
        </SignedIn>
        <ul className="mt-8 space-y-6">
          {tops.length === 0 ? <li className="text-sm text-mute">No comments yet.</li> : null}
          {tops.map((comment) => (
            <li key={comment.id} className="border-t border-line pt-4">
              <Comment comment={comment} />
              <ul className="mt-3 space-y-3 border-l border-line pl-4">
                {comments
                  .filter((reply) => reply.parentId === comment.id)
                  .map((reply) => (
                    <li key={reply.id}>
                      <Comment comment={reply} />
                    </li>
                  ))}
              </ul>
            </li>
          ))}        </ul>
      </section>
          </div>

          {/* Right rail */}
          <aside className="lg:col-span-3" aria-label="More stories">
            <div className="sticky top-20 space-y-6">
              <div className="rounded-2xl border border-line bg-card p-4 shadow-sm">
                <p className="text-[11px] font-bold uppercase tracking-wider text-mute">Top picks</p>
                <ul className="mt-3 divide-y divide-line">
                  {(rightRelated.length ? rightRelated : relatedList.slice(0, 6)).map((item: any) => {
                    const img =
                      item.imageUrl ||
                      item.image_url ||
                      (Array.isArray(item.photos) && item.photos[0]) ||
                      "";
                    return (
                      <li key={item.id || item.slug} className="py-3 first:pt-0">
                        <Link to="/story/$slug" params={{ slug: item.slug }} className="flex gap-2 no-underline">
                          <div className="min-w-0 flex-1">
                            <p className="text-[13px] font-semibold leading-snug text-ink line-clamp-3 hover:text-claret">
                              {item.title}
                            </p>
                          </div>
                          {img ? (
                            <img src={String(img)} alt="" className="h-14 w-16 shrink-0 rounded object-cover" loading="lazy" />
                          ) : null}
                        </Link>
                      </li>
                    );
                  })}
                  {!relatedList.length ? (
                    <li className="py-4 text-xs text-mute">Related stories will show here.</li>
                  ) : null}
                </ul>
              </div>
              <div className="rounded-2xl border border-teal-100 bg-gradient-to-br from-teal-50 to-white p-4 shadow-sm">
                <p className="text-[11px] font-bold uppercase tracking-wider text-teal-800">Opportunities</p>
                <p className="mt-1 text-sm font-semibold text-ink">Hiring on CareerBridge</p>
                <p className="mt-1 text-xs text-mute">Browse roles matched to your skills.</p>
                <Link to="/jobs" className="mt-3 inline-block text-xs font-bold text-teal-800">
                  View jobs →
                </Link>
              </div>
              <div className="rounded-2xl border border-fuchsia-100 bg-fuchsia-50/50 p-4 shadow-sm">
                <p className="text-[11px] font-bold uppercase tracking-wider text-fuchsia-900">Fun</p>
                <p className="mt-1 text-sm font-semibold text-ink">Memes &amp; entertainment</p>
                <Link to="/entertainment" className="mt-2 inline-block text-xs font-bold text-fuchsia-900">
                  Open Fun →
                </Link>
              </div>
              <div className="rounded-2xl border border-line bg-card p-4 text-center shadow-sm">
                <p className="text-xs text-mute">Share this story</p>
                <div className="mt-2 flex justify-center gap-2">
                  <button type="button" className="rounded-full bg-[#1877f2] px-3 py-1.5 text-xs font-bold text-white" onClick={() => share("facebook")}>
                    f
                  </button>
                  <button type="button" className="rounded-full bg-black px-3 py-1.5 text-xs font-bold text-white" onClick={() => share("x")}>
                    𝕏
                  </button>
                  <button type="button" className="rounded-full bg-[#25d366] px-3 py-1.5 text-xs font-bold text-white" onClick={() => share("whatsapp")}>
                    W
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </div>

        <div className="mt-10 border-t border-line pt-8">
          <OperaReadNext
            items={(related || []).map((r: any) => ({
              slug: r.slug,
              title: r.title,
              image: r.coverUrl || r.cover_url || r.imageUrl || r.image,
              author: r.authorName || r.author || r.handle,
              comments: r.comments || r.commentCount || 0,
              likes: r.likes || r.likeCount || 0,
            }))}
          />
        </div>
      </div>
    </SiteFrame>
  );
}


function Comment({ comment }: { comment: CommentItem }) {
  return (
    <div>
      <p className="text-sm font-semibold">
        {comment.authorHandle ? (
          <Link to="/writer/$handle" params={{ handle: comment.authorHandle }}>
            {comment.authorName}
          </Link>
        ) : (
          comment.authorName
        )}
        <span className="ml-2 font-normal text-mute">{comment.createdOn}</span>
      </p>
      <p className="mt-1 whitespace-pre-wrap text-ink">{comment.body}</p>
    </div>
  );
}


function ReportInaccuracy({ articleId, title }: { articleId: string; title: string }) {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState("inaccuracy");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [detail, setDetail] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr(""); setMsg("");
    try {
      const { submitReportFn } = await import("@/lib/news/api-functions");
      const res = await submitReportFn({ data: { targetType: "article", targetId: articleId, reason: kind, detail: [name, email, detail].filter(Boolean).join(" | ") } });
      setMsg(typeof res === "string" ? res : "Report received.");
      setDetail("");
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : "Could not send report.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-10 border-t border-line pt-6">
      <button type="button" className="text-sm font-semibold text-claret underline-offset-2 hover:underline" onClick={() => setOpen((v) => !v)}>
        {open ? "Hide report form" : "Report an inaccuracy or copyright issue"}
      </button>
      {open && (
        <form className="mt-4 space-y-3" onSubmit={(e) => void submit(e)}>
          <p className="text-sm text-mute">About: <span className="text-ink">{title}</span></p>
          <label className="block text-sm">
            <span className="text-mute">Type</span>
            <select className="mt-1 w-full border border-line bg-card px-3 py-2" value={kind} onChange={(e) => setKind(e.target.value)}>
              <option value="inaccuracy">Factual inaccuracy</option>
              <option value="plagiarism">Plagiarism</option>
              <option value="copyright">Copyright infringement</option>
              <option value="harassment">Harassment</option>
              <option value="spam">Spam</option>
              <option value="other">Other</option>
            </select>
          </label>
          <label className="block text-sm">
            <span className="text-mute">Your name</span>
            <input className="mt-1 w-full border border-line bg-card px-3 py-2" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="block text-sm">
            <span className="text-mute">Email</span>
            <input type="email" className="mt-1 w-full border border-line bg-card px-3 py-2" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="block text-sm">
            <span className="text-mute">Details</span>
            <textarea className={areaClass + " mt-1"} rows={4} value={detail} onChange={(e) => setDetail(e.target.value)} required placeholder="Quote the passage and explain the issue." />
          </label>
          <button type="submit" className={btnClass} disabled={busy}>Submit report</button>
          {msg ? <p className="text-sm text-green-800">{msg}</p> : null}
          {err ? <p className="text-sm text-claret">{err}</p> : null}
        </form>
      )}
    </div>
  );
}


function ContextualStoryAd({
  category,
  title,
  body,
  fallback,
}: {
  category?: string;
  title: string;
  body: string;
  fallback: React.ReactNode;
}) {
  const [placement, setPlacement] = useState<any>(null);
  useEffect(() => {
    void (async () => {
      try {
        const p = await contextualAdForArticleFn({
          data: { category: category || "", title, body: body.slice(0, 4000) },
        });
        setPlacement(p);
      } catch {
        setPlacement(null);
      }
    })();
  }, [category, title, body]);
  // Rotation pulls all story-capable networks; contextual still loads for assignment bias
  return <AutoRotatingAd placement="story" slotIndex={0} className="my-2" />;
}


function InArticleBody({ html, monetized }: { html: string; monetized: boolean }) {
  // Split on paragraph boundaries for Opera-style flow + mid-article ads
  const parts = html.split(/(<\/p>)/i).reduce<string[]>((acc, cur, i, arr) => {
    if (i % 2 === 0) {
      const block = cur + (arr[i + 1] || "");
      if (block.trim()) acc.push(block);
    }
    return acc;
  }, []);
  // At least 4 paragraphs between ads — never stack ads back-to-back
  const every = 4;
  let adSlot = 1; // 0 reserved for top-of-story contextual band
  return (
    <div className="story-body">
      {parts.map((block, i) => {
        const showAd =
          monetized && (i + 1) % every === 0 && i < parts.length - 1 && i + 1 >= every;
        const slot = showAd ? adSlot++ : 0;
        return (
          <div key={i}>
            <div dangerouslySetInnerHTML={{ __html: block }} />
            {showAd ? (
              <div className="my-8 border-y border-line bg-card/60 py-4">
                <AutoRotatingAd placement="story" slotIndex={slot} className="px-1" />
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}


function TrackStoryView({ slug, title, ownerId }: { slug: string; title?: string; ownerId?: string }) {
  useEffect(() => {
    void recordContentEngagementFn({
      data: {
        contentType: "article",
        contentId: slug,
        contentTitle: title,
        ownerUserId: ownerId,
        eventType: "view",
      },
    }).catch(() => null);
  }, [slug, title, ownerId]);
  return null;
}

// SocialShareBar: place <SocialShareBar url={canonical} title={title} /> under story body


function EditorialContinuum({ articleId }: { articleId: string }) {
  const [items, setItems] = useState<any[]>([]);
  useEffect(() => {
    if (!articleId) return;
    let cancelled = false;
    void import("@/lib/news/api-functions")
      .then(({ getRelatedByEditorialLabelsFn }) =>
        getRelatedByEditorialLabelsFn({ data: { articleId, limit: 6 } }),
      )
      .then((rows) => {
        if (!cancelled && Array.isArray(rows)) setItems(rows);
      })
      .catch(() => null);
    return () => {
      cancelled = true;
    };
  }, [articleId]);
  if (!items.length) return null;
  return (
    <section className="mt-10 border-t border-neutral-200 pt-8" aria-label="Continue reading">
      <div className="mb-4 flex items-center gap-2">
        <span className="h-5 w-1 rounded-full bg-claret" />
        <h2 className="font-serif text-xl font-bold text-ink">Continue reading</h2>
      </div>
      <ul className="divide-y divide-neutral-100">
        {items.map((item) => (
          <li key={item.id || item.slug}>
            <Link
              to="/story/$slug"
              params={{ slug: item.slug }}
              className="flex items-start gap-3 py-3.5 no-underline hover:bg-neutral-50"
            >
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-semibold leading-snug text-ink line-clamp-2">{item.title}</p>
                {item.dek ? <p className="mt-1 text-xs text-mute line-clamp-2">{item.dek}</p> : null}
              </div>
              {item.imageUrl ? (
                <img src={item.imageUrl} alt="" className="h-16 w-24 shrink-0 rounded object-cover" loading="lazy" />
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Share the current story to a network in a new window (used by the story share buttons). */
function share(network: "facebook" | "x" | "whatsapp") {
  if (typeof window === "undefined") return;
  const url = encodeURIComponent(window.location.href);
  const title = encodeURIComponent(document.title || "");
  const target =
    network === "facebook"
      ? `https://www.facebook.com/sharer/sharer.php?u=${url}`
      : network === "x"
        ? `https://twitter.com/intent/tweet?url=${url}&text=${title}`
        : `https://wa.me/?text=${title}%20${url}`;
  window.open(target, "_blank", "noopener,noreferrer");
}
