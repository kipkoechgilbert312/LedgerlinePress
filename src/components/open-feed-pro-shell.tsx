import { MediaGallery } from "@/components/media-gallery";
/**
 * LedgerlinePress Open Feed — professional three-column social shell.
 * Tagline: Your voice. Your community. Your platform.
 */
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

const NAVY = "#0B1F3A";
const ACCENT = "#1D4ED8";

export function OpenFeedBrand() {
  return (
    <div className="flex items-center gap-3">
      <div
        className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold text-white shadow-md"
        style={{ background: NAVY }}
      >
        OF
      </div>
      <div>
        <p className="text-sm font-bold tracking-tight" style={{ color: NAVY }}>
          Open Feed
        </p>
        <p className="text-[11px] text-slate-500">Your voice. Your community. Your platform.</p>
      </div>
    </div>
  );
}

export function OpenFeedLeftNav({
  active = "home",
  userName,
  userHandle,
  avatarUrl,
}: {
  active?: string;
  userName?: string;
  userHandle?: string;
  avatarUrl?: string;
}) {
  const section = (title: string, items: { id: string; label: string; to?: string; badge?: string }[]) => (
    <div className="mb-5">
      <p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">{title}</p>
      <ul className="space-y-0.5">
        {items.map((it) => {
          const isActive = active === it.id;
          const cls = `flex items-center justify-between rounded-xl px-3 py-2.5 text-sm transition ${
            isActive
              ? "bg-blue-50 font-semibold text-blue-800"
              : "text-slate-700 hover:bg-slate-100"
          }`;
          const body = (
            <>
              <span>{it.label}</span>
              {it.badge ? (
                <span className="rounded-full bg-blue-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {it.badge}
                </span>
              ) : null}
            </>
          );
          return (
            <li key={it.id}>
              {it.to ? (
                <Link to={it.to as any} className={cls}>
                  {body}
                </Link>
              ) : (
                <button type="button" className={cls + " w-full text-left"}>
                  {body}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );

  return (
    <aside className="hidden w-[260px] shrink-0 lg:block">
      <div className="sticky top-20 space-y-1 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
        <OpenFeedBrand />
        <Link
          to="/open-feed"
          className="mt-4 flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3 py-3 hover:bg-slate-100"
        >
          <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-slate-200 text-sm font-bold text-slate-600">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatarUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              (userName || "U").slice(0, 1).toUpperCase()
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">{userName || "Member"}</p>
            <p className="truncate text-xs text-slate-500">@{userHandle || "member"}</p>
          </div>
        </Link>

        {section("My community", [
          { id: "home", label: "Home feed", to: "/open-feed" },
          { id: "creator", label: "Creator dashboard", to: "/open-feed/creator" },
          { id: "profile", label: "My profile" },
          { id: "posts", label: "My posts" },
          { id: "saved", label: "Saved posts" },
          { id: "activity", label: "Activity history" },
        ])}
        {section("Discover", [
          { id: "trending", label: "Trending" },
          { id: "people", label: "Explore people" },
          { id: "topics", label: "Topics & interests" },
          { id: "local", label: "Local communities" },
          { id: "discussions", label: "Popular discussions" },
        ])}
        {section("Interactions", [
          { id: "notifications", label: "Notifications", badge: "·" },
          { id: "comments", label: "Comments & replies" },
          { id: "messages", label: "Messages" },
          { id: "network", label: "Followers & following" },
          { id: "mentions", label: "Mentions" },
        ])}
        {section("Community tools", [
          { id: "poll", label: "Create a poll" },
          { id: "event", label: "Create an event" },
          { id: "groups", label: "Community groups" },
          { id: "live", label: "Live discussions" },
        ])}
        {section("Account", [
          { id: "privacy", label: "Privacy settings" },
          { id: "blocked", label: "Blocked accounts" },
          { id: "reports", label: "Report history" },
          { id: "help", label: "Help & support", to: "/page/contact" },
        ])}

        <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-3 text-xs text-slate-500">
          Connected ecosystem: Newsroom · HeartBridge · CareerBridge · SokoHub
        </div>
      </div>
    </aside>
  );
}

export function OpenFeedRightRail({
  trending = [],
  people = [],
  sponsored,
}: {
  trending?: { id: string; title: string; meta?: string }[];
  people?: { id: string; name: string; handle?: string; avatar?: string }[];
  sponsored?: ReactNode;
}) {
  return (
    <aside className="hidden w-[300px] shrink-0 xl:block">
      <div className="sticky top-20 space-y-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <h3 className="text-sm font-bold" style={{ color: NAVY }}>
            Trending discussions
          </h3>
          <ul className="mt-3 space-y-3">
            {(trending.length ? trending : [
              { id: "1", title: "County development priorities", meta: "Public interest · Kenya" },
              { id: "2", title: "Youth employment opportunities", meta: "CareerBridge · trending" },
              { id: "3", title: "Local business of the week", meta: "SokoHub · community" },
            ]).map((t) => (
              <li key={t.id} className="border-b border-slate-100 pb-2 last:border-0">
                <p className="text-sm font-medium text-slate-800">{t.title}</p>
                <p className="text-[11px] text-slate-500">{t.meta}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <h3 className="text-sm font-bold" style={{ color: NAVY }}>
            Suggested communities
          </h3>
          <ul className="mt-3 space-y-2 text-sm">
            {[
              "Nairobi Youth Forum",
              "Kenyan Entrepreneurs",
              "Agriculture & Farming",
              "Technology & Innovation",
              "County Development Discussions",
            ].map((g) => (
              <li key={g} className="flex items-center justify-between rounded-lg px-2 py-2 hover:bg-slate-50">
                <span className="text-slate-700">{g}</span>
                <span className="text-[11px] font-semibold text-blue-700">Join</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <h3 className="text-sm font-bold" style={{ color: NAVY }}>
            Popular members
          </h3>
          <ul className="mt-3 space-y-2">
            {(people.length ? people : []).slice(0, 6).map((p) => (
              <li key={p.id} className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-slate-200 text-xs font-bold">
                  {p.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.avatar} alt="" className="h-full w-full object-cover" />
                  ) : (
                    (p.name || "?").slice(0, 1)
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{p.name}</p>
                  <p className="truncate text-[11px] text-slate-500">@{p.handle || "member"}</p>
                </div>
              </li>
            ))}
            {!people.length ? (
              <p className="text-xs text-slate-500">Follow members to grow your network.</p>
            ) : null}
          </ul>
        </div>

        {sponsored ? (
          <div className="rounded-2xl border border-amber-200/80 bg-amber-50/40 p-4 shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">Sponsored</p>
            <div className="mt-2">{sponsored}</div>
          </div>
        ) : (
          <div className="rounded-2xl border border-amber-200/80 bg-amber-50/40 p-4 shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">Sponsored</p>
            <p className="mt-2 text-sm font-semibold text-slate-900">Promote your business on Open Feed</p>
            <p className="mt-1 text-xs text-slate-600">
              Local ads, sponsored polls and verified business profiles — clearly labelled, community-first.
            </p>
            <Link to="/advertise" className="mt-3 inline-block text-xs font-bold text-blue-700">
              Advertise with LedgerlinePress →
            </Link>
          </div>
        )}

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <h3 className="text-sm font-bold" style={{ color: NAVY }}>
            Upcoming events
          </h3>
          <p className="mt-2 text-xs text-slate-500">Community events will appear here as members publish them.</p>
        </div>
      </div>
    </aside>
  );
}

export function OpenFeedCategoryTabs({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const tabs = [
    { id: "for_you", label: "For you" },
    { id: "following", label: "Following" },
    { id: "nearby", label: "Nearby" },
    { id: "trending", label: "Trending" },
    { id: "news", label: "News & updates" },
    { id: "discussions", label: "Discussions" },
  ];
  return (
    <div className="flex gap-1 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1 shadow-sm">
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => onChange(t.id)}
          className={`whitespace-nowrap rounded-xl px-3 py-2 text-xs font-semibold transition sm:text-sm ${
            value === t.id ? "bg-blue-600 text-white shadow" : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function OpenFeedProComposer({
  body,
  setBody,
  onSubmit,
  busy,
  signedIn,
}: {
  body: string;
  setBody: (v: string) => void;
  onSubmit: () => void;
  busy?: boolean;
  signedIn?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-200 text-sm font-bold text-slate-600">
          +
        </div>
        <div className="min-w-0 flex-1">
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={3}
            placeholder={
              signedIn
                ? "Share an update with your community…"
                : "Sign in to post to Open Feed"
            }
            disabled={!signedIn || busy}
            className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none ring-blue-500 focus:bg-white focus:ring-2"
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold text-slate-600">
              {["Photo", "Video", "Poll", "Event", "Location", "Link"].map((x) => (
                <span
                  key={x}
                  className="rounded-full border border-slate-200 bg-white px-2.5 py-1"
                >
                  {x}
                </span>
              ))}
            </div>
            <button
              type="button"
              disabled={!signedIn || busy || !body.trim()}
              onClick={onSubmit}
              className="rounded-xl px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
              style={{ background: ACCENT }}
            >
              {busy ? "Posting…" : "Post"}
            </button>
          </div>
          <p className="mt-2 text-[11px] text-slate-400">
            Audience: Public · Followers · Groups · Keep it respectful and community-first.
          </p>
        </div>
      </div>
    </div>
  );
}

export function OpenFeedProPostCard({
  post,
  children,
}: {
  post: {
    id: string;
    authorName: string;
    authorHandle: string;
    authorAvatar?: string;
    body: string;
    imageUrl?: string;
    videoUrl?: string;
    locationName?: string;
    likes?: number;
    comments?: number;
    shares?: number;
    sponsored?: boolean;
    createdLabel?: string;
  };
  children?: ReactNode;
}) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      {post.sponsored ? (
        <p className="border-b border-amber-100 bg-amber-50 px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
          Sponsored
        </p>
      ) : null}
      <div className="flex items-center gap-3 px-4 pt-4">
        <div className="flex h-10 w-10 overflow-hidden rounded-full bg-slate-200 text-sm font-bold">
          {post.authorAvatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={post.authorAvatar} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="m-auto">{(post.authorName || "?").slice(0, 1)}</span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <a
            href={`/open-feed/u/${encodeURIComponent(post.authorHandle || post.id || "member")}`}
            className="truncate text-sm font-semibold text-slate-900 hover:underline"
          >
            {post.authorName}
          </a>
          <p className="truncate text-[11px] text-slate-500">
            @{post.authorHandle}
            {post.locationName ? ` · ${post.locationName}` : ""}
            {post.createdLabel ? ` · ${post.createdLabel}` : ""}
          </p>
        </div>
      </div>
      <div className="space-y-3 px-4 py-3">
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800">{post.body}</p>
        <MediaGallery
          className="mt-3"
          images={
            Array.isArray((post as any).imageUrls) && (post as any).imageUrls.length
              ? (post as any).imageUrls
              : post.imageUrl
                ? [post.imageUrl]
                : []
          }
        />
        {post.videoUrl ? (
          <video src={post.videoUrl} controls className="max-h-[480px] w-full rounded-xl bg-black" />
        ) : null}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-4 py-2 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] text-white">👍</span>
          {post.likes ?? 0}
        </span>
        <span className="inline-flex gap-3">
          <span>{post.comments ?? 0} comments</span>
          <span>{post.shares ?? 0} shares</span>
        </span>
      </div>
      {children}
    </article>
  );
}
