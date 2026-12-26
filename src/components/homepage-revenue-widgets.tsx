import { T } from "@/lib/site-copy";
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { getHomepageWidgetsFn } from "@/lib/news/api-functions";

/**
 * Auto-rotating homepage blocks for revenue features.
 * Fills the front page so no large blank regions remain.
 */
export function HomepageRevenueWidgets() {
  const [data, setData] = useState<any>(null);
  const [featureIdx, setFeatureIdx] = useState(0);

  useEffect(() => {
    void getHomepageWidgetsFn().then(setData).catch(() => setData(null));
  }, []);

  useEffect(() => {
    if (!data?.features?.length) return;
    const t = setInterval(() => {
      setFeatureIdx((i) => (i + 1) % data.features.length);
    }, 8000);
    return () => clearInterval(t);
  }, [data?.features?.length]);

  if (!data) {
    return (
      <section className="mx-auto max-w-6xl px-3 py-6">
        <div className="h-24 animate-pulse rounded-xl bg-line/40" />
      </section>
    );
  }

  const { features = [], classifieds = [], courses = [], directory = [], widgets = [] } = data;
  const show = (key: string) => widgets.find((w: any) => w.slot_key === key)?.enabled !== false;

  return (
    <div className="space-y-8 py-4">
      {/* Service explorer — rotates */}
      {show("hero_services") && features.length > 0 ? (
        <section className="mx-auto max-w-6xl px-3">
          <h2 className="font-serif text-xl text-claret"><T k="homepagerevenuewidgets_explore_ledgerline" /></h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {(features || []).slice(0, 8).map((f: any, i: number) => (
              <Link
                key={f.key}
                to={f.href || "/"}
                className={`rounded-xl border p-4 transition ${
                  i === featureIdx % features.length
                    ? "border-claret bg-claret/5 shadow-sm"
                    : "border-line bg-card hover:border-claret/50"
                }`}
              >
                <span className="text-lg">{f.icon}</span>
                <p className="mt-1 font-semibold text-ink">{f.label}</p>
                <p className="mt-0.5 line-clamp-2 text-xs text-mute">{f.description}</p>
                {f.premium ? (
                  <span className="mt-2 inline-block text-[10px] font-semibold uppercase text-claret">
                    {f.price_label || "Premium available"}
                  </span>
                ) : null}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* Classifieds strip */}
      {show("classifieds_strip") ? (
        <section className="mx-auto max-w-6xl px-3">
          <div className="flex items-baseline justify-between">
            <h2 className="font-serif text-xl text-claret"><T k="homepagerevenuewidgets_latest_classifieds" /></h2>
            <Link to="/classifieds" className="text-sm text-claret underline"><T k="homepagerevenuewidgets_see_all" />{" "}</Link>
          </div>
          <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
            {(classifieds.length ? classifieds : placeholderCards(3, "Listing coming soon")).map(
              (l: any, i: number) =>
                l.slug ? (
                  <Link
                    key={l.id || i}
                    to="/classifieds/$slug"
                    params={{ slug: l.slug }}
                    className="min-w-[200px] max-w-[220px] shrink-0 rounded-xl border border-line bg-card p-3"
                  >
                    {l.featured ? (
                      <span className="text-[10px] font-semibold text-claret"><T k="homepagerevenuewidgets_featured" /></span>
                    ) : null}
                    <p className="font-semibold text-sm line-clamp-2">{l.title}</p>
                    <p className="mt-1 text-xs text-mute">{l.city || "Kenya"}</p>
                    <p className="mt-1 text-sm text-claret">
                      {l.price_cents > 0 ? `KSh ${(l.price_cents / 100).toLocaleString()}` : "—"}
                    </p>
                  </Link>
                ) : (
                  <div key={i} className="min-w-[200px] shrink-0 rounded-xl border border-dashed border-line p-3 text-sm text-mute">
                    {l.title}
                  </div>
                ),
            )}
          </div>
        </section>
      ) : null}

      {/* Courses */}
      {show("courses_strip") ? (
        <section className="mx-auto max-w-6xl px-3">
          <div className="flex items-baseline justify-between">
            <h2 className="font-serif text-xl text-claret"><T k="homepagerevenuewidgets_learn_something_new" /></h2>
            <Link to="/courses" className="text-sm text-claret underline"><T k="homepagerevenuewidgets_all_courses" />{" "}</Link>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {(courses.length ? courses : placeholderCards(4, "Course coming soon")).map((c: any, i: number) =>
              c.slug ? (
                <Link
                  key={c.id || i}
                  to="/courses/$slug"
                  params={{ slug: c.slug }}
                  className="rounded-xl border border-line bg-card p-3 hover:border-claret"
                >
                  <p className="font-semibold text-sm line-clamp-2">{c.title}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-mute">{c.summary}</p>
                  <p className="mt-2 text-sm text-claret">
                    {c.price_cents > 0 ? `KSh ${(c.price_cents / 100).toLocaleString()}` : "Free"}
                  </p>
                </Link>
              ) : (
                <div key={i} className="rounded-xl border border-dashed border-line p-3 text-sm text-mute">
                  {c.title}
                </div>
              ),
            )}
          </div>
        </section>
      ) : null}

      {/* Directory */}
      {show("directory_strip") ? (
        <section className="mx-auto max-w-6xl px-3">
          <div className="flex items-baseline justify-between">
            <h2 className="font-serif text-xl text-claret"><T k="homepagerevenuewidgets_trusted_local_businesses" /></h2>
            <Link to="/directory" className="text-sm text-claret underline"><T k="homepagerevenuewidgets_directory" />{" "}</Link>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {(directory.length ? directory : placeholderCards(4, "Business coming soon")).map(
              (b: any, i: number) => (
                <div key={b.id || i} className="rounded-xl border border-line bg-card p-3">
                  <p className="font-semibold text-sm">{b.name || b.title}</p>
                  <p className="text-xs text-mute">
                    {b.category || ""} {b.city ? `· ${b.city}` : ""}
                  </p>
                  {b.verified ? (
                    <span className="mt-1 inline-block text-[10px] text-green-700"><T k="homepagerevenuewidgets_verified" /></span>
                  ) : null}
                </div>
              ),
            )}
          </div>
        </section>
      ) : null}

      {/* Newsletter CTA */}
      {show("newsletter_cta") ? (
        <section className="mx-auto max-w-6xl px-3">
          <div className="rounded-xl border border-claret/30 bg-claret/5 p-6 text-center">
            <h2 className="font-serif text-xl text-claret"><T k="homepagerevenuewidgets_stay_ahead" /></h2>
            <p className="mt-1 text-sm text-mute"><T k="homepagerevenuewidgets_free_tips_or_paid_digests_you_choose" /></p>
            <Link to="/newsletter" className="mt-3 inline-block rounded-lg bg-claret px-4 py-2 text-sm font-semibold text-paper"><T k="homepagerevenuewidgets_join_the_newsletter" />{" "}</Link>
          </div>
        </section>
      ) : null}

      {/* Space request CTA */}
      {show("space_cta") ? (
        <section className="mx-auto max-w-6xl px-3">
          <div className="rounded-xl border border-line bg-card p-6 text-center">
            <h2 className="font-serif text-lg text-ink"><T k="homepagerevenuewidgets_grow_with_us" /></h2>
            <p className="mt-1 text-sm text-mute"><T k="homepagerevenuewidgets_offer_a_service_request_a_managed_space_" />{" "}</p>
            <Link to="/space-request" className="mt-3 inline-block text-sm font-semibold text-claret underline"><T k="homepagerevenuewidgets_request_a_space" />{" "}</Link>
          </div>
        </section>
      ) : null}
    </div>
  );
}

function placeholderCards(n: number, title: string) {
  return Array.from({ length: n }, (_, i) => ({ title, id: `ph-${i}` }));
}
