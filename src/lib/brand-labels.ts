/**
 * Professional product names for LedgerlinePress public UI.
 * Routes may keep stable paths; labels are what users see.
 */
export const BRAND = {
  press: "LedgerlinePress",
  site: "Ledgerline",
} as const;

export const SECTIONS = {
  careerBridge: {
    name: "CareerBridge",
    tagline: "Jobs & Opportunities",
    href: "/jobs",
    description: "Vacancies, internships, scholarships, and employer packages.",
  },
  sokoHub: {
    name: "SokoHub",
    tagline: "Buy, Sell & Advertise",
    href: "/classifieds",
    description: "Marketplace for goods and paid seller visibility.",
  },
  bizConnect: {
    name: "BizConnect",
    tagline: "Business Directory",
    href: "/directory",
    description: "Verified local businesses and service providers.",
  },
  studyHub: {
    name: "StudyHub",
    tagline: "Learning & Career Resources",
    href: "/courses",
    description: "Courses, notes, CV tools, and career training.",
  },
  eventsHub: {
    name: "EventsHub",
    tagline: "Events & Experiences",
    href: "/events",
    description: "Concerts, workshops, networking, and training.",
  },
  pulse: {
    name: "Pulse",
    tagline: "Polls, Quizzes & Opinion",
    href: "/quiz",
    description: "Daily quizzes, polls, and reader competitions.",
  },
  skillMarket: {
    name: "CV & career services",
    tagline: "Freelancers & Local Services",
    href: "/services/cv-builder",
    description: "Hire professionals and promote your services.",
  },
  heartBridge: {
    name: "HeartBridge",
    tagline: "Where Hearts Connect",
    href: "/heartbridge/home",
    description: "Advice, reconciliation, and serious connections.",
  },
  kenyaTools: {
    name: "Kenya Tools",
    tagline: "Calculators & Utilities",
    href: "/tools",
    description: "Salary, loan, and business calculators.",
  },
  promotions: {
    name: "Promotions Desk",
    tagline: "Creator & Business Promotions",
    href: "/promote",
    description: "Sponsored features and campaign packages.",
  },
  digitalStore: {
    name: "Resource Store",
    tagline: "Digital Downloads",
    href: "/courses",
    description: "Templates, guides, and downloadable products.",
  },
  community: {
    name: "Community",
    tagline: "Member discussions",
    href: "/community",
    description: "Member pages and conversations.",
  },
  hope: {
    name: "Hope Stories",
    tagline: "Real assistance & solidarity",
    href: "/hope",
    description: "Stories of help and survival.",
  },
  communityReporters: {
    name: "Community Reporters",
    tagline: "Local news from readers",
    href: "/reporters",
    description: "Submit local news, photos and verified updates. Approved contributors may earn rewards.",
  },
  openFeed: {
    name: "Open Feed",
    tagline: "Live status updates",
    href: "/open-feed",
    description: "Short public updates from the community.",
  },
  readerRewards: {
    name: "Reader Rewards",
    tagline: "Engage and earn",
    href: "/earn",
    description: "Rewards for reading and participation.",
  },
} as const;

/** Primary nav chips (professional labels only) */
export const PRIMARY_NAV = [
  { label: "For you", href: "/" },
  { label: "Community Reporters", href: "/reporters" },
  { label: "Open Feed", href: "/open-feed" },
  { label: SECTIONS.careerBridge.name, href: SECTIONS.careerBridge.href },
  { label: SECTIONS.sokoHub.name, href: SECTIONS.sokoHub.href },
  { label: SECTIONS.bizConnect.name, href: SECTIONS.bizConnect.href },
  { label: SECTIONS.studyHub.name, href: SECTIONS.studyHub.href },
  { label: SECTIONS.eventsHub.name, href: SECTIONS.eventsHub.href },
  { label: SECTIONS.pulse.name, href: SECTIONS.pulse.href },
  { label: SECTIONS.skillMarket.name, href: SECTIONS.skillMarket.href },
  { label: SECTIONS.heartBridge.name, href: SECTIONS.heartBridge.href },
  { label: "Advice Corner", href: "/heartbridge/home" },
  { label: SECTIONS.kenyaTools.name, href: SECTIONS.kenyaTools.href },
  { label: SECTIONS.hope.name, href: SECTIONS.hope.href },
  { label: "Report activity", href: "/report" },
] as const;

export const FOOTER_ACCOUNT_LINKS = [
  { label: "Earn", href: "/earn" },
  { label: "Become an author", href: "/become-author" },
  { label: "Author dashboard", href: "/author/dashboard" },
  { label: "Writing desk", href: "/desk" },
  { label: "Sign in", href: "/login" },
  { label: "Create account", href: "/join" },
] as const;

export const FOOTER_LEGAL_LINKS = [
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Editorial standards", href: "/ethics" },
  { label: "Copyright & DMCA", href: "/copyright" },
  { label: "Corrections", href: "/corrections" },
  { label: "Help", href: "/help" },
  { label: "Do not sell my info", href: "/do-not-sell" },
  { label: "Sitemap", href: "/sitemap" },
] as const;

export const FOOTER_PRODUCTS = [
  SECTIONS.careerBridge,
  SECTIONS.sokoHub,
  SECTIONS.bizConnect,
  SECTIONS.studyHub,
  SECTIONS.eventsHub,
  SECTIONS.pulse,
  SECTIONS.skillMarket,
  SECTIONS.heartBridge,
  SECTIONS.kenyaTools,
  SECTIONS.promotions,
] as const;
