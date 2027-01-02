import type { SiteCategory } from "./categories";
import { DEFAULT_CATEGORIES } from "./categories";

/** Fallback only when admin has not configured sections. Prefer chrome.categories / getSiteCategories(). */
export const CATEGORIES: SiteCategory[] = DEFAULT_CATEGORIES;

export type CategorySlug = string;
export const DESK_ID = "newsroom-desk";

export type Rates = {
  currency: string;
  post: number;
  view: number;
  like: number;
  share: number;
  comment: number;
  referral: number;
  payoutDay: number;
  autoPayout: boolean;
  minPayout: number;
  /** Max new author submissions per day; 0 = unlimited. Staff unlimited. */
  authorDailyArticleLimit?: number;
  /** When false, hide the earnings rates table on the author dashboard. */
  showAuthorRatesTable?: boolean;
};

export type AdNetwork = {
  id: string;
  name: string;
  type: "script" | "zone" | "adsense";
  script: string;
  enabled: boolean;
  placement: "head" | "between_posts" | "high_views" | "sidebar" | "story_bottom" | "rail";
};

export type Chrome = {
  siteName: string;
  tagline: string;
  contactEmail: string;
  contactPhone: string;
  /** When false, hide phone even if set. */
  showContactPhone?: boolean;
  contactAddress: string;
  adsEnabled: boolean;
  adsenseClient: string;
  adSlotHome: string;
  adSlotStory: string;
  adSlotRail: string;
  adNetworks: AdNetwork[];
  logoUrl: string;
  /** Header: show logo image */
  showLogo: boolean;
  /** Header: show site name under/beside logo */
  showSiteName: boolean;
  /** Header: show tagline under the name */
  showTagline: boolean;
  rates: Rates;
  minWords: number;
  maxWords: number;
  allowVideos: boolean;
  autoApproveThreshold: number;
  requirePhoneOtp: boolean;
  requireEmailVerify: boolean;
  /** Admin-managed sections (nav + story categories). */
  categories: SiteCategory[];
  /** Admin-managed social / community links (footer). */
  socialLinks: { id: string; name: string; url: string; icon: string }[];
};

export type StoryCard = {
  id: string;
  title: string;
  slug: string;
  dek: string;
  category: string;
  monetized: boolean;
  views: number;
  shares: number;
  likes: number;
  comments: number;
  publishedOn: string;
  authorId?: string;
  authorAvatar?: string;
  authorName: string;
  authorHandle: string;
  minutes: number;
  featured: boolean;
  status: string;
  highlight?: boolean;
  originalityScore?: number;
  qualityScore?: number;
  hasVideo?: boolean;
  relativeTime?: string;
  /** First photo / share image for cards — selected in CARD_SQL for home & lists */
  imageUrl?: string;
  photos?: string[];
  isPremium?: boolean;
  sponsored?: boolean;
  tier?: string;
};

export type CommentItem = {
  id: string;
  body: string;
  parentId: string;
  authorName: string;
  authorHandle: string;
  createdOn: string;
  status: string;
};

export type StoryDetail = StoryCard & {
  body: string;
  jsonLd: string;
  canonical: string;
  commentList: CommentItem[];
  videoUrl?: string;
  qualityReport?: string;
  seoTitle?: string;
  seoDescription?: string;
  isPremium?: boolean;
  premiumLocked?: boolean;
  correctionNote?: string;
  photos?: string[];
  sources?: unknown[];
  tagsList?: string[];
  postFormat?: string;
  recipe?: {
    prepTimeMin: number;
    cookTimeMin: number;
    totalTimeMin: number;
    servings: number;
    difficulty: string;
    cuisine: string;
    course: string;
    calories: number;
    ingredients: string[];
    steps: string[];
    tips: string;
    nutritionNote: string;
  } | null;
};

export type HomeData = {
  chrome: Chrome;
  today: string;
  lead: StoryCard | null;
  stories: StoryCard[];
  highlights: StoryCard[];
  trending: StoryCard[];
  forYou: StoryCard[];
  sponsored?: SponsoredAd[];
};

export type SectionData = {
  chrome: Chrome;
  category: string;
  label: string;
  stories: StoryCard[];
};

export type WriterData = {
  chrome: Chrome;
  name: string;
  handle: string;
  bio: string;
  avatarUrl?: string;
  stories: StoryCard[];
};

export type SearchData = {
  chrome: Chrome;
  query: string;
  stories: StoryCard[];
};

export type StoryResponse = {
  chrome: Chrome;
  story: StoryDetail | null;
  related: StoryCard[];
};

export type PageData = {
  key: string;
  title: string;
  body: string;
  summary: string;
  chrome: Chrome;
};

export type PaymentMethodKey = "mpesa" | "bank" | "paypal" | "usdt" | "other";

export type PaymentDetails = {
  method: PaymentMethodKey;
  accountName: string;
  bankName: string;
  accountNumber: string;
  branch: string;
  phone: string;
  paypalEmail: string;
  /** Optional extra field (e.g. USDT wallet, other notes) */
  extra?: string;
};

export type Profile = {
  userId: string;
  displayName: string;
  handle: string;
  bio: string;
  role: string;
  status: string;
  referralCode: string;
  applicationStatus: string;
  applicationNote: string;
  paymentMethod: string;
  payment: PaymentDetails | null;
  phone: string;
  phoneVerified: boolean;
  countryCode: string;
  countryName: string;
  paymentUpdatedAt: string | null;
  canEditPayment: boolean;
  /** Specialist: category slugs they may publish in (empty = all). */
  categoryAllowlist: string[];
  allowedEditors: string[];
  reviewMode: string;
  canAppearFront: boolean;
  earningsDisabled: boolean;
  specialtyLabel: string;
};

export type LedgerRow = {
  id: string;
  kind: string;
  amount: number;
  note: string;
  createdOn: string;
  storyTitle: string;
  status?: string;
  reversed?: boolean;
};

export type PayoutRow = {
  id: string;
  amount: number;
  method: string;
  status: string;
  period: string;
  detail: string;
  createdOn: string;
};

export type DeskStory = StoryCard & {
  body: string;
  editorNote: string;
  earned: number;
  originalityScore: number;
  qualityScore: number;
  status?: string;
  updatedOn?: string;
  wordCount?: number;
  qualityReport?: string;
  hasVideo: boolean;
  videoUrl?: string;
  autoApproved?: boolean;
  isPolitics?: boolean;
};

export type PersonRow = {
  userId: string;
  displayName: string;
  handle: string;
  email: string;
  role: string;
  status: string;
  applicationStatus: string;
  applicationNote: string;
  joinedOn: string;
  phone: string;
};

export type InviteRow = {
  code: string;
  role: string;
  used: boolean;
  createdOn: string;
};

export type AuditRow = {
  id: string;
  action: string;
  target: string;
  detail: string;
  createdOn: string;
  actor: string;
};

export type SubscriberRow = {
  id: string;
  email: string;
  name: string;
  status: string;
  createdOn: string;
};

export type ModerationRow = {
  id: string;
  body: string;
  status: string;
  storyTitle: string;
  authorName: string;
  createdOn: string;
};

export type ReplyThread = {
  id: string;
  body: string;
  storyTitle: string;
  storySlug: string;
  authorName: string;
  createdOn: string;
};

export type SponsoredAd = {
  id: string;
  organization: string;
  title: string;
  body: string;
  imageUrl: string;
  targetUrl: string;
  placement: string;
  status: string;
  amountCents: number;
  startsAt: string | null;
  endsAt: string | null;
};

export type Partner = {
  id: string;
  name: string;
  website: string;
  feedUrl: string;
  attribution: string;
  enabled: boolean;
  lastPulledAt: string | null;
};

export type QualityIssue = {
  type: "spelling" | "wordcount" | "banned" | "plagiarism" | "freshness" | "incitement" | "other";
  message: string;
  severity: "error" | "warning" | "info";
  highlight?: string;
};

export type QualityReport = {
  wordCount?: number;
  originalityScore: number;
  qualityScore: number;
  issues: QualityIssue[];
  passed: boolean;
  autoApproveEligible: boolean;
};


export type EarningKind = {
  kind: string;
  amount: number;
  count: number;
};

export type PayableBlock = "" | "site" | "writer" | "earnings" | "details" | "minimum";

export type Payable = {
  userId: string;
  name: string;
  balance: number;
  method: string;
  destination: string;
  eligible: boolean;
  blockCode: PayableBlock;
  reason: string;
};

export type MessageRow = {
  id: string;
  name: string;
  email: string;
  body: string;
  createdOn: string;
};

export type Result = { ok: true; message: string } | { ok: false; error: string };

export type DeskData = {
  chrome: Chrome;
  profile: Profile;
  balance: number;
  earned: number;
  paid: number;
  pending?: number;
  pendingUntil?: string;
  blocked: boolean;
  breakdown: EarningKind[];
  threads: ReplyThread[];
  referrals: { name: string; handle: string; joinedOn: string }[];
  referralEarned: number;
  pages: {
    siteName: string;
    tagline: string;
    contactEmail: string;
    contactPhone: string;
    contactAddress: string;
    about: string;
    guide: string;
    corrections: string;
    terms: string;
    privacy: string;
    logoUrl: string;
    showLogo: boolean;
    showSiteName: boolean;
    showTagline: boolean;
  };
  queue: DeskStory[];
  stories: DeskStory[];
  ledger: LedgerRow[];
  payouts: PayoutRow[];
  payroll: PayoutRow[];
  payables: Payable[];
  messages: MessageRow[];
  people: PersonRow[];
  invites: InviteRow[];
  audit: AuditRow[];
  subscribers: SubscriberRow[];
  moderation: ModerationRow[];
  replies?: ReplyThread[];
  sponsored?: SponsoredAd[];
  partners?: Partner[];
  settings?: AdminSettings;
};

export type AdminSettings = {
  authorsCanPostJobs?: boolean;
  siteName: string;
  tagline: string;
  contactEmail: string;
  contactPhone: string;
  /** When false, hide phone even if set. */
  showContactPhone?: boolean;
  contactAddress: string;
  about: string;
  guide: string;
  corrections: string;
  terms: string;
  privacy: string;
  logoUrl: string;
  rates: Rates;
  adsEnabled: boolean;
  adsenseClient: string;
  adSlotHome: string;
  adSlotStory: string;
  adSlotRail: string;
  adNetworks: AdNetwork[];
  minWords: number;
  maxWords: number;
  allowVideos: boolean;
  autoApproveThreshold: number;
  bannedWords: string;
  politicsFreshHours: number;
  paymentEditDays: string;
  paymentEditOncePerMonth: boolean;
  requirePhoneOtp: boolean;
  requireEmailVerify: boolean;
  mpesaEnabled: boolean;
  mpesaEnv: string;
  mpesaShortcode: string;
  paypalEnabled: boolean;
  paypalMode: string;
  plagiarismProvider: string;
  rotationEnabled: boolean;
  rotationMinutes: number;
};
