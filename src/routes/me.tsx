/**
 * Me — professional directory of products, hubs, join paths and legal.
 * Card grid by group; CMS-driven with instant fallback.
 */
import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { AuthModalTrigger } from "@/components/auth-modal";
import { listMeDirectoryFn } from "@/lib/news/api-functions";

export const Route = createFileRoute("/me")({
  head: () => ({
    meta: [
      { title: "Me · LedgerlinePress" },
      {
        name: "description",
        content: "Explore products, hubs, recipes, careers and account shortcuts on LedgerlinePress.",
      },
    ],
  }),
  component: MePage,
});

type MeLink = {
  id: string;
  groupKey: string;
  label: string;
  href: string;
  blurb?: string;
};

const GROUP_ORDER = [
  "account",
  "community",
  "products",
  "hubs",
  "kitchen",
  "join",
  "company",
  "legal",
] as const;

const GROUP_META: Record<
  string,
  { label: string; hint: string; accent: string; icon: string }
> = {
  account: {
    label: "Your account",
    hint: "Dashboard, earnings and saved items",
    accent: "from-slate-900 to-slate-700",
    icon: "◆",
  },
  community: {
    label: "Community reporting",
    hint: "Local news from readers",
    accent: "from-rose-800 to-rose-600",
    icon: "◎",
  },
  products: {
    label: "Products & careers",
    hint: "Jobs, marketplace and learning",
    accent: "from-indigo-800 to-indigo-600",
    icon: "▣",
  },
  hubs: {
    label: "Hubs & lifestyle",
    hint: "Entertainment, hope, events and more",
    accent: "from-fuchsia-800 to-fuchsia-600",
    icon: "◈",
  },
  kitchen: {
    label: "Kitchen & recipes",
    hint: "Cook, share and earn from recipes",
    accent: "from-amber-700 to-orange-600",
    icon: "✿",
  },
  join: {
    label: "Join & contribute",
    hint: "Write, cook or report with us",
    accent: "from-emerald-800 to-emerald-600",
    icon: "✦",
  },
  company: {
    label: "Company",
    hint: "About the newsroom",
    accent: "from-sky-800 to-sky-600",
    icon: "◉",
  },
  legal: {
    label: "Legal & policies",
    hint: "Privacy, terms and standards",
    accent: "from-neutral-700 to-neutral-500",
    icon: "☰",
  },
};

const FALLBACK: MeLink[] = [
  { id: "a1", groupKey: "account", label: "My dashboard", href: "/my-dashboard", blurb: "Role home and tools" },
  { id: "a2", groupKey: "account", label: "Author studio", href: "/author/dashboard", blurb: "Write and earn" },
  { id: "a3", groupKey: "account", label: "Bookmarks", href: "/bookmarks", blurb: "Saved stories" },
  { id: "a4", groupKey: "account", label: "Reader rewards", href: "/earn", blurb: "Engage and earn" },
  { id: "c1", groupKey: "community", label: "Community Reporter", href: "/reporters/join", blurb: "Submit local news" },
  { id: "c2", groupKey: "community", label: "Reporter updates", href: "/reporters", blurb: "Latest from the field" },
  { id: "c3", groupKey: "community", label: "Open feed", href: "/open-feed", blurb: "Live status updates" },
  { id: "c4", groupKey: "community", label: "Report activity", href: "/report", blurb: "Report scams or copied content" },
  { id: "p1", groupKey: "products", label: "CareerBridge Jobs", href: "/jobs", blurb: "Vacancies & internships" },
  { id: "p2", groupKey: "products", label: "SokoHub", href: "/classifieds", blurb: "Buy, sell & advertise" },
  { id: "p3", groupKey: "products", label: "EventsHub", href: "/events", blurb: "Concerts & workshops" },
  { id: "p4", groupKey: "products", label: "BizConnect", href: "/directory", blurb: "Business directory" },
  { id: "p5", groupKey: "products", label: "StudyHub", href: "/courses", blurb: "Courses & resources" },
  { id: "h1", groupKey: "hubs", label: "Entertainment", href: "/entertainment", blurb: "Memes, clips & culture" },
  { id: "h2", groupKey: "hubs", label: "HeartBridge", href: "/heartbridge", blurb: "Advice & connections" },
  { id: "h3", groupKey: "hubs", label: "Hope Stories", href: "/hope", blurb: "Help & solidarity" },
  { id: "h4", groupKey: "hubs", label: "Wealth Builder", href: "/savings", blurb: "Money tools" },
  { id: "h5", groupKey: "hubs", label: "Advertise", href: "/advertise", blurb: "Reach readers" },
  { id: "k1", groupKey: "kitchen", label: "Recipe writer guidelines", href: "/page/recipe_guidelines", blurb: "What to write & how to submit" },
  { id: "k2", groupKey: "kitchen", label: "Earn with recipes", href: "/page/recipe_earnings", blurb: "How recipe chefs get paid" },
  { id: "j1", groupKey: "join", label: "Become an author", href: "/register/author", blurb: "Write for the press" },
  { id: "j2", groupKey: "join", label: "Author guidelines", href: "/page/author_guidelines", blurb: "Standards & pay" },
  { id: "j3", groupKey: "join", label: "Register as employer", href: "/register/employer", blurb: "Hire on CareerBridge" },
  { id: "co1", groupKey: "company", label: "About", href: "/about", blurb: "Our newsroom" },
  { id: "co2", groupKey: "company", label: "Contact", href: "/contact", blurb: "Reach the desk" },
  { id: "co3", groupKey: "company", label: "Help centre", href: "/help", blurb: "Support" },
  { id: "l1", groupKey: "legal", label: "Privacy", href: "/privacy" },
  { id: "l2", groupKey: "legal", label: "Terms", href: "/terms" },
  { id: "l3", groupKey: "legal", label: "Editorial standards", href: "/ethics" },
  { id: "l4", groupKey: "legal", label: "Copyright & DMCA", href: "/copyright" },
  { id: "l5", groupKey: "legal", label: "Hope · About", href: "/hope/about" },
  { id: "l6", groupKey: "legal", label: "Hope · Terms", href: "/hope/terms" },
  { id: "l7", groupKey: "legal", label: "Hope · Privacy", href: "/hope/privacy" },
  { id: "l8", groupKey: "legal", label: "Hope · Guidelines", href: "/hope/guidelines" },
];

function MePage() {
  const { user } = useCurrentUserState();
  const [links, setLinks] = useState<MeLink[]>(FALLBACK);

  useEffect(() => {
    let cancelled = false;
    void listMeDirectoryFn()
      .then((rows: any) => {
        if (cancelled || !Array.isArray(rows) || !rows.length) return;
        const mapped = rows.map((r: any) => ({
          id: String(r.id),
          groupKey: String(r.groupKey || r.group_key || "other"),
          label: String(r.label),
          href: String(r.href),
          blurb: r.blurb || r.description || undefined,
        }));
        // Always ensure kitchen shortcuts exist
        const hasKitchen = mapped.some((m: MeLink) => m.groupKey === "kitchen" || /recipe/i.test(m.href));
        if (!hasKitchen) {
          mapped.push(...FALLBACK.filter((f) => f.groupKey === "kitchen"));
        }
        setLinks(mapped);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const groups = useMemo(() => {
    const map = new Map<string, MeLink[]>();
    for (const l of links) {
      const k = l.groupKey || "other";
      if (!map.has(k)) map.set(k, []);
      map.get(k)!.push(l);
    }
    return map;
  }, [links]);

  const orderedKeys = [
    ...GROUP_ORDER.filter((k) => groups.has(k)),
    ...[...groups.keys()].filter((k) => !(GROUP_ORDER as readonly string[]).includes(k as any)),
  ];

  return (
    <SiteFrame>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        {/* Hero */}
        <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-rose-950 px-6 py-8 text-white shadow-xl sm:px-10 sm:py-10">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-rose-500/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 left-10 h-40 w-40 rounded-full bg-amber-400/10 blur-3xl" />
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-rose-200/90">Personal directory</p>
          <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight sm:text-4xl">Me</h1>
          <p className="mt-2 max-w-xl text-sm text-slate-300 sm:text-base">
            Everything you need across LedgerlinePress — products, recipes kitchen, hubs, and account tools — organised in one place.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {user ? (
              <Link
                to="/my-dashboard"
                className="inline-flex items-center rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 no-underline shadow-lg shadow-black/20 transition hover:bg-rose-50"
              >
                Open dashboard
              </Link>
            ) : (
              <>
                <AuthModalTrigger
                  mode="login"
                  className="inline-flex items-center rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 shadow-lg shadow-black/20"
                >
                  Sign in
                </AuthModalTrigger>
                <AuthModalTrigger
                  mode="register"
                  className="inline-flex items-center rounded-full border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur"
                >
                  Create account
                </AuthModalTrigger>
              </>
            )}
            <Link
              to="/recipes"
              className="inline-flex items-center rounded-full border border-amber-300/40 bg-amber-500/20 px-5 py-2.5 text-sm font-semibold text-amber-50 no-underline backdrop-blur hover:bg-amber-500/30"
            >
              ✿ Recipes kitchen
            </Link>
          </div>
        </header>

        {/* Groups */}
        <div className="mt-10 space-y-10">
          {orderedKeys.map((key) => {
            const meta = GROUP_META[key] || {
              label: key,
              hint: "",
              accent: "from-slate-800 to-slate-600",
              icon: "•",
            };
            const items = groups.get(key) || [];
            if (!items.length) return null;
            return (
              <section key={key} aria-labelledby={`me-${key}`}>
                <div className="mb-4 flex items-end justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={
                        "flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br text-sm text-white shadow-md " +
                        meta.accent
                      }
                      aria-hidden
                    >
                      {meta.icon}
                    </span>
                    <div>
                      <h2 id={`me-${key}`} className="font-serif text-xl font-bold tracking-tight text-slate-900">
                        {meta.label}
                      </h2>
                      {meta.hint ? <p className="text-xs text-slate-500">{meta.hint}</p> : null}
                    </div>
                  </div>
                  <span className="hidden text-[11px] font-semibold uppercase tracking-wider text-slate-400 sm:inline">
                    {items.length} links
                  </span>
                </div>
                <ul className="grid gap-2.5 sm:grid-cols-2">
                  {items.map((item) => (
                    <li key={item.id}>
                      <a
                        href={item.href}
                        className="group flex items-center gap-3 rounded-2xl border border-slate-200/90 bg-white px-4 py-3.5 no-underline shadow-sm transition hover:-translate-y-0.5 hover:border-rose-200 hover:shadow-md"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold text-slate-900 group-hover:text-rose-800">
                            {item.label}
                          </span>
                          {item.blurb ? (
                            <span className="mt-0.5 block text-xs text-slate-500 line-clamp-1">{item.blurb}</span>
                          ) : null}
                        </span>
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-50 text-slate-400 transition group-hover:bg-rose-50 group-hover:text-rose-700">
                          →
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </SiteFrame>
  );
}
