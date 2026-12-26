/**
 * Fair home feed — full front-page round-robin:
 * editorial posts, premium, sponsored, ads, service hubs, jobs, hope, events,
 * classifieds, courses, polls, open feed, savings… so every lane gets visibility
 * over time. Weights/settings managed by LedgerlinePress admin.
 */
import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import type { StoryCard } from "@/lib/news/types";
import { AutoRotatingAd } from "@/components/ad-slot";
import { PageAd } from "@/components/page-ad";
import { categoryLabel, relativeTime } from "@/lib/news/format";
import { stripMarkdownPlain } from "@/components/markdown-safe";
import {
  fairInterleave,
  rotationSeed,
  type FairItem,
  type FairLaneId,
  type LaneWeight,
  DEFAULT_LANE_WEIGHTS,
} from "@/lib/news/fair-home-rotation";

type SponsoredLike = {
  id: string;
  title?: string;
  organization?: string;
  body?: string;
  imageUrl?: string;
  targetUrl?: string;
  placement?: string;
};

type ServiceCard = {
  id: string;
  title: string;
  href: string;
  blurb: string;
  badge: string;
};

/**
 * Product hubs are no longer injected as cards on the front-page feed.
 * They live in the site footer + top navbar (admin-managed).
 * Keeping a minimal optional set allows admin lane weights to surface
 * 1–2 premium CTAs if desired without cluttering the news experience.
 */
const SERVICE_SPOTLIGHTS: ServiceCard[] = [];

function storyLane(s: StoryCard): FairLaneId {
  const t = String((s as any).tier || (s as any).kind || "").toLowerCase();
  if (t.includes("premium") || (s as any).premium) return "premium";
  if (t.includes("sponsor") || (s as any).sponsored) return "sponsored";
  if (t.includes("promot")) return "promoted";
  return "editorial";
}

export function FairHomeFeed({
  stories,
  sponsored = [],
  jobs = [],
  jobsEnabled = false,
  limit = 36,
  laneWeights,
  adsEnabled = true,
}: {
  stories: StoryCard[];
  sponsored?: SponsoredLike[];
  /** Published jobs interleaved like native ads when jobsEnabled */
  jobs?: any[];
  jobsEnabled?: boolean;
  limit?: number;
  laneWeights?: LaneWeight[];
  adsEnabled?: boolean;
}) {
  // Seed is set after mount so server HTML and first client render always match.
  const [seed, setSeed] = useState(0);
  useEffect(() => {
    setSeed(rotationSeed());
    const t = window.setInterval(() => setSeed(rotationSeed()), 60_000);
    return () => window.clearInterval(t);
  }, []);
  const weights = laneWeights?.length ? laneWeights : DEFAULT_LANE_WEIGHTS;
  const [liveJobs, setLiveJobs] = useState<any[]>(Array.isArray(jobs) ? jobs : []);
  const [jobsOn, setJobsOn] = useState(Boolean(jobsEnabled));
  const [funPosts, setFunPosts] = useState<any[]>([]);
  const [discoverCards, setDiscoverCards] = useState<any[]>([])
  const [revivalItems, setRevivalItems] = useState<any[]>([]);

  useEffect(() => {
    let cancel = false;
    void (async () => {
      try {
        const mod = await import("@/lib/news/api-functions");
        const { jobsSearchFn, jobMetaFn } = mod;
        const [meta, list, fun, disc, revival] = await Promise.all([
          jobMetaFn().catch(() => ({})),
          jobsSearchFn({ data: { limit: 12 } }).catch(() => []),
          (mod as any).listEntertainmentPostsFn
            ? (mod as any).listEntertainmentPostsFn({ data: { limit: 16, sort: "trending" } }).catch(() => ({ posts: [] }))
            : Promise.resolve({ posts: [] }),
          (mod as any).getDiscoverFeedFn
            ? (mod as any).getDiscoverFeedFn({ data: { sort: "for_you", limit: 20 } }).catch(() => ({ items: [] }))
            : Promise.resolve({ items: [] }),
          (mod as any).getActiveRediscoveryItemsFn
            ? (mod as any).getActiveRediscoveryItemsFn({ data: { placement: "home_mixed", limit: 6 } }).catch(() => [])
            : Promise.resolve([]),
        ]);
        if (cancel) return;
        const mon = (meta as any)?.monetization || {};
        const enabled =
          jobsEnabled ||
          Boolean(mon.adsEnabled) ||
          Boolean(mon.jobsInFeed) ||
          Boolean(mon.nativeJobs) ||
          true; // mixed ecosystem: jobs always eligible on home
        setJobsOn(enabled);
        setLiveJobs(Array.isArray(list) ? list.slice(0, 12) : []);
        const posts = Array.isArray((fun as any)?.posts) ? (fun as any).posts : Array.isArray(fun) ? fun : [];
        setFunPosts(posts.slice(0, 16));
        const items = Array.isArray((disc as any)?.items) ? (disc as any).items : [];
        setDiscoverCards(items.slice(0, 20));
        setRevivalItems(Array.isArray(revival) ? revival : []);
      } catch {
        if (!cancel) setLiveJobs(Array.isArray(jobs) ? jobs : []);
      }
    })();
    return () => {
      cancel = true;
    };
  }, [jobs, jobsEnabled]);

  const items = useMemo(() => {
    const pool: FairItem[] = [];
    const jobsList = liveJobs.length ? liveJobs : jobs;
    const showJobs = jobsOn || jobsEnabled;

    // Posts / stories (editorial + premium + promoted flags)
    for (const s of stories || []) {
      if (!s?.slug && !(s as any).id) continue;
      pool.push({
        lane: storyLane(s),
        id: `story-${(s as any).id || s.slug}`,
        payload: { kind: "story", story: s },
        score: Number((s as any).score || 0),
      });
    }

    // Controlled rediscovery — natural cards with understated labels
    for (const rv of revivalItems || []) {
      if (!rv?.slug) continue;
      if ((stories || []).some((s) => s.slug === rv.slug)) continue;
      pool.push({
        lane: "editorial",
        id: `revival-${rv.actionId || rv.slug}`,
        payload: {
          kind: "story",
          story: {
            id: rv.contentId || rv.slug,
            slug: rv.slug,
            title: rv.title,
            category: "news",
            revivalLabel: rv.label,
            revivalActionId: rv.actionId,
          },
        },
        score: 8 - Number(rv.priority || 5),
      });
    }

    // Sponsored inventory
    for (const sp of sponsored || []) {
      pool.push({
        lane: "sponsored",
        id: `sp-${sp.id}`,
        payload: { kind: "sponsored", sponsored: sp },
      });
    }

    // CareerBridge jobs between posts (when enabled by LedgerlinePress)
    if (showJobs) {
      for (const j of jobsList || []) {
        if (!j?.slug && !j?.id) continue;
        pool.push({
          lane: "job",
          id: `job-${j.id || j.slug}`,
          payload: { kind: "job", job: j },
          score: j.isPremium || j.is_premium ? 10 : 1,
        });
      }
    }

    // Service hubs (StudyHub, Events, career services, Soko, CareerBridge, …)
    for (const svc of SERVICE_SPOTLIGHTS) {
      const lane: FairLaneId =
        svc.id.includes("job")
          ? "job"
          : svc.id.includes("soko")
            ? "classified"
            : svc.id.includes("hope")
              ? "hope"
              : svc.id.includes("hb")
                ? "heartbridge"
                : svc.id.includes("learn")
                  ? "course"
                  : svc.id.includes("event")
                    ? "event"
                    : svc.id.includes("dir")
                      ? "directory"
                      : svc.id.includes("poll")
                        ? "poll"
                        : svc.id.includes("open")
                          ? "open_feed"
                          : svc.id.includes("save")
                            ? "savings"
                            : svc.id.includes("premium")
                              ? "premium"
                              : "service";
      if (lane === "open_feed" || String(svc.id).includes("open-feed") || String(svc.id).includes("open_feed")) {
        continue;
      }
      pool.push({
        lane,
        id: svc.id,
        payload: { kind: "service", service: svc },
      });
    }

    // Entertainment / memes / jokes
    for (const ep of funPosts || []) {
      if (!ep?.id) continue;
      const cat = String(ep.category || "").toLowerCase();
      const lane: FairLaneId =
        cat.includes("meme") || cat === "funny-pictures" ? "meme" : "entertainment";
      pool.push({
        lane,
        id: `fun-${ep.id}`,
        payload: { kind: "entertainment", post: ep },
        score: Number(ep.likes || ep.likes_count || 0) + Number(ep.views || 0) / 10,
      });
    }

    // Cross-category discovery cards (articles from other modules, community, ads already typed)
    for (const dc of discoverCards || []) {
      if (!dc?.id) continue;
      // Skip pure articles already in stories pool (by href slug)
      const href = String(dc.href || "");
      if (href.startsWith("/story/") && stories?.some((s) => href.includes(s.slug))) continue;
      if (dc.kind === "job" && (jobsList || []).some((j: any) => String(j.id) === String(dc.sourceId))) continue;
      if (dc.kind === "entertainment" || dc.kind === "meme" || dc.kind === "joke") {
        if ((funPosts || []).some((f) => String(f.id) === String(dc.sourceId))) continue;
      }
      const lane: FairLaneId =
        dc.kind === "job"
          ? "job"
          : dc.kind === "meme" || dc.kind === "joke"
            ? "meme"
            : dc.kind === "entertainment"
              ? "entertainment"
              : dc.kind === "community"
                ? "community"
                : dc.kind === "ad"
                  ? "sponsored"
                  : "discover";
      pool.push({
        lane,
        id: `disc-${dc.id}`,
        payload: { kind: "discover", card: dc },
        score: Number(dc.engagement || 0),
      });
    }

    // Ad slots interleaved (admin can disable via page policy / lane weight 0)
    if (adsEnabled) {
      for (let i = 0; i < 6; i++) {
        pool.push({
          lane: "ad",
          id: `ad-slot-${i}`,
          payload: { kind: "ad", slotIndex: i },
        });
      }
    }

    return fairInterleave(pool, {
      limit,
      seed,
      weights,
      minNonAdBetweenAds: 3,
    });
  }, [stories, sponsored, jobs, jobsEnabled, liveJobs, jobsOn, funPosts, discoverCards, revivalItems, limit, seed, weights, adsEnabled]);

  return (
    <div className="divide-y divide-line rounded-xl border border-line bg-card overflow-hidden">
      {items.map((it) => {
        const p = it.payload as any;
        if (p.kind === "ad") {
          return (
            <div key={it.id} className="bg-paper/50 px-3 py-3">
              <PageAd pageKey="home" placement="home" slotIndex={p.slotIndex || 0} />
            </div>
          );
        }
        if (p.kind === "sponsored") {
          const sp = p.sponsored as SponsoredLike;
          return (
            <a
              key={it.id}
              href={sp.targetUrl || "#"}
              className="block px-3 py-3 hover:bg-paper"
              rel="sponsored"
            >
              <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700">Sponsored</p>
              <h3 className="mt-0.5 text-[15px] font-semibold text-ink">{sp.title || sp.organization}</h3>
              {sp.body ? <p className="mt-1 line-clamp-2 text-sm text-mute">{sp.body}</p> : null}
            </a>
          );
        }
        if (p.kind === "service") {
          const svc = p.service as ServiceCard;
          return (
            <Link key={it.id} to={svc.href as any} className="flex gap-3 px-3 py-3 hover:bg-paper">
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-claret">{svc.badge}</p>
                <h3 className="mt-0.5 text-[15px] font-semibold text-ink">{svc.title}</h3>
                <p className="mt-0.5 text-sm text-mute line-clamp-2">{svc.blurb}</p>
              </div>
            </Link>
          );
        }
        if (p.kind === "job") {
          const j = p.job || {};
          const title = j.title || "Open role";
          const company = j.companyName || j.company_name || "Employer";
          const place = j.city || j.location || "Kenya";
          const type = String(j.employmentType || j.employment_type || "").replace(/_/g, " ");
          const urgent = Boolean(j.isUrgent || j.urgent || j.priority === "urgent");
          const premium = Boolean(j.isPremium || j.is_premium || j.premium);
          const salaryMin = j.salaryMin ?? j.salary_min;
          const salaryMax = j.salaryMax ?? j.salary_max;
          const cur = j.currency || "KES";
          let salary = "";
          if (salaryMin || salaryMax) {
            const fmt = (n: number) => Number(n).toLocaleString("en-KE", { maximumFractionDigits: 0 });
            if (salaryMin && salaryMax && salaryMin !== salaryMax)
              salary = `${cur} ${fmt(Number(salaryMin))} – ${fmt(Number(salaryMax))}`;
            else salary = `${cur} ${fmt(Number(salaryMin || salaryMax))}`;
          }
          return (
            <Link
              key={it.id}
              to="/jobs/$slug"
              params={{ slug: String(j.slug || "") }}
              className="group block overflow-hidden bg-gradient-to-r from-teal-50/90 via-white to-emerald-50/40 px-3 py-4 transition hover:from-teal-50 hover:to-emerald-50"
            >
              <div className="flex gap-3">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-600 to-emerald-700 text-[10px] font-black uppercase tracking-wide text-white shadow-md">
                  {String(company).slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {urgent ? (
                      <span className="rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                        Urgent
                      </span>
                    ) : (
                      <span className="rounded-full bg-teal-700/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-teal-900">
                        Now hiring
                      </span>
                    )}
                    {premium ? (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-900">
                        Featured
                      </span>
                    ) : null}
                    {type ? <span className="text-[11px] capitalize text-mute">{type}</span> : null}
                  </div>
                  <h3 className="mt-1.5 text-[16px] font-bold leading-snug text-ink group-hover:text-teal-900">
                    {title}
                  </h3>
                  <p className="mt-0.5 text-[13px] text-mute">
                    {company} · {place}
                  </p>
                  {salary ? (
                    <p className="mt-1.5 text-sm font-semibold text-teal-900">{salary}</p>
                  ) : (
                    <p className="mt-1.5 text-sm text-mute">Competitive package</p>
                  )}
                  <p className="mt-2 text-[12px] font-semibold text-teal-800 group-hover:underline">
                    View role &amp; apply →
                  </p>
                </div>
              </div>
            </Link>
          );
        }
        if (p.kind === "story") {
          const story = p.story as StoryCard;
          const photos = Array.isArray((story as any).photos) ? (story as any).photos : [];
          const img =
            (story as any).imageUrl ||
            (story as any).heroUrl ||
            (story as any).coverImage ||
            (story as any).cover_url ||
            (story as any).featuredImage ||
            (story as any).featured_image ||
            (story as any).thumbnail ||
            (story as any).thumb ||
            (story as any).mediaUrl ||
            (typeof photos[0] === "string" ? photos[0] : photos[0]?.url || photos[0]?.src || "") ||
            "";
          const authorAvatar =
            (story as any).authorAvatar ||
            (story as any).author_avatar ||
            (story as any).avatarUrl ||
            (story as any).authorImage ||
            (story as any).profileImage ||
            (story as any).profile_image ||
            "";
          const authorName = story.authorName || (story as any).author_name || (story as any).authorHandle || "";
          const isPremium = Boolean(story.isPremium || (story as any).premium);
          return (
            <Link
              key={it.id}
              to="/story/$slug"
              params={{ slug: story.slug }}
              className="group flex gap-3 px-3 py-3.5 transition hover:bg-paper"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-mute">
                  <span className="font-semibold text-claret">{categoryLabel(story.category)}</span>
                  {(story as any).revivalLabel ? (
                    <span className="rounded-full border border-neutral-200 bg-neutral-50 px-1.5 py-0.5 text-[10px] font-medium text-neutral-600">
                      {(story as any).revivalLabel}
                    </span>
                  ) : null}
                  {isPremium ? (
                    <span className="rounded bg-brass/20 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-brass">
                      Premium
                    </span>
                  ) : null}
                  {authorName ? (
                    <span className="inline-flex items-center gap-1">
                      ·{" "}
                      {authorAvatar ? (
                        <img
                          src={authorAvatar}
                          alt=""
                          className="h-4 w-4 rounded-full object-cover"
                          width={16}
                          height={16}
                          loading="lazy"
                        />
                      ) : null}
                      {authorName}
                    </span>
                  ) : null}
                  <span>· {relativeTime(story.publishedOn)}</span>
                </div>
                <h3 className="mt-1 text-[15px] font-semibold leading-snug text-ink group-hover:text-claret">
                  {stripMarkdownPlain(story.title) || "Untitled"}
                </h3>
                {story.dek ? (
                  <p className="mt-1 line-clamp-2 text-sm text-mute">{stripMarkdownPlain(story.dek)}</p>
                ) : null}
              </div>
              {img ? (
                <img
                  src={img}
                  alt=""
                  className="h-[80px] w-[110px] shrink-0 rounded-lg object-cover"
                  width={110}
                  height={80}
                  loading="lazy"
                />
              ) : (
                <div className="h-[80px] w-[110px] shrink-0 rounded-lg bg-gradient-to-br from-line to-mute/25" />
              )}
            </Link>
          );
        }
        if (p.kind === "entertainment") {
          const ep = p.post || {};
          const media = ep.mediaUrl || ep.media_url || "";
          const cat = String(ep.category || "entertainment");
          return (
            <Link
              key={it.id}
              to="/entertainment/$id"
              params={{ id: String(ep.id) }}
              className="group flex gap-3 bg-fuchsia-50/50 px-3 py-3.5 transition hover:bg-fuchsia-50"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="rounded bg-fuchsia-600/15 px-1.5 py-0.5 font-semibold uppercase tracking-wide text-fuchsia-900">
                    {cat.includes("joke") ? "Joke" : cat.includes("meme") ? "Meme" : "Fun"}
                  </span>
                  <span className="text-mute">{ep.authorName || "Creator"}</span>
                </div>
                <h3 className="mt-1 text-[15px] font-semibold leading-snug text-ink group-hover:text-fuchsia-900 line-clamp-2">
                  {ep.title || ep.caption || "Entertainment"}
                </h3>
                {ep.caption && ep.title ? (
                  <p className="mt-1 text-sm text-mute line-clamp-2">{ep.caption}</p>
                ) : null}
              </div>
              {media ? (
                <img
                  src={media}
                  alt=""
                  className="h-[80px] w-[110px] shrink-0 rounded-lg object-cover"
                  width={110}
                  height={80}
                  loading="lazy"
                />
              ) : (
                <div className="flex h-[80px] w-[110px] shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-fuchsia-600 to-violet-700 text-xs font-bold text-white">
                  Fun
                </div>
              )}
            </Link>
          );
        }
        if (p.kind === "discover") {
          const c = p.card || {};
          const isExt = String(c.href || "").startsWith("http");
          const badge =
            c.kind === "job"
              ? "Job"
              : c.kind === "meme"
                ? "Meme"
                : c.kind === "joke"
                  ? "Joke"
                  : c.kind === "entertainment"
                    ? "Fun"
                    : c.kind === "community"
                      ? "Community"
                      : c.sponsored
                        ? "Sponsored"
                        : "Discover";
          const body = (
            <div className="group flex gap-3 px-3 py-3.5 transition hover:bg-paper">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="rounded bg-slate-900/10 px-1.5 py-0.5 font-semibold uppercase tracking-wide text-slate-800">
                    {badge}
                  </span>
                  {c.authorName ? <span className="text-mute">{c.authorName}</span> : null}
                </div>
                <h3 className="mt-1 text-[15px] font-semibold leading-snug text-ink group-hover:text-claret line-clamp-2">
                  {c.title}
                </h3>
                {c.excerpt ? <p className="mt-1 text-sm text-mute line-clamp-2">{c.excerpt}</p> : null}
              </div>
              {c.imageUrl ? (
                <img
                  src={c.imageUrl}
                  alt=""
                  className="h-[80px] w-[110px] shrink-0 rounded-lg object-cover"
                  width={110}
                  height={80}
                  loading="lazy"
                />
              ) : (
                <div className="h-[80px] w-[110px] shrink-0 rounded-lg bg-gradient-to-br from-slate-200 to-slate-300" />
              )}
            </div>
          );
          if (isExt) {
            return (
              <a key={it.id} href={c.href || "#"} rel="sponsored noopener noreferrer" className="block">
                {body}
              </a>
            );
          }
          return (
            <Link key={it.id} to={c.href || "/discover"} className="block">
              {body}
            </Link>
          );
        }
        return null;
      })}
    </div>
  );
}
