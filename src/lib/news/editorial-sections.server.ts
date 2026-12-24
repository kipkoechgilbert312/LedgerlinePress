/**
 * Editorial sections & collections — admin-configurable, DB-driven.
 * Powers homepage blocks and in-article "continue reading" by shared labels.
 */
import { randomBytes } from "node:crypto";
import { getSql } from "@/lib/db";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function num(v: unknown) {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}
function flag(v: unknown) {
  return v === true || v === "t" || v === "true" || v === 1;
}
function id() {
  return randomBytes(12).toString("hex");
}

async function q<T = Record<string, any>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const db = await getSql();
  const anyDb = db as { query: Function; unsafe?: Function };
  if (typeof anyDb.unsafe === "function") return (await anyDb.unsafe(sql, params)) as T[];
  return (await anyDb.query(sql, params)) as T[];
}

const STAFF = new Set(["admin", "super_admin", "editor"]);

async function requireStaff(context: any) {
  const userId = text(context?.userId || context?.user?.id);
  if (!userId) throw new Error("Sign in required");
  const rows = await q(`select role from profiles where user_id = $1 limit 1`, [userId]);
  if (!STAFF.has(text(rows[0]?.role))) throw new Error("Staff only");
  return userId;
}

async function audit(entityType: string, entityId: string, action: string, detail: string, actorId?: string) {
  await q(
    `insert into editorial_audit_log (id, entity_type, entity_id, action, detail, actor_id)
     values ($1,$2,$3,$4,$5,$6)`,
    [id(), entityType, entityId, action, detail.slice(0, 500), actorId || null],
  ).catch(() => null);
}

/** Canonical catalogue — labels available to assign; not all auto-show on homepage */
export const EDITORIAL_LABEL_CATALOGUE: {
  key: string;
  title: string;
  group: string;
  selectionMode: string;
  layout: string;
  defaultHome: boolean;
  maxItems: number;
}[] = [
  // A Editorial selection
  { key: "editors-picks", title: "Editor's Picks", group: "editorial", selectionMode: "editorial", layout: "spotlight", defaultHome: true, maxItems: 5 },
  { key: "editors-choice", title: "Editor's Choice", group: "editorial", selectionMode: "manual", layout: "grid", defaultHome: false, maxItems: 6 },
  { key: "top-stories", title: "Top Stories", group: "editorial", selectionMode: "hybrid", layout: "lead", defaultHome: true, maxItems: 6 },
  { key: "lead-story", title: "Lead Story", group: "editorial", selectionMode: "manual", layout: "lead", defaultHome: false, maxItems: 1 },
  { key: "the-big-story", title: "The Big Story", group: "editorial", selectionMode: "manual", layout: "spotlight", defaultHome: true, maxItems: 1 },
  { key: "spotlight", title: "Spotlight", group: "editorial", selectionMode: "manual", layout: "spotlight", defaultHome: false, maxItems: 4 },
  { key: "in-focus", title: "In Focus", group: "editorial", selectionMode: "manual", layout: "grid", defaultHome: false, maxItems: 4 },
  { key: "special-coverage", title: "Special Coverage", group: "editorial", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 6 },
  { key: "exclusive", title: "Exclusive", group: "editorial", selectionMode: "manual", layout: "grid", defaultHome: false, maxItems: 4 },
  { key: "inside-story", title: "Inside Story", group: "editorial", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 4 },
  { key: "story-of-the-day", title: "Story of the Day", group: "editorial", selectionMode: "manual", layout: "lead", defaultHome: true, maxItems: 1 },
  { key: "essential-reading", title: "Essential Reading", group: "editorial", selectionMode: "editorial", layout: "list", defaultHome: false, maxItems: 5 },
  // B Popularity
  { key: "trending-now", title: "Trending Now", group: "popularity", selectionMode: "trending", layout: "list", defaultHome: true, maxItems: 8 },
  { key: "most-discussed", title: "Most Discussed", group: "popularity", selectionMode: "engagement", layout: "list", defaultHome: false, maxItems: 6 },
  { key: "most-shared", title: "Most Shared", group: "popularity", selectionMode: "engagement", layout: "compact", defaultHome: false, maxItems: 6 },
  { key: "most-read-today", title: "Most Read Today", group: "popularity", selectionMode: "popularity", layout: "list", defaultHome: true, maxItems: 8 },
  { key: "readers-choice", title: "Readers' Choice", group: "popularity", selectionMode: "engagement", layout: "grid", defaultHome: false, maxItems: 6 },
  { key: "going-viral", title: "Going Viral", group: "popularity", selectionMode: "trending", layout: "grid", defaultHome: false, maxItems: 4 },
  { key: "buzz-of-the-day", title: "Buzz of the Day", group: "popularity", selectionMode: "trending", layout: "compact", defaultHome: false, maxItems: 5 },
  { key: "popular-this-week", title: "Popular This Week", group: "popularity", selectionMode: "popularity", layout: "list", defaultHome: false, maxItems: 8 },
  { key: "rising-stories", title: "Rising Stories", group: "popularity", selectionMode: "trending", layout: "list", defaultHome: false, maxItems: 6 },
  { key: "social-pulse", title: "Social Pulse", group: "popularity", selectionMode: "engagement", layout: "compact", defaultHome: false, maxItems: 6 },
  { key: "hot-topics", title: "Hot Topics", group: "popularity", selectionMode: "trending", layout: "grid", defaultHome: false, maxItems: 6 },
  { key: "reader-favorites", title: "Reader Favorites", group: "popularity", selectionMode: "engagement", layout: "list", defaultHome: false, maxItems: 6 },
  // C Breaking
  { key: "breaking-news", title: "Breaking News", group: "breaking", selectionMode: "editorial", layout: "list", defaultHome: true, maxItems: 5 },
  { key: "developing-story", title: "Developing Story", group: "breaking", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 4 },
  { key: "live-updates", title: "Live Updates", group: "breaking", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 5 },
  { key: "latest-developments", title: "Latest Developments", group: "breaking", selectionMode: "freshness", layout: "list", defaultHome: false, maxItems: 6 },
  { key: "just-in", title: "Just In", group: "breaking", selectionMode: "freshness", layout: "compact", defaultHome: true, maxItems: 6 },
  { key: "news-alert", title: "News Alert", group: "breaking", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 3 },
  { key: "news-watch", title: "News Watch", group: "breaking", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 5 },
  { key: "continuing-coverage", title: "Continuing Coverage", group: "breaking", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 5 },
  // D Investigative
  { key: "investigations", title: "Investigations", group: "investigative", selectionMode: "manual", layout: "spotlight", defaultHome: false, maxItems: 4 },
  { key: "special-reports", title: "Special Reports", group: "investigative", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 4 },
  { key: "deep-dive", title: "Deep Dive", group: "investigative", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 4 },
  { key: "the-big-picture", title: "The Big Picture", group: "investigative", selectionMode: "manual", layout: "spotlight", defaultHome: false, maxItems: 3 },
  { key: "behind-the-headlines", title: "Behind the Headlines", group: "investigative", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 4 },
  { key: "explained", title: "Explained", group: "investigative", selectionMode: "manual", layout: "grid", defaultHome: false, maxItems: 4 },
  { key: "fact-check", title: "Fact Check", group: "investigative", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 4 },
  { key: "the-full-story", title: "The Full Story", group: "investigative", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 3 },
  { key: "uncovered", title: "Uncovered", group: "investigative", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 3 },
  { key: "under-scrutiny", title: "Under Scrutiny", group: "investigative", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 3 },
  { key: "data-stories", title: "Data Stories", group: "investigative", selectionMode: "manual", layout: "grid", defaultHome: false, maxItems: 4 },
  { key: "the-analysis", title: "The Analysis", group: "investigative", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 4 },
  { key: "long-reads", title: "Long Reads", group: "investigative", selectionMode: "manual", layout: "list", defaultHome: true, maxItems: 4 },
  // E Human
  { key: "inspiring-stories", title: "Inspiring Stories", group: "human", selectionMode: "manual", layout: "grid", defaultHome: false, maxItems: 4 },
  { key: "people-behind-the-news", title: "People Behind the News", group: "human", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 4 },
  { key: "human-stories", title: "Human Stories", group: "human", selectionMode: "manual", layout: "grid", defaultHome: false, maxItems: 4 },
  { key: "voices-of-change", title: "Voices of Change", group: "human", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 4 },
  { key: "unsung-heroes", title: "Unsung Heroes", group: "human", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 3 },
  { key: "community-spotlight", title: "Community Spotlight", group: "human", selectionMode: "manual", layout: "grid", defaultHome: false, maxItems: 4 },
  { key: "everyday-kenya", title: "Everyday Kenya", group: "human", selectionMode: "manual", layout: "grid", defaultHome: false, maxItems: 4 },
  { key: "people-to-watch", title: "People to Watch", group: "human", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 4 },
  { key: "remarkable-lives", title: "Remarkable Lives", group: "human", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 3 },
  { key: "beyond-the-headlines", title: "Beyond the Headlines", group: "human", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 4 },
  // F Business
  { key: "market-watch", title: "Market Watch", group: "business", selectionMode: "freshness", layout: "list", defaultHome: false, maxItems: 5 },
  { key: "business-briefing", title: "Business Briefing", group: "business", selectionMode: "freshness", layout: "list", defaultHome: false, maxItems: 5 },
  { key: "money-matters", title: "Money Matters", group: "business", selectionMode: "manual", layout: "grid", defaultHome: false, maxItems: 4 },
  { key: "enterprise-spotlight", title: "Enterprise Spotlight", group: "business", selectionMode: "manual", layout: "spotlight", defaultHome: false, maxItems: 3 },
  { key: "startup-stories", title: "Startup Stories", group: "business", selectionMode: "manual", layout: "grid", defaultHome: false, maxItems: 4 },
  { key: "innovation-hub", title: "Innovation Hub", group: "business", selectionMode: "manual", layout: "grid", defaultHome: false, maxItems: 4 },
  { key: "career-opportunities", title: "Career Opportunities", group: "business", selectionMode: "freshness", layout: "list", defaultHome: false, maxItems: 6 },
  { key: "the-jobs-report", title: "The Jobs Report", group: "business", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 4 },
  { key: "economic-outlook", title: "Economic Outlook", group: "business", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 3 },
  { key: "industry-insights", title: "Industry Insights", group: "business", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 4 },
  // G Multimedia
  { key: "watch-now", title: "Watch Now", group: "multimedia", selectionMode: "manual", layout: "multimedia", defaultHome: false, maxItems: 4 },
  { key: "listen-in", title: "Listen In", group: "multimedia", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 4 },
  { key: "video-spotlight", title: "Video Spotlight", group: "multimedia", selectionMode: "manual", layout: "multimedia", defaultHome: false, maxItems: 3 },
  { key: "photo-stories", title: "Photo Stories", group: "multimedia", selectionMode: "manual", layout: "grid", defaultHome: false, maxItems: 4 },
  { key: "in-pictures", title: "In Pictures", group: "multimedia", selectionMode: "manual", layout: "grid", defaultHome: false, maxItems: 6 },
  { key: "the-interview", title: "The Interview", group: "multimedia", selectionMode: "manual", layout: "spotlight", defaultHome: false, maxItems: 2 },
  { key: "explainer-videos", title: "Explainer Videos", group: "multimedia", selectionMode: "manual", layout: "multimedia", defaultHome: false, maxItems: 4 },
  { key: "documentaries", title: "Documentaries", group: "multimedia", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 3 },
  { key: "podcasts", title: "Podcasts", group: "multimedia", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 4 },
  { key: "visual-reports", title: "Visual Reports", group: "multimedia", selectionMode: "manual", layout: "grid", defaultHome: false, maxItems: 4 },
  // H Collections
  { key: "the-big-interview", title: "The Big Interview", group: "collections", selectionMode: "manual", layout: "spotlight", defaultHome: false, maxItems: 2 },
  { key: "weekly-roundup", title: "Weekly Roundup", group: "collections", selectionMode: "editorial", layout: "list", defaultHome: false, maxItems: 8 },
  { key: "weekend-reads", title: "Weekend Reads", group: "collections", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 6 },
  { key: "the-sunday-edition", title: "The Sunday Edition", group: "collections", selectionMode: "manual", layout: "grid", defaultHome: false, maxItems: 6 },
  { key: "the-morning-brief", title: "The Morning Brief", group: "collections", selectionMode: "freshness", layout: "list", defaultHome: false, maxItems: 6 },
  { key: "the-evening-brief", title: "The Evening Brief", group: "collections", selectionMode: "freshness", layout: "list", defaultHome: false, maxItems: 6 },
  { key: "the-long-read", title: "The Long Read", group: "collections", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 3 },
  { key: "from-the-archives", title: "From the Archives", group: "collections", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 4 },
  { key: "the-year-in-review", title: "The Year in Review", group: "collections", selectionMode: "manual", layout: "grid", defaultHome: false, maxItems: 8 },
  { key: "special-edition", title: "Special Edition", group: "collections", selectionMode: "manual", layout: "spotlight", defaultHome: false, maxItems: 4 },
  // I Community
  { key: "community-voices", title: "Community Voices", group: "community", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 5 },
  { key: "citizen-reports", title: "Citizen Reports", group: "community", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 5 },
  { key: "your-say", title: "Your Say", group: "community", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 5 },
  { key: "public-forum", title: "Public Forum", group: "community", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 5 },
  { key: "reader-perspectives", title: "Reader Perspectives", group: "community", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 5 },
  { key: "peoples-agenda", title: "People's Agenda", group: "community", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 5 },
  { key: "community-watch", title: "Community Watch", group: "community", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 5 },
  { key: "local-voices", title: "Local Voices", group: "community", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 5 },
  { key: "open-debate", title: "Open Debate", group: "community", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 4 },
  { key: "poll-of-the-day", title: "Poll of the Day", group: "community", selectionMode: "manual", layout: "compact", defaultHome: false, maxItems: 1 },
  { key: "have-your-say", title: "Have Your Say", group: "community", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 5 },
  { key: "the-peoples-choice", title: "The People's Choice", group: "community", selectionMode: "engagement", layout: "list", defaultHome: false, maxItems: 5 },
  // J Premium discovery (homepage redesign) — admin toggles homepage_visible
  { key: "most-read", title: "Most Read", group: "popularity", selectionMode: "popularity", layout: "list", defaultHome: true, maxItems: 8 },
  { key: "most-shared", title: "Most Shared", group: "popularity", selectionMode: "engagement", layout: "compact", defaultHome: true, maxItems: 6 },
  { key: "breaking-stories", title: "Breaking Stories", group: "breaking", selectionMode: "editorial", layout: "list", defaultHome: true, maxItems: 5 },
  { key: "top-stories-today", title: "Top Stories Today", group: "editorial", selectionMode: "hybrid", layout: "grid", defaultHome: true, maxItems: 8 },
  { key: "latest-headlines", title: "Latest Headlines", group: "breaking", selectionMode: "freshness", layout: "list", defaultHome: true, maxItems: 6 },
  { key: "the-big-stories", title: "The Big Stories", group: "editorial", selectionMode: "hybrid", layout: "spotlight", defaultHome: true, maxItems: 4 },
  { key: "stories-everyone-is-talking-about", title: "Stories Everyone Is Talking About", group: "popularity", selectionMode: "engagement", layout: "grid", defaultHome: true, maxItems: 5 },
  { key: "todays-must-reads", title: "Today's Must-Reads", group: "editorial", selectionMode: "editorial", layout: "list", defaultHome: true, maxItems: 6 },
  { key: "developing-stories", title: "Developing Stories", group: "breaking", selectionMode: "freshness", layout: "list", defaultHome: true, maxItems: 5 },
  { key: "you-may-have-missed", title: "You May Have Missed", group: "collections", selectionMode: "freshness", layout: "grid", defaultHome: true, maxItems: 6 },
  { key: "worth-your-time", title: "Worth Your Time", group: "editorial", selectionMode: "editorial", layout: "list", defaultHome: true, maxItems: 4 },
  { key: "read-before-you-go", title: "Read Before You Go", group: "editorial", selectionMode: "popularity", layout: "list", defaultHome: false, maxItems: 4 },
  { key: "the-stories-behind-the-headlines", title: "The Stories Behind the Headlines", group: "investigative", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 4 },
  { key: "what-you-need-to-know", title: "What You Need to Know", group: "editorial", selectionMode: "hybrid", layout: "list", defaultHome: true, maxItems: 5 },
  { key: "the-bigger-picture", title: "The Bigger Picture", group: "investigative", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 4 },
  { key: "in-case-you-missed-it", title: "In Case You Missed It", group: "collections", selectionMode: "freshness", layout: "grid", defaultHome: true, maxItems: 6 },
  { key: "readers-are-loving", title: "Readers Are Loving", group: "popularity", selectionMode: "engagement", layout: "list", defaultHome: true, maxItems: 5 },
  { key: "dont-miss-these-stories", title: "Don't Miss These Stories", group: "popularity", selectionMode: "trending", layout: "list", defaultHome: true, maxItems: 5 },
  { key: "exclusive-reports", title: "Exclusive Reports", group: "editorial", selectionMode: "manual", layout: "grid", defaultHome: false, maxItems: 4 },
  { key: "special-investigations", title: "Special Investigations", group: "investigative", selectionMode: "manual", layout: "spotlight", defaultHome: false, maxItems: 4 },
  { key: "untold-stories", title: "Untold Stories", group: "human", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 4 },
  { key: "inside-the-story", title: "Inside the Story", group: "investigative", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 4 },
  { key: "the-full-picture", title: "The Full Picture", group: "investigative", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 4 },
  { key: "hidden-truths", title: "Hidden Truths", group: "investigative", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 3 },
  { key: "voices-that-matter", title: "Voices That Matter", group: "human", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 5 },
  { key: "the-human-story", title: "The Human Story", group: "human", selectionMode: "manual", layout: "grid", defaultHome: true, maxItems: 4 },
  { key: "under-the-spotlight", title: "Under the Spotlight", group: "editorial", selectionMode: "manual", layout: "spotlight", defaultHome: false, maxItems: 4 },
  { key: "stories-that-deserve-attention", title: "Stories That Deserve Attention", group: "editorial", selectionMode: "editorial", layout: "list", defaultHome: false, maxItems: 5 },
  { key: "most-commented", title: "Most Commented", group: "popularity", selectionMode: "engagement", layout: "list", defaultHome: true, maxItems: 6 },
  { key: "most-reacted-to", title: "Most Reacted To", group: "popularity", selectionMode: "engagement", layout: "list", defaultHome: false, maxItems: 6 },
  { key: "peoples-choice", title: "People's Choice", group: "community", selectionMode: "engagement", layout: "list", defaultHome: false, maxItems: 5 },
  { key: "around-your-community", title: "Around Your Community", group: "community", selectionMode: "freshness", layout: "list", defaultHome: false, maxItems: 5 },
  { key: "voices-from-your-area", title: "Voices From Your Area", group: "community", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 5 },
  { key: "conversations-that-matter", title: "Conversations That Matter", group: "community", selectionMode: "engagement", layout: "list", defaultHome: false, maxItems: 5 },
  { key: "what-readers-are-saying", title: "What Readers Are Saying", group: "community", selectionMode: "engagement", layout: "list", defaultHome: false, maxItems: 5 },
  { key: "the-community-pulse", title: "The Community Pulse", group: "community", selectionMode: "trending", layout: "compact", defaultHome: false, maxItems: 5 },
  { key: "entertainment-buzz", title: "Entertainment Buzz", group: "multimedia", selectionMode: "freshness", layout: "grid", defaultHome: true, maxItems: 6 },
  { key: "whats-hot-in-entertainment", title: "What's Hot in Entertainment", group: "multimedia", selectionMode: "trending", layout: "list", defaultHome: false, maxItems: 5 },
  { key: "celebrity-watch", title: "Celebrity Watch", group: "multimedia", selectionMode: "freshness", layout: "list", defaultHome: false, maxItems: 5 },
  { key: "inspiring-lives", title: "Inspiring Lives", group: "human", selectionMode: "manual", layout: "grid", defaultHome: false, maxItems: 4 },
  { key: "good-news-today", title: "Good News Today", group: "human", selectionMode: "manual", layout: "grid", defaultHome: true, maxItems: 4 },
  { key: "people-making-a-difference", title: "People Making a Difference", group: "human", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 4 },
  { key: "life-changing-stories", title: "Life-Changing Stories", group: "human", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 4 },
  { key: "stories-to-make-you-smile", title: "Stories to Make You Smile", group: "human", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 4 },
  { key: "something-worth-sharing", title: "Something Worth Sharing", group: "popularity", selectionMode: "engagement", layout: "list", defaultHome: false, maxItems: 5 },
  { key: "amazing-discoveries", title: "Amazing Discoveries", group: "editorial", selectionMode: "freshness", layout: "list", defaultHome: false, maxItems: 4 },
  { key: "the-positive-side", title: "The Positive Side", group: "human", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 4 },
  { key: "culture-and-lifestyle", title: "Culture and Lifestyle", group: "multimedia", selectionMode: "freshness", layout: "grid", defaultHome: false, maxItems: 4 },
  { key: "food-worth-exploring", title: "Food Worth Exploring", group: "multimedia", selectionMode: "freshness", layout: "grid", defaultHome: false, maxItems: 4 },
  { key: "stories-that-inspire", title: "Stories That Inspire", group: "human", selectionMode: "manual", layout: "list", defaultHome: true, maxItems: 4 },
  { key: "business-spotlight", title: "Business Spotlight", group: "business", selectionMode: "freshness", layout: "list", defaultHome: true, maxItems: 5 },
  { key: "money-and-markets", title: "Money and Markets", group: "business", selectionMode: "freshness", layout: "list", defaultHome: false, maxItems: 5 },
  { key: "opportunities-you-shouldnt-miss", title: "Opportunities You Shouldn't Miss", group: "business", selectionMode: "freshness", layout: "list", defaultHome: true, maxItems: 5 },
  { key: "career-moves", title: "Career Moves", group: "business", selectionMode: "freshness", layout: "list", defaultHome: false, maxItems: 5 },
  { key: "jobs-you-should-know-about", title: "Jobs You Should Know About", group: "business", selectionMode: "freshness", layout: "list", defaultHome: true, maxItems: 6 },
  { key: "entrepreneurs-to-watch", title: "Entrepreneurs to Watch", group: "business", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 4 },
  { key: "the-innovation-corner", title: "The Innovation Corner", group: "business", selectionMode: "manual", layout: "grid", defaultHome: false, maxItems: 4 },
  { key: "future-of-technology", title: "Future of Technology", group: "business", selectionMode: "freshness", layout: "list", defaultHome: false, maxItems: 4 },
  { key: "opportunities-around-you", title: "Opportunities Around You", group: "business", selectionMode: "freshness", layout: "list", defaultHome: false, maxItems: 5 },
  { key: "success-stories", title: "Success Stories", group: "business", selectionMode: "manual", layout: "list", defaultHome: false, maxItems: 4 },


  // Ranking-engine discovery methods (synced with ranking-methods.catalog.json)
  { key: "most-viewed", title: "Most Viewed", group: "popularity", selectionMode: "popularity", layout: "list", defaultHome: false, maxItems: 8 },
  { key: "most-liked", title: "Most Liked", group: "popularity", selectionMode: "engagement", layout: "list", defaultHome: false, maxItems: 6 },
  { key: "most-bookmarked", title: "Most Bookmarked", group: "popularity", selectionMode: "engagement", layout: "list", defaultHome: false, maxItems: 6 },
  { key: "most-saved", title: "Most Saved", group: "popularity", selectionMode: "engagement", layout: "list", defaultHome: false, maxItems: 6 },
  { key: "trending-right-now", title: "Trending Right Now", group: "popularity", selectionMode: "trending", layout: "list", defaultHome: true, maxItems: 8 },
  { key: "trending-today", title: "Trending Today", group: "popularity", selectionMode: "trending", layout: "list", defaultHome: true, maxItems: 8 },
  { key: "viral-stories", title: "Viral Stories", group: "popularity", selectionMode: "trending", layout: "grid", defaultHome: false, maxItems: 6 },
  { key: "hidden-gems", title: "Hidden Gems", group: "collections", selectionMode: "automatic", layout: "grid", defaultHome: true, maxItems: 6 },
  { key: "underrated-stories", title: "Underrated Stories", group: "collections", selectionMode: "automatic", layout: "list", defaultHome: false, maxItems: 6 },
  { key: "todays-essential-reading", title: "Today's Essential Reading", group: "editorial", selectionMode: "automatic", layout: "list", defaultHome: true, maxItems: 8 },
  { key: "just-published", title: "Just Published", group: "breaking", selectionMode: "freshness", layout: "list", defaultHome: true, maxItems: 8 },
  { key: "recommended-for-you", title: "Recommended for You", group: "editorial", selectionMode: "automatic", layout: "grid", defaultHome: true, maxItems: 6 },
];

export async function ensureEditorialSchema() {
  await q(`
    create table if not exists editorial_sections (
      id text primary key,
      slug text not null unique,
      title text not null,
      description text not null default '',
      group_key text not null default 'editorial',
      selection_mode text not null default 'manual',
      layout text not null default 'grid',
      max_items int not null default 6,
      sort_order int not null default 100,
      homepage_visible boolean not null default false,
      enabled boolean not null default true,
      archived boolean not null default false,
      allow_duplicates boolean not null default false,
      seo_title text not null default '',
      seo_description text not null default '',
      visible_from timestamptz,
      visible_until timestamptz,
      created_by text,
      updated_by text,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    )
  `).catch(() => null);
  await q(`
    create table if not exists editorial_section_items (
      id text primary key,
      section_id text not null,
      article_id text not null,
      article_slug text not null default '',
      rank int not null default 0,
      pinned boolean not null default false,
      added_by text,
      note text not null default '',
      starts_at timestamptz,
      ends_at timestamptz,
      created_at timestamptz not null default now(),
      unique (section_id, article_id)
    )
  `).catch(() => null);
  await q(`
    create table if not exists article_editorial_labels (
      article_id text not null,
      label_key text not null,
      assigned_by text,
      assigned_at timestamptz not null default now(),
      primary key (article_id, label_key)
    )
  `).catch(() => null);
  await q(`
    create table if not exists editorial_audit_log (
      id text primary key,
      entity_type text not null,
      entity_id text not null,
      action text not null,
      detail text not null default '',
      actor_id text,
      created_at timestamptz not null default now()
    )
  `).catch(() => null);
  for (const col of [
    "alter table articles add column if not exists is_breaking boolean not null default false",
    "alter table articles add column if not exists is_exclusive boolean not null default false",
    "alter table articles add column if not exists is_investigation boolean not null default false",
    "alter table articles add column if not exists is_long_read boolean not null default false",
    "alter table articles add column if not exists is_live_update boolean not null default false",
    "alter table articles add column if not exists editorial_priority int not null default 0",
  ]) {
    await q(col).catch(() => null);
  }
}

export async function seedEditorialSections(actorId?: string) {
  await ensureEditorialSchema();
  let order = 10;
  for (const item of EDITORIAL_LABEL_CATALOGUE) {
    const existing = await q(`select id from editorial_sections where slug = $1 limit 1`, [item.key]);
    if (existing[0]) continue;
    const sid = id();
    await q(
      `insert into editorial_sections (
         id, slug, title, description, group_key, selection_mode, layout, max_items, sort_order,
         homepage_visible, enabled, seo_title, created_by, updated_by
       ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,true,$11,$12,$12)`,
      [
        sid,
        item.key,
        item.title,
        `${item.title} — curated for LedgerlinePress readers.`,
        item.group,
        item.selectionMode,
        item.layout,
        item.maxItems,
        order,
        item.defaultHome,
        item.title,
        actorId || null,
      ],
    ).catch(() => null);
    order += 10;
  }
  return { ok: true, seeded: EDITORIAL_LABEL_CATALOGUE.length };
}

function mapSection(r: any) {
  return {
    id: text(r.id),
    slug: text(r.slug),
    title: text(r.title),
    description: text(r.description),
    groupKey: text(r.group_key),
    selectionMode: text(r.selection_mode),
    layout: text(r.layout),
    maxItems: num(r.max_items) || 6,
    sortOrder: num(r.sort_order),
    homepageVisible: flag(r.homepage_visible),
    enabled: flag(r.enabled),
    archived: flag(r.archived),
    allowDuplicates: flag(r.allow_duplicates),
    seoTitle: text(r.seo_title),
    seoDescription: text(r.seo_description),
    visibleFrom: text(r.visible_from),
    visibleUntil: text(r.visible_until),
  };
}

export async function listEditorialSections(opts?: { includeArchived?: boolean }) {
  await ensureEditorialSchema();
  const rows = await q(
    `select * from editorial_sections
     where ($1::boolean = true or archived = false)
     order by sort_order asc, title asc`,
    [!!opts?.includeArchived],
  ).catch(() => []);
  return rows.map(mapSection);
}

export async function saveEditorialSection(data: Record<string, any>, context: any) {
  const userId = await requireStaff(context);
  await ensureEditorialSchema();
  const sectionId = text(data.id) || id();
  const slug = text(data.slug || data.title)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
  if (!slug || !text(data.title)) throw new Error("Title required");

  const existing = await q(`select id from editorial_sections where id = $1 or slug = $2 limit 1`, [sectionId, slug]);
  if (existing[0] && text(existing[0].id) === sectionId) {
    await q(
      `update editorial_sections set
         title = $2, description = $3, group_key = $4, selection_mode = $5, layout = $6,
         max_items = $7, sort_order = $8, homepage_visible = $9, enabled = $10, archived = $11,
         allow_duplicates = $12, seo_title = $13, seo_description = $14,
         visible_from = $15::timestamptz, visible_until = $16::timestamptz,
         updated_by = $17, updated_at = now()
       where id = $1`,
      [
        sectionId,
        text(data.title).slice(0, 120),
        text(data.description).slice(0, 400),
        text(data.groupKey || "editorial"),
        text(data.selectionMode || "manual"),
        text(data.layout || "grid"),
        Math.min(24, Math.max(1, num(data.maxItems) || 6)),
        num(data.sortOrder) || 100,
        !!data.homepageVisible,
        data.enabled !== false,
        !!data.archived,
        !!data.allowDuplicates,
        text(data.seoTitle).slice(0, 120),
        text(data.seoDescription).slice(0, 300),
        text(data.visibleFrom) || null,
        text(data.visibleUntil) || null,
        userId,
      ],
    );
    await audit("section", sectionId, "update", text(data.title), userId);
    await invalidateEditorialSectionCache();
  } else if (!existing[0]) {
    await q(
      `insert into editorial_sections (
         id, slug, title, description, group_key, selection_mode, layout, max_items, sort_order,
         homepage_visible, enabled, archived, allow_duplicates, seo_title, seo_description,
         visible_from, visible_until, created_by, updated_by
       ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16::timestamptz,$17::timestamptz,$18,$18)`,
      [
        sectionId,
        slug,
        text(data.title).slice(0, 120),
        text(data.description).slice(0, 400),
        text(data.groupKey || "editorial"),
        text(data.selectionMode || "manual"),
        text(data.layout || "grid"),
        Math.min(24, Math.max(1, num(data.maxItems) || 6)),
        num(data.sortOrder) || 100,
        !!data.homepageVisible,
        data.enabled !== false,
        !!data.archived,
        !!data.allowDuplicates,
        text(data.seoTitle).slice(0, 120),
        text(data.seoDescription).slice(0, 300),
        text(data.visibleFrom) || null,
        text(data.visibleUntil) || null,
        userId,
      ],
    );
    await audit("section", sectionId, "create", text(data.title), userId);
    await invalidateEditorialSectionCache();
  } else {
    throw new Error("Slug already in use");
  }
  return { ok: true, id: sectionId, slug };
}

export async function reorderEditorialSections(ids: string[], context: any) {
  const userId = await requireStaff(context);
  await ensureEditorialSchema();
  let order = 10;
  for (const sid of ids) {
    await q(`update editorial_sections set sort_order = $2, updated_by = $3, updated_at = now() where id = $1`, [
      text(sid),
      order,
      userId,
    ]).catch(() => null);
    order += 10;
  }
  await audit("section", "bulk", "reorder", ids.join(",").slice(0, 400), userId);
  await invalidateEditorialSectionCache();
  return { ok: true };
}

export async function addSectionItem(
  data: { sectionId: string; articleId?: string; slug?: string; rank?: number; pinned?: boolean },
  context: any,
) {
  const userId = await requireStaff(context);
  await ensureEditorialSchema();
  let articleId = text(data.articleId);
  let slug = text(data.slug);
  if (!articleId && slug) {
    const rows = await q(`select id, slug from articles where slug = $1 limit 1`, [slug]);
    articleId = text(rows[0]?.id);
    slug = text(rows[0]?.slug) || slug;
  }
  if (!articleId) throw new Error("Article not found");
  if (!slug) {
    const rows = await q(`select slug from articles where id = $1 limit 1`, [articleId]);
    slug = text(rows[0]?.slug);
  }
  const itemId = id();
  await q(
    `insert into editorial_section_items (id, section_id, article_id, article_slug, rank, pinned, added_by)
     values ($1,$2,$3,$4,$5,$6,$7)
     on conflict (section_id, article_id) do update set rank = excluded.rank, pinned = excluded.pinned`,
    [itemId, text(data.sectionId), articleId, slug, num(data.rank), !!data.pinned, userId],
  );
  await q(
    `insert into article_editorial_labels (article_id, label_key, assigned_by)
     select $1, s.slug, $2 from editorial_sections s where s.id = $3
     on conflict do nothing`,
    [articleId, userId, text(data.sectionId)],
  ).catch(() => null);
  await audit("section_item", text(data.sectionId), "add_article", articleId, userId);
  await invalidateEditorialSectionCache();
  return { ok: true };
}

export async function removeSectionItem(data: { sectionId: string; articleId: string }, context: any) {
  const userId = await requireStaff(context);
  await q(`delete from editorial_section_items where section_id = $1 and article_id = $2`, [
    text(data.sectionId),
    text(data.articleId),
  ]);
  await audit("section_item", text(data.sectionId), "remove_article", text(data.articleId), userId);
  await invalidateEditorialSectionCache();
  return { ok: true };
}

const LIVE = `a.status in ('approved','published')`;

async function autoSelectStories(mode: string, limit: number, excludeIds: string[], sectionSlug?: string): Promise<any[]> {
  // Central ranking engine: weights, exclusions, featured, new-content boost, rotation-aware excludes
  try {
    const eng = await import("./ranking-engine.server");
    const ranked = await eng.rankForEditorialSection(mode, sectionSlug || "", limit, excludeIds);
    if (ranked.length) {
      return ranked.map((s: any) => ({
        id: s.id,
        slug: s.slug,
        title: s.title,
        dek: s.dek,
        category: s.category,
        photos: s.photos,
        share_image: s.imageUrl,
        views: s.views,
        published_at: s.publishedOn,
        likes: s.likes,
        shares: s.shares,
        comments_count: s.comments,
        ranking_score: s.rankingScore,
        ranking_reasons: s.rankingReasons,
      }));
    }
  } catch {
    /* fall through to legacy SQL paths */
  }

  const excl = excludeIds.filter(Boolean).slice(0, 40);
  const exclSql = excl.length ? `and a.id not in (${excl.map((_, i) => `$${i + 2}`).join(",")})` : "";
  const params: unknown[] = [limit, ...excl];

  if (mode === "popularity") {
    return q(
      `select a.id, a.slug, a.title, a.dek, a.category, a.photos, a.share_image,
              coalesce(a.views, a.view_count, 0)::int as views,
              coalesce(a.published_at, a.created_at) as published_at
       from articles a
       where ${LIVE} ${exclSql}
       order by coalesce(a.views, a.view_count, 0) desc, coalesce(a.published_at, a.created_at) desc
       limit $1`,
      params,
    ).catch(() => []);
  }
  if (mode === "trending") {
    // Recent velocity proxy: views among stories published in last 7 days
    return q(
      `select a.id, a.slug, a.title, a.dek, a.category, a.photos, a.share_image,
              coalesce(a.views, a.view_count, 0)::int as views,
              coalesce(a.published_at, a.created_at) as published_at
       from articles a
       where ${LIVE}
         and coalesce(a.published_at, a.created_at) > now() - interval '7 days'
         ${exclSql}
       order by (coalesce(a.views, a.view_count, 0)::float / greatest(extract(epoch from (now() - coalesce(a.published_at, a.created_at)))/3600.0, 1)) desc
       limit $1`,
      params,
    ).catch(() => []);
  }
  if (mode === "engagement") {
    return q(
      `select a.id, a.slug, a.title, a.dek, a.category, a.photos, a.share_image,
              coalesce(a.views, a.view_count, 0)::int as views,
              coalesce(a.published_at, a.created_at) as published_at
       from articles a
       where ${LIVE} ${exclSql}
       order by (coalesce(a.likes, a.like_count, 0) * 2 + coalesce(a.shares, a.share_count, 0) * 3 + coalesce(a.comments_count, a.comment_count, 0) * 2) desc
       limit $1`,
      params,
    ).catch(() => []);
  }
  if (mode === "freshness") {
    return q(
      `select a.id, a.slug, a.title, a.dek, a.category, a.photos, a.share_image,
              coalesce(a.views, a.view_count, 0)::int as views,
              coalesce(a.published_at, a.created_at) as published_at
       from articles a
       where ${LIVE} ${exclSql}
       order by coalesce(a.published_at, a.created_at) desc
       limit $1`,
      params,
    ).catch(() => []);
  }
  // automatic / hybrid / AI-assisted: multi-signal score (no external LLM)
  if (mode === "automatic" || mode === "hybrid" || mode === "ai" || mode === "ai-assisted") {
    return q(
      `select a.id, a.slug, a.title, a.dek, a.category, a.photos, a.share_image,
              coalesce(a.views, a.view_count, 0)::int as views,
              coalesce(a.published_at, a.created_at) as published_at,
              (
                ln(2 + coalesce(a.views, a.view_count, 0)) * 1.2
                + ln(2 + coalesce(a.likes, a.like_count, 0)) * 2.0
                + ln(2 + coalesce(a.shares, a.share_count, 0)) * 2.5
                + ln(2 + coalesce(a.comments_count, a.comment_count, 0)) * 2.2
                + coalesce(a.editorial_priority, 0) * 3.0
                + case when a.featured then 4.0 else 0 end
                + case when a.is_breaking then 5.0 else 0 end
                + case when a.is_investigation then 3.0 else 0 end
                + case when a.is_long_read then 2.0 else 0 end
                + case when a.is_exclusive then 2.5 else 0 end
                + greatest(0, 48 - extract(epoch from (now() - coalesce(a.published_at, a.created_at)))/3600.0) * 0.15
                + least(5.0, length(coalesce(a.body, a.dek, '')) / 800.0)
              ) as discovery_score
       from articles a
       where ${LIVE} ${exclSql}
       order by discovery_score desc
       limit $1`,
      params,
    ).catch(() => []);
  }

  // editorial / hybrid / manual fallback: featured + priority + fresh
  return q(
    `select a.id, a.slug, a.title, a.dek, a.category, a.photos, a.share_image,
            coalesce(a.views, a.view_count, 0)::int as views,
            coalesce(a.published_at, a.created_at) as published_at
     from articles a
     where ${LIVE} ${exclSql}
     order by coalesce(a.editorial_priority, 0) desc, a.featured desc, coalesce(a.published_at, a.created_at) desc
     limit $1`,
    params,
  ).catch(() => []);
}

function storyCard(r: any) {
  const photos = Array.isArray(r.photos)
    ? r.photos
    : (() => {
        try {
          return JSON.parse(String(r.photos || "[]"));
        } catch {
          return [];
        }
      })();
  const img =
    text(r.share_image) ||
    (typeof photos[0] === "string" ? photos[0] : photos[0]?.url) ||
    "";
  return {
    id: text(r.id),
    slug: text(r.slug),
    title: text(r.title),
    dek: text(r.dek),
    category: text(r.category),
    imageUrl: img,
    views: num(r.views),
    publishedOn: text(r.published_at),
  };
}

export async function invalidateEditorialSectionCache() {
  try {
    const { cacheInvalidate } = await import("./page-cache");
    cacheInvalidate("editorial:home:");
  } catch {
    /* */
  }
}

/** Homepage / public feed of enabled, scheduled sections with resolved stories */
export async function getHomepageEditorialSections(opts?: { limitSections?: number }) {
  const lim = Math.min(Math.max(num(opts?.limitSections) || 24, 1), 48);
  const cacheKey = `editorial:home:v1:${lim}`;
  try {
    const { cached } = await import("./page-cache");
    return await cached(cacheKey, () => getHomepageEditorialSectionsUncached(lim), {
      freshMs: 25_000,
      staleMs: 300_000,
    });
  } catch {
    return getHomepageEditorialSectionsUncached(lim);
  }
}

async function getHomepageEditorialSectionsUncached(lim: number) {
  await ensureEditorialSchema();
  const sections = await q(
    `select * from editorial_sections
     where enabled = true and archived = false and homepage_visible = true
       and (visible_from is null or visible_from <= now())
       and (visible_until is null or visible_until > now())
     order by sort_order asc
     limit $1`,
    [lim],
  ).catch(() => []);

  const usedIds = new Set<string>();
  const appearanceCounts = new Map<string, number>();
  let maxAppearances = 2;
  try {
    const eng = await import("./ranking-engine.server");
    const rs = await eng.getRankingSettings();
    maxAppearances = rs.maxHomepageAppearances || 2;
  } catch { /* default 2 */ }
  const out: any[] = [];

  for (const s of sections) {
    const maxItems = Math.min(num(s.max_items) || 6, 16);
    const allowDup = flag(s.allow_duplicates);
    const manual = await q(
      `select i.article_id, i.article_slug, i.rank, i.pinned, a.title, a.dek, a.category, a.photos, a.share_image,
              coalesce(a.views, a.view_count, 0)::int as views,
              coalesce(a.published_at, a.created_at) as published_at
       from editorial_section_items i
       join articles a on a.id = i.article_id
       where i.section_id = $1 and ${LIVE}
         and (i.starts_at is null or i.starts_at <= now())
         and (i.ends_at is null or i.ends_at > now())
       order by i.pinned desc, i.rank asc, i.created_at desc
       limit $2`,
      [text(s.id), maxItems],
    ).catch(() => []);

    let stories = manual.map((r: any) => storyCard({ ...r, id: r.article_id, slug: r.article_slug }));
    if (!allowDup) {
      stories = stories.filter((st) => {
        const n = appearanceCounts.get(st.id) || 0;
        if (usedIds.has(st.id) || n >= maxAppearances) return false;
        usedIds.add(st.id);
        appearanceCounts.set(st.id, n + 1);
        return true;
      });
    } else {
      stories.forEach((st) => {
        usedIds.add(st.id);
        appearanceCounts.set(st.id, (appearanceCounts.get(st.id) || 0) + 1);
      });
    }

    const mode = text(s.selection_mode) || "manual";
    // Automatic modes (and hybrid): fill remaining slots from live rankings.
    // Manual-only: keep curated items only (no auto-fill).
    const isAutomatic =
      mode !== "manual" &&
      ["popularity", "trending", "engagement", "freshness", "editorial", "hybrid", "automatic", "ai", "ai-assisted"].includes(mode);
    if (isAutomatic && stories.length < maxItems) {
      const need = maxItems - stories.length;
      const autoMode =
        mode === "hybrid" || mode === "automatic" || mode === "editorial"
          ? "automatic"
          : mode;
      const auto = await autoSelectStories(autoMode, need + 6, [...usedIds], text(s.slug));
      for (const r of auto) {
        if (stories.length >= maxItems) break;
        const st = storyCard(r);
        if (!allowDup && usedIds.has(st.id)) continue;
        usedIds.add(st.id);
        stories.push(st);
      }
    }
    // Last-resort freshness fill for automatic sections still empty
    if (isAutomatic && !stories.length) {
      const auto = await autoSelectStories("freshness", maxItems + 2, [...usedIds], text(s.slug));
      for (const r of auto) {
        if (stories.length >= maxItems) break;
        const st = storyCard(r);
        if (!allowDup && usedIds.has(st.id)) continue;
        usedIds.add(st.id);
        stories.push(st);
      }
    }

    // Flag-based boost for breaking / long-read sections
    if (text(s.slug) === "breaking-news" && stories.length < maxItems) {
      const br = await q(
        `select a.id, a.slug, a.title, a.dek, a.category, a.photos, a.share_image,
                coalesce(a.views, a.view_count, 0)::int as views,
                coalesce(a.published_at, a.created_at) as published_at
         from articles a where ${LIVE} and a.is_breaking = true
         order by coalesce(a.published_at, a.created_at) desc limit $1`,
        [maxItems],
      ).catch(() => []);
      for (const r of br) {
        if (stories.length >= maxItems) break;
        const st = storyCard(r);
        if (usedIds.has(st.id) && !allowDup) continue;
        usedIds.add(st.id);
        stories.push(st);
      }
    }
    if (text(s.slug) === "long-reads" && stories.length < maxItems) {
      const lr = await q(
        `select a.id, a.slug, a.title, a.dek, a.category, a.photos, a.share_image,
                coalesce(a.views, a.view_count, 0)::int as views,
                coalesce(a.published_at, a.created_at) as published_at
         from articles a where ${LIVE} and a.is_long_read = true
         order by coalesce(a.published_at, a.created_at) desc limit $1`,
        [maxItems],
      ).catch(() => []);
      for (const r of lr) {
        if (stories.length >= maxItems) break;
        const st = storyCard(r);
        if (usedIds.has(st.id) && !allowDup) continue;
        usedIds.add(st.id);
        stories.push(st);
      }
    }

    if (!stories.length) continue;
    out.push({
      ...mapSection(s),
      stories,
      selectionMode: mode,
      automatic: isAutomatic,
    });
  }

  // If admin has not configured any homepage-visible sections yet, synthesize
  // automatic sections from the catalogue defaults so the homepage is never blank.
  if (!out.length) {
    const defaults = EDITORIAL_LABEL_CATALOGUE.filter((c) => c.defaultHome).slice(0, lim);
    for (const item of defaults) {
      const maxItems = Math.min(item.maxItems || 6, 12);
      const autoMode =
        item.selectionMode === "manual" ? "automatic" : item.selectionMode === "hybrid" ? "automatic" : item.selectionMode;
      const auto = await autoSelectStories(autoMode === "editorial" ? "automatic" : autoMode, maxItems + 2, [...usedIds], item.key);
      const stories: any[] = [];
      for (const r of auto) {
        if (stories.length >= maxItems) break;
        const st = storyCard(r);
        if (usedIds.has(st.id)) continue;
        usedIds.add(st.id);
        stories.push(st);
      }
      if (!stories.length) continue;
      out.push({
        id: `auto-${item.key}`,
        slug: item.key,
        title: item.title,
        description: `${item.title} — auto-filled until configured in Desk.`,
        groupKey: item.group,
        selectionMode: item.selectionMode === "manual" ? "automatic" : item.selectionMode,
        layout: item.layout,
        maxItems,
        sortOrder: 0,
        homepageVisible: true,
        enabled: true,
        archived: false,
        allowDuplicates: false,
        seoTitle: item.title,
        seoDescription: "",
        visibleFrom: "",
        visibleUntil: "",
        stories,
        automatic: true,
      });
    }
  }
  return out;
}

/** Related stories sharing editorial labels — for article page continuum */
export async function getRelatedByEditorialLabels(articleId: string, limit = 8) {
  await ensureEditorialSchema();
  const lim = Math.min(Math.max(limit, 1), 12);
  const labels = await q(
    `select label_key from article_editorial_labels where article_id = $1 limit 12`,
    [text(articleId)],
  ).catch(() => []);
  const keys = labels.map((r) => text(r.label_key)).filter(Boolean);
  if (!keys.length) {
    // fallback same category recent
    return q(
      `select a.id, a.slug, a.title, a.dek, a.category, a.photos, a.share_image
       from articles a
       where ${LIVE} and a.id <> $1
         and a.category = (select category from articles where id = $1 limit 1)
       order by coalesce(a.published_at, a.created_at) desc limit $2`,
      [text(articleId), lim],
    )
      .then((rows) => rows.map(storyCard))
      .catch(() => []);
  }
  const rows = await q(
    `select distinct a.id, a.slug, a.title, a.dek, a.category, a.photos, a.share_image,
            coalesce(a.published_at, a.created_at) as published_at
     from article_editorial_labels l
     join articles a on a.id = l.article_id
     where l.label_key = any($1::text[]) and a.id <> $2 and ${LIVE}
     order by coalesce(a.published_at, a.created_at) desc
     limit $3`,
    [keys, text(articleId), lim],
  ).catch(() => []);
  return rows.map(storyCard);
}

export async function setArticleEditorialFlags(
  data: {
    articleId: string;
    isBreaking?: boolean;
    isExclusive?: boolean;
    isInvestigation?: boolean;
    isLongRead?: boolean;
    isLiveUpdate?: boolean;
    editorialPriority?: number;
    labels?: string[];
  },
  context: any,
) {
  const userId = await requireStaff(context);
  await ensureEditorialSchema();
  const articleId = text(data.articleId);
  await q(
    `update articles set
       is_breaking = coalesce($2, is_breaking),
       is_exclusive = coalesce($3, is_exclusive),
       is_investigation = coalesce($4, is_investigation),
       is_long_read = coalesce($5, is_long_read),
       is_live_update = coalesce($6, is_live_update),
       editorial_priority = coalesce($7, editorial_priority)
     where id = $1`,
    [
      articleId,
      data.isBreaking == null ? null : !!data.isBreaking,
      data.isExclusive == null ? null : !!data.isExclusive,
      data.isInvestigation == null ? null : !!data.isInvestigation,
      data.isLongRead == null ? null : !!data.isLongRead,
      data.isLiveUpdate == null ? null : !!data.isLiveUpdate,
      data.editorialPriority == null ? null : num(data.editorialPriority),
    ],
  );
  if (Array.isArray(data.labels)) {
    for (const lab of data.labels.slice(0, 20)) {
      await q(
        `insert into article_editorial_labels (article_id, label_key, assigned_by)
         values ($1,$2,$3) on conflict do nothing`,
        [articleId, text(lab).slice(0, 80), userId],
      ).catch(() => null);
    }
  }
  await audit("article", articleId, "flags", JSON.stringify(data).slice(0, 400), userId);
  return { ok: true };
}

export async function listSectionItems(sectionId: string, context: any) {
  await requireStaff(context);
  return q(
    `select i.*, a.title from editorial_section_items i
     left join articles a on a.id = i.article_id
     where i.section_id = $1
     order by i.pinned desc, i.rank asc`,
    [text(sectionId)],
  ).catch(() => []);
}
