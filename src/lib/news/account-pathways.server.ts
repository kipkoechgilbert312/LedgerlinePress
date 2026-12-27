/**
 * Account pathways: the copy shown on every register, login and chooser screen, and
 * the registration switch for each pathway. Staff accounts (admin, super admin, editor)
 * are not pathways: they are created by the admin and sign in through the normal login.
 * All text is stored in the database and edited by the admin.
 */
import { getSql } from "@/lib/db";
import { serviceKeyFor } from "@/lib/auth/service-identity";
import { getRegistrationGates } from "./registration-gates.server";

export type PathwayFields = {
  title: string;
  kicker: string;
  heading: string;
  blurb: string;
  benefits: string;
  earnNote: string;
  loginSubtitle: string;
  dashboardLabel: string;
  readyMessage: string;
  icon: string;
  sortOrder: number;
};

export type Pathway = PathwayFields & { key: string; registrationOpen: boolean };

/** Starting copy. Once saved, the admin owns it; the app never overwrites saved rows. */
const SEED: (PathwayFields & { key: string })[] = [
  { key: "subscriber", icon: "📖", sortOrder: 1, title: "Reader account", kicker: "Read · Discuss · Save", heading: "Join the LedgerlinePress community", blurb: "Keep every story you care about in one place. Join the discussions that matter, follow the topics you trust, and get the news that is relevant to you first.", benefits: "Save stories and read them later on any device\nFollow topics and get a feed shaped around your interests\nJoin the conversation with comments and reactions\nInvite friends to read and share in rewards when programmes are open", earnNote: "Invite and activity rewards follow the rates set by LedgerlinePress and are shown in your dashboard.", loginSubtitle: "Sign in to read, save and join the conversation.", dashboardLabel: "Reader dashboard", readyMessage: "Your reader account is ready. Verify your email if prompted, then sign in to open your dashboard." },
  { key: "author", icon: "✍️", sortOrder: 2, title: "Author account", kicker: "Newsroom desk", heading: "Write for LedgerlinePress", blurb: "File stories, manage drafts and build a public byline. Our desk reviews every submission so your work reaches readers with the standard they expect.", benefits: "A writing desk for drafts, revisions and publishing\nA public author profile that carries your byline\nClear review status for every story you file", earnNote: "Earnings depend on published work and the house rates set by LedgerlinePress.", loginSubtitle: "Sign in to your writing desk and your stories.", dashboardLabel: "Author dashboard", readyMessage: "Your author account is ready. Sign in to open your writing desk. Your byline appears once the desk approves it." },
  { key: "community_reporter", icon: "📡", sortOrder: 3, title: "Community reporter", kicker: "Local coverage", heading: "Report what your community needs to know", blurb: "Send local tips, county stories and field reports straight to the desk, with the context that makes them credible.", benefits: "Submit tips and field reports from your phone\nTrack the status of every report you send\nBuild a reporter profile for your area\nWork with editors on stories that matter locally", earnNote: "Reporter recognition and rewards follow the programme rates set by LedgerlinePress.", loginSubtitle: "Sign in to submit tips and track your reports.", dashboardLabel: "Reporter dashboard", readyMessage: "Your reporter account is ready. Sign in to send your first report." },
  { key: "hope_contributor", icon: "💜", sortOrder: 4, title: "Hope contributor", kicker: "Hope Stories", heading: "Share stories that give hope", blurb: "Share recovery and resilience stories with a community that listens. Every story is reviewed with care for the people in it.", benefits: "Share your story at your own pace\nWork with an editor who respects your privacy\nReach readers who need encouragement\nControl what is published about you", earnNote: "Hope Stories are shared without charge; recognition follows the programme rules.", loginSubtitle: "Sign in to share and follow Hope Stories.", dashboardLabel: "Hope dashboard", readyMessage: "Your Hope account is ready. Sign in to share your first story." },
  { key: "heartbridge", icon: "❤️", sortOrder: 5, title: "HeartBridge member", kicker: "Advice and introductions", heading: "Find advice and meaningful connections", blurb: "Ask questions in Advice Corner and make thoughtful introductions in a community built on trust and respect.", benefits: "Ask questions in Advice Corner\nMake introductions with members you choose\nKeep your profile private until you decide otherwise\nReport anything that does not feel right", earnNote: "Membership is free; any programme rewards are shown in your dashboard.", loginSubtitle: "Sign in to Advice Corner and your HeartBridge profile.", dashboardLabel: "HeartBridge dashboard", readyMessage: "Your HeartBridge account is ready. Sign in to complete your profile." },
  { key: "employer", icon: "🏢", sortOrder: 6, title: "Employer account", kicker: "CareerBridge hiring", heading: "Hire the people your team needs", blurb: "Post roles, review applications and track candidates in one hiring dashboard, with the tools to shortlist faster.", benefits: "Post jobs and manage applications in one place\nSearch and shortlist candidates who match your roles\nCompany profile and branding for your listings\nClear hiring status for every role you open", earnNote: "Listing and promotion options follow the rates published by LedgerlinePress.", loginSubtitle: "Sign in to manage roles and applicants.", dashboardLabel: "Hiring dashboard", readyMessage: "Your employer account is ready. Sign in to post your first role." },
  { key: "open_feed", icon: "🟢", sortOrder: 7, title: "Open Feed creator", kicker: "Live updates", heading: "Post updates your audience follows live", blurb: "Share live updates, short posts and what is happening now, and grow an audience that comes back for every update.", benefits: "Publish short updates and live posts\nBuild a following for your updates\nSee what your audience engages with\nModerate your replies and comments", earnNote: "Creator rewards follow the programme rates set by LedgerlinePress.", loginSubtitle: "Sign in to post and see your audience.", dashboardLabel: "Open Feed dashboard", readyMessage: "Your Open Feed account is ready. Sign in to publish your first update." },
  { key: "savings", icon: "💰", sortOrder: 8, title: "Wealth Builder account", kicker: "Savings and wealth", heading: "Grow your money with clear, secure options", blurb: "Open a Wealth Builder account to explore fixed-term products and deposits, with every term and rate shown before you commit.", benefits: "Compare fixed-term products side by side\nSee every term, rate and maturity date before you commit\nTrack your deposits in one dashboard\nSecure sign-in and clear statements", earnNote: "Rates and terms are set by the product provider and shown before you commit.", loginSubtitle: "Sign in to your wealth dashboard and deposits.", dashboardLabel: "Wealth dashboard", readyMessage: "Your Wealth Builder account is ready. Sign in to explore products." },
  { key: "career_seeker", icon: "💼", sortOrder: 9, title: "Job seeker account", kicker: "CareerBridge jobs", heading: "Find the job you are ready for", blurb: "Search verified roles, apply in a few taps and keep your CV ready so you never miss an opening that fits.", benefits: "Search and apply to verified jobs\nKeep one CV ready for every application\nGet alerts for roles that match your search\nTrack every application in one place", earnNote: "Career services such as CV revamp are available as paid services.", loginSubtitle: "Sign in to apply, track applications and manage your CV.", dashboardLabel: "Job seeker dashboard", readyMessage: "Your job seeker account is ready. Sign in to find your next role." },
  { key: "soko_seller", icon: "🛒", sortOrder: 10, title: "SokoHub seller", kicker: "Marketplace", heading: "Sell to customers who are ready to buy", blurb: "List your products, manage orders and reach shoppers across Kenya with a storefront built for trust.", benefits: "List products with clear photos and prices\nManage orders from one dashboard\nBuild a seller profile customers can trust\nGet paid for completed orders", earnNote: "Seller fees and payouts follow the marketplace rates published by LedgerlinePress.", loginSubtitle: "Sign in to manage listings and orders.", dashboardLabel: "Seller dashboard", readyMessage: "Your seller account is ready. Sign in to create your first listing." },
  { key: "business_connect", icon: "🤝", sortOrder: 11, title: "BizConnect business", kicker: "Business directory", heading: "Get your business found and trusted", blurb: "List your business, share what you offer and connect with customers and partners looking for exactly your services.", benefits: "A business listing with contact details and services\nA profile customers can review and trust\nConnect with buyers and partners\nUpdate your listing whenever your offer changes", earnNote: "Featured listings follow the directory rates set by LedgerlinePress.", loginSubtitle: "Sign in to manage your business listing.", dashboardLabel: "Business dashboard", readyMessage: "Your business account is ready. Sign in to complete your listing." },
  { key: "entertainment", icon: "🎬", sortOrder: 12, title: "Entertainment creator", kicker: "Culture and entertainment", heading: "Create entertainment people return for", blurb: "Share music, film, culture and creator stories with an audience that follows you across every post.", benefits: "Publish stories, reviews and video features\nGrow a following for your creator profile\nSee what your audience watches and shares\nEarn from engagement when programmes are open", earnNote: "Creator earnings follow the programme rates set by LedgerlinePress.", loginSubtitle: "Sign in to publish and track your audience.", dashboardLabel: "Creator dashboard", readyMessage: "Your creator account is ready. Sign in to publish your first piece." },
  { key: "event_organizer", icon: "🎟️", sortOrder: 13, title: "Event organiser", kicker: "EventsHub", heading: "Fill your events with the right people", blurb: "Publish your events, sell tickets and reach people across Kenya who are looking for what you are hosting.", benefits: "Publish events with dates, venues and prices\nSell tickets and track registrations\nReach a community that searches EventsHub every week\nSend updates to attendees", earnNote: "Ticket and promotion fees follow the EventsHub rates set by LedgerlinePress.", loginSubtitle: "Sign in to manage your events and registrations.", dashboardLabel: "Organiser dashboard", readyMessage: "Your organiser account is ready. Sign in to publish your first event." },
];

let ready: Promise<void> | null = null;

/** Creates the table and adds any missing starting rows. Saved rows are never overwritten. */
export function ensurePathways(): Promise<void> {
  ready ??= (async () => {
    const sql = await getSql();
    await sql.query(`create table if not exists account_pathways (
      key text primary key, title text not null default '', kicker text not null default '',
      heading text not null default '', blurb text not null default '', benefits text not null default '',
      earn_note text not null default '', login_subtitle text not null default '',
      dashboard_label text not null default '', ready_message text not null default '',
      icon text not null default '', sort_order int not null default 0, updated_at timestamptz not null default now())`);
    for (const p of SEED) {
      await sql.query(
        `insert into account_pathways (key, title, kicker, heading, blurb, benefits, earn_note, login_subtitle, dashboard_label, ready_message, icon, sort_order)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) on conflict (key) do nothing`,
        [p.key, p.title, p.kicker, p.heading, p.blurb, p.benefits, p.earnNote, p.loginSubtitle, p.dashboardLabel, p.readyMessage, p.icon, p.sortOrder],
      );
    }
  })().catch((err) => {
    ready = null;
    throw err;
  });
  return ready;
}

function rowToPathway(r: any, gates: Record<string, boolean>): Pathway {
  const gateKey = serviceKeyFor(String(r.key));
  return {
    key: String(r.key),
    title: String(r.title || ""),
    kicker: String(r.kicker || ""),
    heading: String(r.heading || ""),
    blurb: String(r.blurb || ""),
    benefits: String(r.benefits || ""),
    earnNote: String(r.earn_note || ""),
    loginSubtitle: String(r.login_subtitle || ""),
    dashboardLabel: String(r.dashboard_label || ""),
    readyMessage: String(r.ready_message || ""),
    icon: String(r.icon || ""),
    sortOrder: Number(r.sort_order) || 0,
    registrationOpen: gates[gateKey] !== false,
  };
}

/** Public pathways (staff excluded). Each one says whether registration is open. */
export async function listPathways(): Promise<Pathway[]> {
  await ensurePathways();
  const sql = await getSql();
  const rows: any[] = await sql`select * from account_pathways where key <> 'admin' order by sort_order, title`;
  const gates = await getRegistrationGates();
  return rows.map((r) => rowToPathway(r, gates));
}

export async function savePathway(key: string, f: Partial<PathwayFields>) {
  await ensurePathways();
  const sql = await getSql();
  const k = String(key || "");
  const exists = await sql`select key from account_pathways where key = ${k} limit 1`;
  if (!exists.length || k === "admin") throw new Error("Unknown account pathway.");
  const s = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max);
  await sql`
    update account_pathways set
      title = ${s(f.title, 120)}, kicker = ${s(f.kicker, 80)}, heading = ${s(f.heading, 160)},
      blurb = ${s(f.blurb, 600)}, benefits = ${s(f.benefits, 1500)}, earn_note = ${s(f.earnNote, 400)},
      login_subtitle = ${s(f.loginSubtitle, 200)}, dashboard_label = ${s(f.dashboardLabel, 80)},
      ready_message = ${s(f.readyMessage, 400)}, icon = ${s(f.icon, 8)}, sort_order = ${Math.round(Number(f.sortOrder) || 0)},
      updated_at = now()
    where key = ${k}
  `;
  return { ok: true };
}
