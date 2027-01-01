/**
 * Me directory — all labels, summaries and hrefs from me_directory_links (DB).
 * Long-form guides from site_pages CMS. UI never hardcodes programme text.
 */
import { getDb } from "@/lib/db";
import { getCmsPage, seedCmsPages } from "@/lib/news/cms-pages";
import { getRegistrationGates } from "./registration-gates.server";

/** Sign-up pages and the registration gate that controls each one. Sign-in links are never hidden. */
const REGISTER_GATE_BY_PATH: Record<string, string> = {
  "/register/reader": "reader",
  "/register/author": "author",
  "/register/employer": "employer",
  "/register/reporter": "reporter",
  "/register/hope": "hope",
  "/register/heartbridge": "heartbridge",
  "/register/soko": "soko",
  "/register/business": "business",
  "/register/seeker": "seeker",
  "/register/open-feed": "openfeed",
  "/register/savings": "wealth",
  "/register/advertiser": "advertiser",
  "/register/community": "community",
  "/register/entertainment": "entertainment",
  "/register/events": "events",
};

/** Bumped when DEFAULT_LINKS changes, so defaults are re-added once without restoring links an admin deleted. */
const SEED_VERSION = "2";

async function q<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  const db = await getDb();
  const r = await db.query(sql, params);
  return (r?.rows ?? r ?? []) as T[];
}

export type MeLink = {
  id: string;
  groupKey: string;
  label: string;
  href: string;
  summary: string;
  pageSlug: string;
  sortOrder: number;
  enabled: boolean;
};

/** Seed only when table empty (or force). Admin edits rows afterwards. */
const DEFAULT_LINKS: Omit<MeLink, "id">[] = [
  {
    groupKey: "company",
    label: "Advertise with us",
    href: "/advertise",
    summary: "Reach LedgerlinePress readers.",
    pageSlug: "advertise_with_us",
    sortOrder: 5,
    enabled: true,
  },
  {
    groupKey: "community",
    label: "Community Reporter programme",
    href: "/reporters/join",
    summary:
      "Learn how LedgerlinePress community journalism works: registration, verification, what to report, safety, consent, editorial review, and how rewards work when the desk enables them. Open the full handbook for standards aligned with accurate, original local reporting.",
    pageSlug: "community_reporter_guide",
    sortOrder: 10,
    enabled: true,
  },
  {
    groupKey: "community",
    label: "Reporter updates feed",
    href: "/reporters",
    summary:
      "Published field updates from community reporters only. Use the programme page to register; this feed is for reading local reports with photos and engagement.",
    pageSlug: "community_reporter_guide",
    sortOrder: 20,
    enabled: true,
  },
  {
    groupKey: "products",
    label: "CareerBridge Jobs",
    href: "/jobs",
    summary:
      "Browse roles from organisations on CareerBridge. Employers register and verify separately. Never pay anyone for a shortlist or interview — report fee scams to the desk via Contact on Me.",
    pageSlug: "careers_internal",
    sortOrder: 10,
    enabled: true,
  },
  {
    groupKey: "products",
    label: "Companies directory",
    href: "/companies",
    summary:
      "Explore verified employer profiles linked to CareerBridge. Company pages and verification rules are maintained by administrators and participating employers.",
    pageSlug: "careers_internal",
    sortOrder: 15,
    enabled: true,
  },
  {
    groupKey: "products",
    label: "Career Resources",
    href: "/career-resources",
    summary:
      "CV tools, interview guides and professional development links curated in the admin Career Resources library. Items appear only when staff publish them.",
    pageSlug: "career_resources_guide",
    sortOrder: 20,
    enabled: true,
  },
  {
    groupKey: "products",
    label: "Careers at LedgerlinePress",
    href: "/careers",
    summary:
      "Open roles on the LedgerlinePress team (distinct from the public jobs board). Read the role description carefully and apply only through official forms — never through payment requests.",
    pageSlug: "careers_internal",
    sortOrder: 30,
    enabled: true,
  },
  {
    groupKey: "products",
    label: "For employers",
    href: "/employer/dashboard",
    summary:
      "Employer studio for company profile, job posts, applicants and career content. Requires a CareerBridge employer account. Verification and paid packages follow desk settings.",
    pageSlug: "employer_guide",
    sortOrder: 35,
    enabled: true,
  },
  {
    groupKey: "products",
    label: "SokoHub marketplace",
    href: "/classifieds",
    summary:
      "Buy and sell locally. Sellers post listings with honest prices and media rights. Featured boosts and packages are optional products configured by administrators; prohibited goods are not allowed.",
    pageSlug: "sokohub_guide",
    sortOrder: 40,
    enabled: true,
  },
  {
    groupKey: "products",
    label: "EventsHub",
    href: "/eventshub",
    summary:
      "Learn how EventsHub works, register as an organizer, and manage listings. Public discovery stays on Events in the top nav. Discover workshops, concerts, networking and community events. Organisers publish complete date, venue and description details; misleading events may be removed after review.",
    pageSlug: "eventshub_guide",
    sortOrder: 50,
    enabled: true,
  },
  {
    groupKey: "products",
    label: "CV builder",
    href: "/services/cv-builder",
    summary:
      "Build or refine a CV for CareerBridge applications. Availability and any premium options are controlled by administrators — not a guarantee of employment.",
    pageSlug: "cv_builder_guide",
    sortOrder: 55,
    enabled: true,
  },
  {
    groupKey: "products",
    label: "StudyHub courses",
    href: "/courses",
    summary:
      "Courses and learning paths listed by the desk. Certificates, exams and pricing follow StudyHub settings managed by administrators.",
    pageSlug: "studyhub_guide",
    sortOrder: 60,
    enabled: true,
  },
  {
    groupKey: "products",
    label: "BizConnect directory",
    href: "/directory",
    summary:
      "Find and list local businesses. Submissions may require desk review before public display. Verified badges are granted only after checks defined by administrators.",
    pageSlug: "bizconnect_guide",
    sortOrder: 70,
    enabled: true,
  },
  {
    groupKey: "hubs",
    label: "Entertainment",
    href: "/entertainment",
    summary:
      "Memes, comedy and viral posts from creators. Upload and earnings live in Creator Studio when enabled. Content must be original or rights-cleared and must not violate house or advertising policies.",
    pageSlug: "entertainment_guide",
    sortOrder: 10,
    enabled: true,
  },
  {
    groupKey: "hubs",
    label: "HeartBridge",
    href: "/heartbridge",
    summary:
      "Relationship advice, reconciliation stories and optional introductions. Privacy controls protect sensitive profile fields; harassment and non-consensual sharing are prohibited.",
    pageSlug: "heartbridge_guide",
    sortOrder: 20,
    enabled: true,
  },
  {
    groupKey: "hubs",
    label: "Hope Stories",
    href: "/hope",
    summary:
      "Inspirational journeys and community impact stories with consent and dignity requirements. Fundraising (if any) is separate from contributor earnings and must not exploit trauma.",
    pageSlug: "hope_guide",
    sortOrder: 30,
    enabled: true,
  },
  {
    groupKey: "hubs",
    label: "Wealth Builder",
    href: "/savings",
    summary:
      "Fixed-term products with rates, durations and limits set by administrators. Read each product sheet before depositing. Not a bank guarantee unless a product explicitly states otherwise.",
    pageSlug: "wealth_guide",
    sortOrder: 40,
    enabled: true,
  },
  {
    groupKey: "hubs",
    label: "Earn / Rewards",
    href: "/earn",
    summary:
      "Reader rewards for eligible actions when the desk turns programmes on. Not a salary; subject to anti-fraud rules, minimum withdrawal thresholds and verification.",
    pageSlug: "earn_guide",
    sortOrder: 50,
    enabled: true,
  },
  {
    groupKey: "hubs",
    label: "Advertise",
    href: "/advertise",
    summary:
      "Self-serve ad placements across LedgerlinePress. Creatives must be honest and policy-safe; prices, dates and payment methods are admin-configured. Campaigns run after successful payment or desk approval.",
    pageSlug: "advertise_guide",
    sortOrder: 60,
    enabled: true,
  },
  {
    groupKey: "community",
    label: "Report activity",
    href: "/report",
    summary: "Report scams, impersonation, harassment or copied content. No account needed.",
    pageSlug: "report_activity",
    sortOrder: 40,
    enabled: true,
  },
  {
    groupKey: "kitchen",
    label: "Recipe writer guidelines",
    href: "/page/recipe_guidelines",
    summary:
      "What to write, how to write a clear recipe, photo rules, categories and the review flow. Managed by LedgerlinePress admins.",
    pageSlug: "recipe_guidelines",
    sortOrder: 10,
    enabled: true,
  },
  {
    groupKey: "kitchen",
    label: "Earn with recipes",
    href: "/page/recipe_earnings",
    summary: "How recipe chefs earn from approved recipes: views, likes and shares. Managed by LedgerlinePress admins.",
    pageSlug: "recipe_earnings",
    sortOrder: 20,
    enabled: true,
  },
  {
    groupKey: "join",
    label: "Become an author",
    href: "/register/author",
    summary:
      "Create an author service account, complete profile and verification steps, then submit work for editorial review. Publication is never automatic.",
    pageSlug: "become_author",
    sortOrder: 10,
    enabled: true,
  },
  {
    groupKey: "join",
    label: "Author guidelines",
    href: "/page/author_guidelines",
    summary:
      "Detailed standards for high-quality journalism: originality, accuracy, sourcing, structure, media rights, ethics, AdSense-safe practices (no invalid traffic incentives), and the review workflow.",
    pageSlug: "author_guidelines",
    sortOrder: 15,
    enabled: true,
  },
  {
    groupKey: "join",
    label: "Author sign in",
    href: "/login/author",
    summary: "Sign in to the author studio with your author service account credentials.",
    pageSlug: "become_author",
    sortOrder: 20,
    enabled: true,
  },
  {
    groupKey: "join",
    label: "Register as employer",
    href: "/register/employer",
    summary: "Create an employer account to post vacancies, manage applicants and build a company presence on CareerBridge.",
    pageSlug: "employer_guide",
    sortOrder: 30,
    enabled: true,
  },
  {
    groupKey: "join",
    label: "Employer sign in",
    href: "/login/employer",
    summary: "Access the employer studio for jobs and applicants.",
    pageSlug: "employer_guide",
    sortOrder: 35,
    enabled: true,
  },
  {
    groupKey: "join",
    label: "Entertainment creator studio",
    href: "/entertainment/dashboard",
    summary: "Upload memes and videos, track engagement and manage payouts when creator earnings are enabled by admin.",
    pageSlug: "entertainment_guide",
    sortOrder: 40,
    enabled: true,
  },
  {
    groupKey: "join",
    label: "Join HeartBridge",
    href: "/register/heartbridge",
    summary: "Register a HeartBridge account to post advice or introductions under community standards and privacy controls.",
    pageSlug: "heartbridge_guide",
    sortOrder: 50,
    enabled: true,
  },
  {
    groupKey: "join",
    label: "Create account",
    href: "/join",
    summary: "Start a LedgerlinePress account and choose the service pathway you need (reader, author, employer, and more).",
    pageSlug: "me_directory_intro",
    sortOrder: 60,
    enabled: true,
  },
  {
    groupKey: "join",
    label: "Sign in",
    href: "/login",
    summary: "Sign in to the service account you registered. Accounts are service-scoped and do not automatically cross into other products.",
    pageSlug: "me_directory_intro",
    sortOrder: 70,
    enabled: true,
  },
  {
    groupKey: "company",
    label: "About LedgerlinePress",
    href: "/about",
    summary:
      "Who we are, what we publish, and how the newsroom and product hubs fit together. Essential context for readers, partners and advertisers.",
    pageSlug: "about",
    sortOrder: 10,
    enabled: true,
  },
  {
    groupKey: "company",
    label: "Contact",
    href: "/contact",
    summary: "Reach the desk about editorial, product, privacy or partnership questions. Prefer the contact form on Me for general enquiries.",
    pageSlug: "contact",
    sortOrder: 20,
    enabled: true,
  },
  {
    groupKey: "company",
    label: "Help centre",
    href: "/help",
    summary: "Practical help topics for accounts, publishing, payments and safety. Content is maintained in the CMS.",
    pageSlug: "help",
    sortOrder: 30,
    enabled: true,
  },
  {
    groupKey: "company",
    label: "Corrections",
    href: "/corrections",
    summary: "How we correct the record when we get something wrong — transparency for readers and sources.",
    pageSlug: "corrections",
    sortOrder: 40,
    enabled: true,
  },
  {
    groupKey: "company",
    label: "Ethics",
    href: "/ethics",
    summary: "Newsroom ethics: independence, conflicts, anonymous sources, and treatment of vulnerable people.",
    pageSlug: "ethics",
    sortOrder: 50,
    enabled: true,
  },
  {
    groupKey: "legal",
    label: "Privacy policy",
    href: "/privacy",
    summary:
      "How we collect and use data, cookies, device information and advertising technologies (including Google services when enabled), and the choices available to you — written for transparency expected by major ad platforms.",
    pageSlug: "privacy",
    sortOrder: 10,
    enabled: true,
  },
  {
    groupKey: "legal",
    label: "Terms of use",
    href: "/terms",
    summary: "Rules for using LedgerlinePress, accounts, user content, prohibited behaviour and limitation of liability.",
    pageSlug: "terms",
    sortOrder: 20,
    enabled: true,
  },
  {
    groupKey: "legal",
    label: "Cookie policy",
    href: "/page/cookies",
    summary:
      "What cookies and similar technologies we use for sign-in, preferences, analytics and advertising, and how you can control them in your browser or consent tools where offered.",
    pageSlug: "cookies",
    sortOrder: 30,
    enabled: true,
  },
  {
    groupKey: "legal",
    label: "Copyright",
    href: "/copyright",
    summary: "Ownership of site content, contributor licences, and how to report alleged infringement.",
    pageSlug: "copyright",
    sortOrder: 40,
    enabled: true,
  },
];

export async function ensureMeDirectoryTable() {
  await q(`
    create table if not exists me_directory_links (
      id text primary key,
      group_key text not null,
      label text not null,
      href text not null,
      summary text not null default '',
      page_slug text not null default '',
      sort_order int not null default 0,
      enabled boolean not null default true,
      updated_at timestamptz not null default now()
    )`);
  await q(`create index if not exists idx_me_dir_group on me_directory_links(group_key, sort_order)`);
  await q(`create table if not exists me_directory_meta (k text primary key, v text not null default '')`);
}

async function markSeeded() {
  await q(
    `insert into me_directory_meta (k, v) values ('seed_version', $1)
     on conflict (k) do update set v = excluded.v`,
    [SEED_VERSION],
  );
}

export async function seedMeDirectory(force = false) {
  await ensureMeDirectoryTable();
  try {
    // Never force-reset CMS pages here: admin edits must survive every /me load.
    await seedCmsPages(false);
  } catch {
    try {
      await seedCmsPages(false);
    } catch {
      /* */
    }
  }
  const existing = await q(`select count(*)::int as c from me_directory_links`);
  const c = Number(existing[0]?.c || 0);
  if (c > 0 && !force) {
    const done = await q(`select v from me_directory_meta where k = 'seed_version'`);
    // Already seeded for this version: leave the admin's list exactly as saved, including deleted links.
    if (String(done[0]?.v || "") === SEED_VERSION) return { seeded: false, count: c, refreshed: false };
    // First run for this version: add missing default links; never overwrite admin edits
    for (const row of DEFAULT_LINKS) {
      const id = `me_${row.groupKey}_${row.sortOrder}_${row.pageSlug}`.slice(0, 80);
      await q(
        `insert into me_directory_links (id, group_key, label, href, summary, page_slug, sort_order, enabled)
         values ($1,$2,$3,$4,$5,$6,$7,$8)
         on conflict (id) do nothing`,
        [id, row.groupKey, row.label, row.href, row.summary, row.pageSlug, row.sortOrder, row.enabled],
      );
    }
    await markSeeded();
    return { seeded: false, count: c, refreshed: true };
  }
  if (force) await q(`delete from me_directory_links`);
  for (const row of DEFAULT_LINKS) {
    const id = `me_${row.groupKey}_${row.sortOrder}_${row.pageSlug}`.slice(0, 80);
    await q(
      `insert into me_directory_links (id, group_key, label, href, summary, page_slug, sort_order, enabled)
       values ($1,$2,$3,$4,$5,$6,$7,$8)
       on conflict (id) do update set
         label=excluded.label, href=excluded.href, summary=excluded.summary,
         page_slug=excluded.page_slug, sort_order=excluded.sort_order, enabled=excluded.enabled, updated_at=now()`,
      [id, row.groupKey, row.label, row.href, row.summary, row.pageSlug, row.sortOrder, row.enabled],
    );
  }
  await markSeeded();
  return { seeded: true, count: DEFAULT_LINKS.length };
}

export async function listMeDirectory() {
  await seedMeDirectory(false);
  const rows = await q(
    `select id, group_key, label, href, summary, page_slug, sort_order, enabled
     from me_directory_links where enabled = true
     order by group_key, sort_order, label`,
  );
  // Hide sign-up links for account types whose registration is closed.
  const gates = await getRegistrationGates().catch(() => ({} as Record<string, boolean>));
  return rows
    .filter((r: any) => {
      const gate = REGISTER_GATE_BY_PATH[String(r.href)];
      return !(gate && gates[gate] === false);
    })
    .map((r: any) => ({
      id: String(r.id),
      groupKey: String(r.group_key),
      label: String(r.label),
      href: String(r.href),
      summary: String(r.summary || ""),
      pageSlug: String(r.page_slug || ""),
      sortOrder: Number(r.sort_order) || 0,
      enabled: r.enabled !== false,
    })) as MeLink[];
}

export async function getMePageDetail(slug: string) {
  return getCmsPage(slug);
}

export async function adminListMeDirectory() {
  await ensureMeDirectoryTable();
  return q(`select * from me_directory_links order by group_key, sort_order`);
}

export async function adminSaveMeLink(input: {
  id?: string;
  groupKey: string;
  label: string;
  href: string;
  summary?: string;
  pageSlug?: string;
  sortOrder?: number;
  enabled?: boolean;
}) {
  await ensureMeDirectoryTable();
  const id = (input.id || `me_${Date.now()}`).slice(0, 80);
  await q(
    `insert into me_directory_links (id, group_key, label, href, summary, page_slug, sort_order, enabled, updated_at)
     values ($1,$2,$3,$4,$5,$6,$7,$8, now())
     on conflict (id) do update set
       group_key=excluded.group_key, label=excluded.label, href=excluded.href,
       summary=excluded.summary, page_slug=excluded.page_slug, sort_order=excluded.sort_order,
       enabled=excluded.enabled, updated_at=now()`,
    [
      id,
      input.groupKey,
      input.label,
      input.href,
      input.summary || "",
      input.pageSlug || "",
      input.sortOrder ?? 0,
      input.enabled !== false,
    ],
  );
  return { id };
}
