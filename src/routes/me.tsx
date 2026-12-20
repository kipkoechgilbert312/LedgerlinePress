/**
 * Me — section links only. Instant shell, then soft-refresh from CMS.
 * No route loader. No contact form. No long directory blocks.
 */
import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { AuthModalTrigger } from "@/components/auth-modal";
import { btnClass } from "@/components/ui";
import { HomeDiscoverGrid } from "@/components/home-discovery";
import { listMeDirectoryFn } from "@/lib/news/api-functions";

export const Route = createFileRoute("/me")({
  head: () => ({
    meta: [
      { title: "Me · LedgerlinePress" },
      { name: "description", content: "Products, hubs, join, company and legal links." },
    ],
  }),
  component: MePage,
});

type MeLink = { id: string; groupKey: string; label: string; href: string };

const GROUP_ORDER = ["community", "products", "hubs", "join", "company", "legal"] as const;
const GROUP_LABELS: Record<string, string> = {
  community: "Community reporting",
  products: "Products & careers",
  hubs: "Hubs & services",
  join: "Join & contribute",
  company: "Company",
  legal: "Legal",
};

/** Instant fallback so Me paints immediately; replaced when CMS responds. */
const FALLBACK: MeLink[] = [
  { id: "f1", groupKey: "community", label: "Community Reporter", href: "/reporters/join" },
  { id: "f2", groupKey: "community", label: "Reporter updates", href: "/reporters" },
  { id: "f3", groupKey: "products", label: "CareerBridge Jobs", href: "/jobs" },
  { id: "f5", groupKey: "products", label: "EventsHub", href: "/eventshub" },
  { id: "f6", groupKey: "products", label: "BizConnect", href: "/directory" },
  { id: "f7", groupKey: "products", label: "StudyHub", href: "/courses" },
  { id: "f8", groupKey: "hubs", label: "Entertainment", href: "/entertainment" },
  { id: "f10", groupKey: "hubs", label: "Hope Stories", href: "/hope" },
  { id: "f11", groupKey: "hubs", label: "Wealth Builder", href: "/savings" },
  { id: "f12", groupKey: "hubs", label: "Advertise", href: "/advertise" },
  { id: "f13", groupKey: "join", label: "Become an author", href: "/register/author" },
  { id: "f14", groupKey: "join", label: "Author guidelines", href: "/page/author_guidelines" },
  { id: "f15", groupKey: "join", label: "Register as employer", href: "/register/employer" },
  { id: "f15b", groupKey: "join", label: "Affiliate programme", href: "/affiliate" },
  { id: "f16", groupKey: "company", label: "About", href: "/about" },

  { id: "f17", groupKey: "company", label: "Contact", href: "/contact" },
  { id: "f18", groupKey: "legal", label: "Privacy", href: "/privacy" },
  { id: "f19", groupKey: "legal", label: "Terms", href: "/terms" },
];

function MePage() {
  const { user } = useCurrentUserState();
  const [links, setLinks] = useState<MeLink[]>(FALLBACK);

  useEffect(() => {
    let cancelled = false;
    void listMeDirectoryFn()
      .then((rows: any) => {
        if (cancelled || !Array.isArray(rows) || !rows.length) return;
        setLinks(
          rows.map((r: any) => ({
            id: String(r.id),
            groupKey: String(r.groupKey || r.group_key || "other"),
            label: String(r.label),
            href: String(r.href),
          })),
        );
      })
      .catch(() => {
        /* keep fallback */
      });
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
    ...[...groups.keys()].filter((k) => !(GROUP_ORDER as readonly string[]).includes(k)),
  ];

  return (
    <SiteFrame>
      <div className="mx-auto max-w-lg px-4 py-8 sm:px-6">
        <h1 className="font-serif text-3xl text-ink">Me</h1>
        <p className="mt-1 text-sm text-mute">Your shortcuts across LedgerlinePress.</p>

        <div className="mt-5 flex flex-wrap gap-2">
          {user ? (
            <>
              <Link to="/my-dashboard" className={btnClass + " bg-claret text-sm text-white no-underline"}>
                Dashboard
              </Link>
              <Link to="/my-events" className={btnClass + " text-sm no-underline"}>My events</Link>
            </>
          ) : (
            <>
              <AuthModalTrigger mode="login" className={btnClass + " bg-claret text-sm text-white"}>
                Sign in
              </AuthModalTrigger>
              <AuthModalTrigger mode="register" className={btnClass + " text-sm"}>
                Create account
              </AuthModalTrigger>
            </>
          )}
        </div>

        {!user ? (
          <div className="mt-4 rounded-2xl border border-line bg-card p-4 text-sm">
            <p className="font-semibold text-ink">Affiliate programme</p>
            <p className="mt-1 text-mute">Affiliates have their own account, separate from reader, author and other services.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link to="/login/affiliate" className={btnClass + " text-sm"}>Affiliate sign in</Link>
              <Link to="/register/affiliate" className={btnClass + " text-sm"}>Register as affiliate</Link>
            </div>
          </div>
        ) : null}

        <div className="mt-8 space-y-8">
          {orderedKeys.map((key) => (
            <section key={key}>
              <h2 className="text-xs font-bold uppercase tracking-wider text-mute">
                {GROUP_LABELS[key] || key}
              </h2>
              <ul className="mt-2 divide-y divide-line rounded-2xl border border-line bg-card">
                {(groups.get(key) || []).map((item) => (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      className="flex items-center justify-between px-4 py-3 text-sm font-medium text-ink no-underline hover:bg-slate-50"
                    >
                      <span>{item.label}</span>
                      <span className="text-mute">›</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
      <HomeDiscoverGrid />
    </SiteFrame>
  );
}
