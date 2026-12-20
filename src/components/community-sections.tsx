import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { liveHomepageSectionsFn } from "@/lib/news/community-admin-function";
import { CommunityEngagementBar } from "@/components/community-engagement";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

type Item = { id: string; body: string; imageUrl: string; authorName: string; categoryName: string; createdAt: string; comments: number; shares: number; likes: number; views: number; reactions: number };
type Section = { id: string; title: string; subtitle: string; slot: string; layout: string; ranking: string; items: Item[] };

const excerpt = (s: string, n: number) => (s.length > n ? `${s.slice(0, n).trimEnd()}…` : s);

function Card({ it, large = false, signedIn }: { it: Item; large?: boolean; signedIn: boolean }) {
  const href = `/community/updates/${it.id}`;
  return (
    <article className="flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(7,21,45,0.05)]">
      {it.imageUrl ? <img src={it.imageUrl} alt="" loading="lazy" className={"w-full rounded-xl object-cover " + (large ? "aspect-[16/9]" : "aspect-[4/3]")} /> : null}
      <p className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-[#176BFF]">{it.categoryName}</p>
      <p className={"mt-1 text-[#07152D] " + (large ? "font-serif text-xl leading-snug" : "text-sm leading-relaxed")}>
        <Link to={href as any} className="no-underline hover:text-[#12366A]">{excerpt(it.body, large ? 220 : 130)}</Link>
      </p>
      <p className="mt-2 text-xs text-slate-500">{it.authorName}</p>
      <div className="mt-auto pt-3">
        <CommunityEngagementBar postId={it.id} title={excerpt(it.body, 80)} url={typeof window !== "undefined" ? window.location.origin + href : href}
          likes={it.likes} comments={it.comments} shares={it.shares} views={it.views} reactions={it.reactions}
          viewerLiked={false} signedIn={signedIn} compact commentsHref={href + "#comments"} />
      </div>
    </article>
  );
}

function Body({ s, signedIn }: { s: Section; signedIn: boolean }) {
  const [first, ...rest] = s.items;
  if (s.layout === "feature") {
    return (
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2"><Card it={first} large signedIn={signedIn} /></div>
        <div className="grid gap-4">{rest.slice(0, 2).map((i) => <Card key={i.id} it={i} signedIn={signedIn} />)}</div>
      </div>
    );
  }
  if (s.layout === "list") {
    return (
      <ul className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
        {s.items.map((i) => (
          <li key={i.id} className="flex flex-col gap-2 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#176BFF]">{i.categoryName}</p>
            <p className="text-sm text-[#07152D]"><Link to={`/community/updates/${i.id}` as any} className="no-underline hover:text-[#12366A]">{excerpt(i.body, 180)}</Link></p>
            <p className="text-xs text-slate-500">{i.authorName}</p>
            <CommunityEngagementBar postId={i.id} title={excerpt(i.body, 80)} url={`/community/updates/${i.id}`}
              likes={i.likes} comments={i.comments} shares={i.shares} views={i.views} reactions={i.reactions}
              viewerLiked={false} signedIn={signedIn} compact commentsHref={`/community/updates/${i.id}#comments`} />
          </li>
        ))}
      </ul>
    );
  }
  if (s.layout === "spotlight") {
    return (
      <div className="rounded-3xl bg-[#07152D] p-6 text-white sm:p-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8FB8FF]">{first.categoryName}</p>
        <p className="mt-2 font-serif text-2xl leading-snug sm:text-3xl">{excerpt(first.body, 260)}</p>
        <p className="mt-3 text-sm text-white/70">{first.authorName} · {first.comments} comments · {first.shares} shares</p>
      </div>
    );
  }
  return <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">{s.items.map((i) => <Card key={i.id} it={i} signedIn={signedIn} />)}</div>;
}

/** Homepage community sections, built from admin configuration. Sections without enough updates do not render. */
export function CommunitySections() {
  const [sections, setSections] = useState<Section[]>([]);
  const { user } = useCurrentUserState();
  useEffect(() => {
    let live = true;
    void liveHomepageSectionsFn().then((r: any) => live && setSections(Array.isArray(r) ? r : [])).catch(() => undefined);
    return () => { live = false; };
  }, []);
  if (!sections.length) return null;
  const left = sections.filter((x) => x.slot === "left");
  const right = sections.filter((x) => x.slot === "right");
  const main = sections.filter((x) => x.slot !== "left" && x.slot !== "right");
  const block = (x: Section) => (
    <section key={x.id} aria-labelledby={`cs-${x.id}`}>
      <div className="mb-5 border-b border-slate-200 pb-3">
        <h2 id={`cs-${x.id}`} className="font-serif text-2xl font-semibold tracking-tight text-[#07152D] sm:text-3xl">{x.title}</h2>
        {x.subtitle ? <p className="mt-1 text-sm text-slate-500">{x.subtitle}</p> : null}
      </div>
      <Body s={x} signedIn={Boolean(user)} />
    </section>
  );
  const side = (xs: Section[], label: string) => (
    <aside aria-label={label} className="space-y-10">
      {xs.map((x) => (
        <div key={x.id} className="rounded-2xl border border-slate-200 bg-white p-4">
          <h2 className="font-serif text-lg font-semibold text-[#07152D]">{x.title}</h2>
          {x.subtitle ? <p className="mt-1 text-xs text-slate-500">{x.subtitle}</p> : null}
          <ul className="mt-3 space-y-3">
            {x.items.slice(0, 4).map((i) => (
              <li key={i.id} className="text-sm text-[#07152D]">
                <a href={`/community/updates/${i.id}`} className="no-underline hover:text-[#12366A]">{excerpt(i.body, 110)}</a>
                <span className="block text-xs text-slate-500">{i.categoryName}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </aside>
  );
  // Columns collapse when empty: the centre takes the full width, so no blank sidebar is ever shown.
  const cols = left.length && right.length
    ? "lg:grid-cols-[240px_minmax(0,1fr)_240px]"
    : left.length ? "lg:grid-cols-[240px_minmax(0,1fr)]"
    : right.length ? "lg:grid-cols-[minmax(0,1fr)_240px]" : "";
  return (
    <div className={"grid gap-10 " + cols}>
      {left.length ? <div className="order-2 lg:order-1">{side(left, "Left column")}</div> : null}
      <div className={(left.length ? "order-1 lg:order-2 " : "") + "min-w-0 space-y-14"}>
        {main.map(block)}
      </div>
      {right.length ? <div className="order-3">{side(right, "Right column")}</div> : null}
    </div>
  );
}
