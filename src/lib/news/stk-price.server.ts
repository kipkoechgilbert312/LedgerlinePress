/**
 * The price of an M-Pesa prompt comes from the database, never from the browser.
 * Each feature may only be priced from its own order table, so a cheap order
 * cannot pay for a different product. Unknown features are refused.
 */
type Query = (sql: string, params: unknown[]) => Promise<any>;

const ORDER_TABLES: Record<string, string[]> = {
  premium: ["premium_orders"],
  courses: ["course_checkout_orders", "courses"],
  newsletter: ["newsletter_orders"],
  tips: ["article_tip_orders"],
  events: ["event_ticket_orders"],
  saved_search_alerts: ["saved_search_alerts"],
  ads: ["ad_orders", "ad_campaigns"],
  cv_boost: ["cv_boost_orders"],
  top_cv_review: ["top_cv_review_orders"],
  partner_direct_sub: ["partner_direct_subscriptions"],
  wallet_deposit: ["user_deposit_intents"],
  market_order: ["market_orders"],
  classified_package: ["classified_user_packages"],
  classified_featured: ["classified_featured_orders"],
  job_premium: ["employer_premium_orders"],
  employer_cv_services: ["employer_premium_orders"],
  employer_career_advice: ["employer_premium_orders"],
  employer_pro: ["employer_premium_orders"],
  resume_search: ["employer_premium_orders"],
  question_results: ["payment_verifications"],
  news_tip_priority: ["news_tips"],
  homepage_slot: ["homepage_sponsored_slots"],
  homepage_takeover: ["homepage_takeovers"],
  directory_verified: ["directory_subscriptions"],
  newsletter_sponsor: ["newsletter_sponsorships"],
  tender_alerts: ["tender_alert_subs"],
  author_membership: ["author_memberships"],
  application_boost: ["application_boosts"],
  cv_upsell: ["cv_upsell_orders"],
  api_license: ["api_licenses"],
  data_reports: ["data_report_purchases"],
  prediction_contest: ["prediction_entries"],
  live_gifts: ["live_gift_orders"],
  classified_bump: ["classified_bump_orders"],
  promoted_post: ["promoted_posts"],
  news_alerts: ["news_alert_subs"],
  lead_credits: ["lead_credit_orders"],
  jobseeker_boost: ["jobseeker_boosts"],
  live_pin: ["live_pins"],
  daily_quiz: ["daily_quiz_entries"],
  polls: ["election_poll_unlocks"],
  predictions: ["football_predictions", "prediction_bets"],
};

const AMOUNTS = ["amount_cents", "total_cents", "gross_cents", "price_cents", "stake_cents"];
const OWNERS = ["user_id", "buyer_user_id", "buyer_id", "from_user_id"];
const SETTLED = ["paid", "applied", "refunded", "cancelled"];
// catalogue rows: their author and status say nothing about this buyer
const CATALOGUE = ["courses", "football_predictions"];

export async function serverPriceCents(q1: Query, featureKey: string, refId: string, userId: string): Promise<number> {
  if (!userId) throw new Error("Sign in to pay.");
  if (featureKey === "author_verify") {
    const s = await q1(`select author_verify_boost_cents as c from site_settings limit 1`, []);
    return Number(s?.c ?? 50000);
  }
  let row: any;
  let table = "";
  for (const t of ORDER_TABLES[featureKey] || []) {
    // a table missing on this install simply has no order
    row = await q1(`select * from ${t} where id = $1`, [refId]).catch(() => null);
    if (row) {
      table = t;
      break;
    }
  }
  if (!row) {
    // self-serve products share one table, matched to their own product key
    row = await q1(`select * from self_serve_orders where id = $1 and product_key = $2`, [refId, featureKey]).catch(() => null);
  }
  if (!row) throw new Error("No order found for this payment. Start the checkout again.");
  if (!CATALOGUE.includes(table)) {
    const owner = String(OWNERS.map((k) => row[k]).find(Boolean) || "");
    if ((owner && owner !== userId) || SETTLED.includes(String(row.status || ""))) {
      throw new Error("This order cannot be paid. Start the checkout again.");
    }
  }
  const cents = Math.round(Number(AMOUNTS.map((k) => row[k]).find((v) => Number(v) > 0) || 0));
  if (!cents) throw new Error("This order has no price. Contact support.");
  return cents;
}
