import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { OptimizedImage } from "@/components/optimized-image";
import { LiveScoresStrip } from "@/components/football-widgets";
import { PageAd } from "@/components/page-ad";
import { DistributionPlacement } from "@/components/distribution-placement";
import { CrossDiscoveryRail } from "@/components/cross-discovery-rail";
import { FairHomeFeed } from "@/components/fair-home-feed";
import { HomeEventsStrip } from "@/components/home-events-strip";
import { CommunitySections } from "@/components/community-sections";
import { JobCard, toJobCardModel } from "@/components/job-card";
import { categoryLabel, relativeTime } from "@/lib/news/format";
import { listPublicJobsBrandedFn } from "@/lib/news/cv-seeker-employer-earn-function";
import { listServicesFn } from "@/lib/news/api-functions";
import { listTrendingTopicsFn } from "@/lib/news/homepage-sections-function";
import { dedupe, mostRead, mostShared, mostDiscussed, inCategories, enough } from "@/lib/news/homepage-sections";
import type { StoryCard } from "@/lib/news/types";

const imageOf = (s: any): string => s?.imageUrl || (Array.isArray(s?.photos) ? s.photos[0] : "") || "";
const dateOf = (s: any): string => s?.relativeTime || relativeTime(s?.publishedOn) || s?.publishedOn || "";

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#176BFF]">{children}</p>;
}

function SectionHead({ title, note, href, hrefLabel = "View more" }: { title: string; note?: string; href?: string; hrefLabel?: string }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-3">
      <div>
        <h2 className="font-serif text-2xl font-semibold tracking-tight text-[#07152D] sm:text-3xl">{title}</h2>
        {note ? <p className="mt-1 text-xs text-slate-500">{note}</p> : null}
      </div>
      {href ? (
        <Link to={href as any} className="text-xs font-semibold text-[#12366A] hover:text-[#176BFF]">
          {hrefLabel} →
        </Link>
      ) : null}
    </div>
  );
}

function StoryTile({ s, large = false }: { s: any; large?: boolean }) {
  const img = imageOf(s);
  return (
    <Link to="/story/$slug" params={{ slug: s.slug }} className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white no-underline">
      <div className={"relative overflow-hidden rounded-2xl bg-slate-100 " + (large ? "aspect-[4/3]" : "aspect-[16/10]")}>
        {img ? <OptimizedImage src={img} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" /> : null}
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#12366A]">
          {categoryLabel(s.category)}
        </span>
      </div>
      <div className="flex flex-1 flex-col pt-3">
        <h3 className={"font-serif font-semibold leading-snug text-[#07152D] group-hover:text-[#12366A] " + (large ? "text-2xl" : "text-[16px]")}>{s.title}</h3>
        {s.dek ? <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">{s.dek}</p> : null}
        <p className="mt-auto pt-2 text-[11px] text-slate-500">
          {dateOf(s)}{s.minutes ? ` · ${s.minutes} min read` : ""}
        </p>
      </div>
    </Link>
  );
}

function Rail({ items, render }: { items: any[]; render: (x: any) => React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => ref.current?.scrollBy({ left: dir * 320, behavior: "smooth" });
  return (
    <div className="relative">
      <div ref={ref} className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none]">
        {items.map((x) => (
          <div key={x.id || x.slug} className="w-[72%] shrink-0 snap-start sm:w-[calc(33.333%-11px)] lg:w-[calc(25%-12px)]">
            {render(x)}
          </div>
        ))}
      </div>
      <div className="mt-3 hidden justify-end gap-2 sm:flex">
        <button type="button" aria-label="Previous" onClick={() => scroll(-1)} className="h-9 w-9 rounded-full border border-slate-200 bg-white text-slate-700 hover:border-[#176BFF]">‹</button>
        <button type="button" aria-label="Next" onClick={() => scroll(1)} className="h-9 w-9 rounded-full border border-slate-200 bg-white text-slate-700 hover:border-[#176BFF]">›</button>
      </div>
    </div>
  );
}

function TopicBlock({ title, note, items }: { title: string; note?: string; items: any[] }) {
  if (!enough(items).length) return null;
  return (
    <section className="mt-14">
      <SectionHead title={title} note={note} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {items.slice(0, 4).map((s) => <StoryTile key={s.id} s={s} />)}
      </div>
    </section>
  );
}

export function HomePremium({ data, today: _today }: { data: any; today: string }) {
  const lead: any = data?.lead ?? null;
  const pool = dedupe<any>([lead, ...(data?.highlights || []), ...(data?.stories || []), ...(data?.trending || []), ...(data?.forYou || [])].filter(Boolean));
  const heroRight = pool.filter((s) => s.id !== lead?.id).slice(0, 2);
  const heroIds = new Set([lead?.id, ...heroRight.map((s) => s.id)].filter(Boolean));
  const latest = pool.filter((s) => !heroIds.has(s.id)).slice(0, 8);
  const featured = dedupe<any>((data?.highlights || []).filter((s: any) => !heroIds.has(s.id))).slice(0, 4);

  const [jobs, setJobs] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [topics, setTopics] = useState<{ slug: string; name: string; stories: number }[]>([]);

  useEffect(() => {
    let live = true;
    void listPublicJobsBrandedFn({ data: { limit: 6 } }).then((r: any) => live && setJobs(Array.isArray(r) ? r : Array.isArray(r?.jobs) ? r.jobs : [])).catch(() => undefined);
    void listServicesFn().then((r: any) => live && setServices(Array.isArray(r) ? r : [])).catch(() => undefined);
    void listTrendingTopicsFn().then((r: any) => live && setTopics(Array.isArray(r) ? r : [])).catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);

  const careers = inCategories(pool, ["careers"]);
  const business = inCategories(pool, ["business"]);
  const markets = inCategories(pool, ["markets"]);
  const education = inCategories(pool, ["education"]);
  const read = mostRead(pool);
  const shared = mostShared(pool);
  const discussed = mostDiscussed(pool);

  return (
    <div className="bg-white text-[#07152D]">
      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        {lead ? (
          <div className="grid gap-4 lg:grid-cols-5">
            <div className="lg:col-span-3"><StoryTile s={lead} large /></div>
            <div className="grid gap-4 lg:col-span-2">
              {heroRight.map((s) => <StoryTile key={s.id} s={s} />)}
            </div>
          </div>
        ) : null}
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6"><LiveScoresStrip /></div>
      <PageAd pageKey="home" placement="home" className="mx-auto max-w-6xl px-3 pt-3" />

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {latest.length ? (
          <section className="mt-12">
            <SectionHead title="Latest News" href="/headlines" />
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
              {latest.map((s) => <StoryTile key={s.id} s={s} />)}
            </div>
          </section>
        ) : null}

        <div className="mt-14"><CommunitySections /></div>
        {read.length ? (
          <section className="mt-14">
            <SectionHead title="Most Read" note="Ranked by readership (views)." />
            <Rail items={read} render={(s) => <StoryTile s={s} />} />
          </section>
        ) : null}

        <div className="mt-14 grid gap-10 lg:grid-cols-3">
          {featured.length ? (
            <section className="lg:col-span-2">
              <SectionHead title="Featured Articles" note="Chosen by our editors." />
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {featured.map((s) => <StoryTile key={s.id} s={s} />)}
              </div>
            </section>
          ) : null}
          {topics.length ? (
            <aside>
              <SectionHead title="Trending Topics" note="Most-used topics in the last 48 hours." />
              <ul className="flex flex-wrap gap-2">
                {topics.map((t) => (
                  <li key={t.slug}>
                    <Link to="/tag/$tag" params={{ tag: t.slug }} className="inline-flex items-center rounded-full bg-[#07152D] px-3 py-1.5 text-xs font-semibold text-white no-underline hover:bg-[#12366A]">
                      #{t.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </aside>
          ) : null}
        </div>

        {jobs.length ? (
          <section className="mt-14">
            <SectionHead title="Opportunities You Should See" note="Live jobs from verified employers." href="/jobs" hrefLabel="All jobs" />
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {jobs.slice(0, 4).map((j: any) => <JobCard key={j.id || j.slug} job={toJobCardModel(j)} />)}
            </div>
          </section>
        ) : null}

        <TopicBlock title="Make Your Next Move" note="Career advice and guidance." items={careers} />
        <TopicBlock title="Business Ideas Worth Exploring" items={business} />
        <TopicBlock title="Money Matters" items={markets} />
        <TopicBlock title="Skills That Pay" items={education} />

        {jobs.length >= 2 && services.length >= 2 ? (
          <section className="mt-14">
            <SectionHead title="Your Next Opportunity" note="Jobs and services for your next step." />
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {jobs.slice(0, 2).map((j: any) => <JobCard key={`j-${j.id || j.slug}`} job={toJobCardModel(j)} />)}
              {services.slice(0, 2).map((sv: any) => <ServiceTile key={`s-${sv.slug}`} sv={sv} />)}
            </div>
          </section>
        ) : null}

        {services.length >= 2 ? (
          <section className="mt-14">
            <SectionHead title="Things That Make Life Easier" note="Useful services from trusted providers." href="/services" hrefLabel="All services" />
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {services.slice(0, 4).map((sv: any) => <ServiceTile key={sv.slug} sv={sv} />)}
            </div>
          </section>
        ) : null}

        {discussed.length ? (
          <section className="mt-14">
            <SectionHead title="Most Discussed" note="Ranked by visible comments." />
            <Rail items={discussed} render={(s) => <StoryTile s={s} />} />
          </section>
        ) : null}

        {shared.length ? (
          <section className="mt-14">
            <SectionHead title="Most Shared" note="Ranked by shares." />
            <Rail items={shared} render={(s) => <StoryTile s={s} />} />
          </section>
        ) : null}
      </div>

      <div className="mx-auto mt-14 max-w-6xl px-4 sm:px-6">
        <CrossDiscoveryRail placement="home_discover" limit={8} heading="Discover across LedgerlinePress" />
      </div>
      <DistributionPlacement placement="home_sponsored" limit={3} title="Sponsored & promoted" className="mx-auto max-w-6xl px-3 pt-4" />
      <DistributionPlacement placement="home_rail" limit={3} title="More from LedgerlinePress" className="mx-auto max-w-6xl px-3 pt-2" />

      <div className="mx-auto max-w-6xl px-4 sm:px-6"><HomeEventsStrip /></div>

      <div className="mx-auto max-w-6xl px-3 sm:px-4">
        <FairHomeFeed stories={pool as StoryCard[]} sponsored={((data as any)?.sponsored || []) as any} jobsEnabled limit={60} adsEnabled />
      </div>
    </div>
  );
}

function ServiceTile({ sv }: { sv: any }) {
  return (
    <Link to="/services/$slug" params={{ slug: sv.slug }} className="group flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-4 no-underline shadow-[0_1px_2px_rgba(7,21,45,0.05)] transition hover:-translate-y-0.5 hover:border-[#176BFF]/40">
      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#176BFF]">{sv.category || "Service"}</span>
      <h3 className="mt-2 font-serif text-[16px] font-semibold leading-snug text-[#07152D] group-hover:text-[#12366A]">{sv.title}</h3>
      {sv.summary ? <p className="mt-1.5 line-clamp-3 text-sm text-slate-600">{sv.summary}</p> : null}
    </Link>
  );
}
