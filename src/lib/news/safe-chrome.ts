import type { Chrome, Rates, PageData, HomeData, SectionData, StoryResponse } from "./types";
import { DEFAULT_CATEGORIES } from "./categories";

export const DEFAULT_RATES: Rates = {
  currency: "KES",
  post: 500,
  view: 1,
  like: 2,
  share: 5,
  comment: 3,
  referral: 50,
  payoutDay: 25,
  autoPayout: false,
  minPayout: 1000,
};

export const DEFAULT_CHROME: Chrome = {
  siteName: "LedgerlinePress",
  tagline: "Press. Community. Progress.",
  contactEmail: "advertising@ledgerlinepress.co.ke",
  contactPhone: "+254 786 600 200",
  showContactPhone: true,
  contactAddress: "Nairobi, Kenya",
  adsEnabled: false,
  adsenseClient: "",
  adSlotHome: "",
  adSlotStory: "",
  adSlotRail: "",
  adNetworks: [],
  logoUrl: "/logo.svg",
  showLogo: true,
  showSiteName: true,
  showTagline: true,
  rates: DEFAULT_RATES,
  minWords: 300,
  maxWords: 2500,
  allowVideos: true,
  autoApproveThreshold: 0,
  requirePhoneOtp: false,
  requireEmailVerify: false,
  categories: DEFAULT_CATEGORIES,
  socialLinks: [],
};

export function mergeChrome(partial?: Partial<Chrome> | null): Chrome {
  return {
    ...DEFAULT_CHROME,
    ...(partial || {}),
    rates: { ...DEFAULT_RATES, ...(partial?.rates || {}) },
    categories: partial?.categories?.length ? partial.categories : DEFAULT_CATEGORIES,
    socialLinks: partial?.socialLinks || [],
    adNetworks: partial?.adNetworks || [],
  };
}

export function emptyHome(chrome?: Chrome | null): HomeData {
  return {
    chrome: mergeChrome(chrome),
    today: new Date().toISOString().slice(0, 10),
    lead: null,
    stories: [],
    highlights: [],
    trending: [],
    forYou: [],
    sponsored: [],
  };
}

export function emptyStory(chrome?: Chrome | null): StoryResponse {
  return { chrome: mergeChrome(chrome), story: null, related: [] };
}

export function emptySection(category: string, chrome?: Chrome | null): SectionData {
  const c = mergeChrome(chrome);
  const label = c.categories.find((x) => x.slug === category)?.label || category;
  return { chrome: c, category, label, stories: [] };
}

const PAGE_BODIES: Record<string, { title: string; summary: string; body: string }> = {
  about: {
    title: "About the newsroom",
    summary: "Ledgerline is a newsroom that pays the people who report for it.",
    body: `LedgerlinePress is a Kenyan digital newsroom built for community reporting, football, politics, business and local stories.

We publish verified work from staff and approved community reporters. Writers earn from approved pieces and reader engagement under clear editorial rules.

Nairobi desk · East Africa · Diaspora`,
  },
  guide: {
    title: "Write for Ledgerline",
    summary: "How to pitch and publish with LedgerlinePress.",
    body: `Create an account, complete your profile, and apply to write from the desk.

Approved stories pay a set fee plus engagement rates. Follow editorial standards, attribute sources, and obtain consent when featuring private individuals.

Start at /become-author or /desk after you sign in.`,
  },
  corrections: {
    title: "Corrections",
    summary: "How we correct the record.",
    body: `If you spot an error, email the desk with the story link and the correction.

We publish corrections promptly and keep a transparent trail on the article when material facts change.`,
  },
  terms: {
    title: "Terms of Service",
    summary: "Terms of use for LedgerlinePress.",
    body: `By using LedgerlinePress you agree to lawful use of the platform, respect for other users, and our editorial and community guidelines.

Content you submit may be edited or declined. Payment terms for approved work are set by the newsroom and shown in your dashboard.`,
  },
  privacy: {
    title: "Privacy Policy",
    summary: "How we handle personal data.",
    body: `We collect account details, usage data and payment information needed to run the newsroom and pay contributors.

We do not sell personal data. Contact privacy@ledgerlinepress.co.ke for data requests.`,
  },
  contact: {
    title: "Contact",
    summary: "Reach the Ledgerline desk.",
    body: `Editorial & general: desk@ledgerlinepress.co.ke
Advertising: advertising@ledgerlinepress.co.ke
Phone: +254 786 600 200

Nairobi, Kenya`,
  },
  ethics: {
    title: "Editorial standards & ethics",
    summary: "Our reporting standards.",
    body: `Accuracy, fairness and independence guide every story.

We verify claims, label opinion and advertising, protect sources when required, and correct errors openly.`,
  },
  copyright: {
    title: "Copyright & takedown",
    summary: "Copyright policy.",
    body: `Content on LedgerlinePress is protected by copyright.

To request a takedown, email copyright@ledgerlinepress.co.ke with the URL and proof of ownership. We respond promptly to valid notices.`,
  },
  "media-kit": {
    title: "Media kit for advertisers",
    summary: "Advertise with LedgerlinePress.",
    body: `Reach engaged Kenyan readers across news, football, jobs and community sections.

Self-serve campaigns start at /advertise. For packages, email advertising@ledgerlinepress.co.ke.`,
  },
  help: {
    title: "Help & support",
    summary: "Get help using LedgerlinePress.",
    body: `Account issues: use /account or email support@ledgerlinepress.co.ke

Writers: see /guide and /desk
Community reporters: /reporters
Jobs: /jobs`,
  },
  savings: {
    title: "Fixed-term savings",
    summary: "Savings products on Ledgerline.",
    body: `Explore fixed-term savings tools and guides from the services desk. Availability depends on partner configuration in Admin.`,
  },
  join: {
    title: "Why join",
    summary: "Join LedgerlinePress.",
    body: `Create an account to comment, save stories, earn reader rewards, apply to write, and submit community reports.

Sign up at /join.`,
  },
};

export function fallbackPage(key: string, chrome?: Chrome | null): PageData {
  const meta = PAGE_BODIES[key] || {
    title: key.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    summary: "LedgerlinePress",
    body: "This page is available. Content will appear once configured in the admin CMS.",
  };
  return {
    key,
    title: meta.title,
    summary: meta.summary,
    body: meta.body,
    chrome: mergeChrome(chrome),
  };
}
