import { useEffect, useState } from "react";
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getDb } from "@/lib/db";

/** Starting text only; whatever the admin saves replaces it. */
export const COPY_DEFAULTS = {
  events_categories: "Music\nTechnology\nBusiness\nFood & Drink\nHealth\nArt & Design\nSports\nCommunity",
  events_sections: "Happening today ; today ; poster\nThis week ; week ; spotlight\nThis month ; month ; flyer\nComing up next ; soon ; film\nTrending events ; popular ; cards\nMost booked ; popular ; hero\nFeatured events ; featured ; ranked\nSponsored spotlight ; sponsored ; list\nFree to attend ; free ; chips\nTicketed experiences ; paid ; tiles\nBudget friendly ; cheap ; gradient\nPremium experiences ; premium ; midnight\nOnline events ; online ; timeline\nIn person ; inperson ; zigzag\nWeekend plans ; weekend ; magazine\nEvening outings ; evening ; ticket\nMusic and concerts ; music ; snap\nTech meetups ; tech ; mosaic\nBusiness and networking ; business ; bubbles\nFood and drink ; food ; ribbon\nHealth and wellness ; health ; outline\nArt and design ; art ; pastel\nSports action ; sport ; stack\nCommunity gatherings ; community ; banner",
  jobs_sections: "Most viewed jobs ; viewed ; cards\nTrending jobs today ; viewed ; hero\nMost popular jobs ; viewed ; ranked\nRecently added opportunities ; newest ; list\nFresh this week ; newest ; chips\nJust posted ; newest ; tiles\nFeatured jobs ; featured ; gradient\nEditor's picks ; featured ; midnight\nPremium opportunities ; featured ; timeline\nUrgent hiring ; urgent ; zigzag\nApply today ; closing ; magazine\nClosing soon ; closing ; ticket\nLast chance to apply ; closing ; snap\nHighest paying jobs ; salary ; mosaic\nTop salary roles ; salary ; bubbles\nRemote jobs ; remote|hybrid ; ribbon\nWork from home ; remote ; outline\nFull-time careers ; full ; pastel\nPart-time jobs ; part ; stack\nContract work ; contract|consult ; banner\nInternships ; intern|attach ; cards\nGraduate and entry level ; graduate|entry|trainee ; hero\nICT and technology ; ict|software|developer|network|data ; ranked\nSales and marketing ; sales|marketing ; list\nFinance and accounting ; finance|account|audit ; chips\nAdministration and office ; admin|assistant|secretar ; tiles\nNGO and development ; ngo|programme|community ; gradient\nHealth careers ; health|nurse|clinic|medical ; midnight\nTeaching and training ; teach|tutor|train ; timeline\nEngineering jobs ; engineer|technician ; zigzag\nCustomer service ; customer|call cent ; magazine\nLogistics and drivers ; driver|logistic|courier|warehouse ; ticket\nHospitality and tourism ; hotel|chef|waiter|tour ; snap\nManagement and leadership ; manager|supervisor|lead|director ; mosaic",
  "jobsindex_careerbridge": "CareerBridge",
  "jobsindex_find_work_that_fits_your_ambition": "Find work that fits your ambition",
  "jobsindex_verified_employers_across_kenya_and_beyo": "Verified employers across Kenya and beyond. Filter by salary, location and type.",
  "jobsindex_never_pay_to_apply": "Never pay to apply.",
  "jobsindex_open_roles": "open roles ·",
  "jobsindex_career_resources": "Career resources",
  "jobsindex_cv_builder": "CV builder",
  "jobsindex_career_advice": "Career advice",
  "jobsindex_filters": "Filters",
  "jobsindex_employment": "Employment",
  "jobsindex_workplace": "Workplace",
  "jobsindex_experience": "Experience",
  "jobsindex_salary_monthly": "Salary (monthly)",
  "jobsindex_legitimate_employers_never_require_payme": "Legitimate employers never require payment to apply.",
  "jobsindex_reset": "Reset",
  "jobsindex_apply": "Apply",
  "jobsindex_featured_employers": "Featured employers",
  "jobsindex_verified": "Verified",
  "jobsindex_roles_boosted_and_urgent_first": "roles · boosted and urgent first",
  "jobsindex_no_roles_match_these_filters": "No roles match these filters",
  "jobsindex_try_widening_location_or_salary_range": "Try widening location or salary range.",
  "jobsindex_clear_filters": "Clear filters",
  "events_home": "Home /",
  "events_upcoming_events": "Upcoming Events",
  "events_discover_local_experiences_concerts_work": "Discover local experiences — concerts, workshops and meetups near you.",
  "events_clear": "Clear",
  "events_filters": "Filters",
  "events_clear_all": "Clear all",
  "events_categories_label": "Categories",
  "events_date": "Date",
  "events_price": "Price",
  "events_free": "Free",
  "events_paid": "Paid",
  "events_showing": "Showing",
  "events_no_events_match_these_filters": "No events match these filters",
  "events_organizers_publish_through": "Organizers publish through",
  "events_eventshub": "EventsHub",
  "hope_hope_stories": "Hope Stories",
  "hope_this_section_is_currently_unavailable": "This section is currently unavailable.",
  "hope_back_home": "Back home",
  "hope_hope": "Hope",
  "hope_retry": "Retry",
  "hope_no_stories_in_this_category_yet": "No stories in this category yet",
  "hope_try_another_filter_or_check_back_soon": "Try another filter or check back soon.",
  "hope_min_read": "min read",
  "hope_verified": "Verified",
  "hope_min": "min",
  "hope_featured_story": "Featured story",
  "entertainmentindex_entertainment": "Entertainment",
  "entertainmentindex_memes_comedy_viral_moments": "Memes. Comedy. Viral moments.",
  "entertainmentindex_discover_funny_pictures_jokes_and_videos": "Discover funny pictures, jokes and videos. Creators upload and earn from the Creator Studio when enabled by admin.",
  "entertainmentindex_browse_feed": "Browse feed",
  "entertainmentindex_creator_studio": "Creator Studio",
  "entertainmentindex_become_a_creator": "Become a creator",
  "entertainmentindex_search": "Search",
  "entertainmentindex_no_published_updates": "No published updates",
  "entertainmentindex_new_memes_jokes_and_clips_will_appear_he": "New memes, jokes and clips will appear here when they are published.",
  "entertainmentindex_sponsored": "Sponsored",
  "entertainmentindex_featured": "Featured",
  "entertainmentindex_views": "views ·",
  "entertainmentindex_likes": "likes",
  "entertainmentindex_like": "Like",
  "entertainmentindex_share": "Share",
  "entertainmentindex_open": "Open",
  "categoriesindex_categories": "Categories",
  "categoriesindex_editorial_sections_across_the_platform": "Editorial sections across the platform.",
  "categoriesindex_no_categories_configured_yet": "No categories configured yet.",
  "index_discover": "Discover",
  "index_open_discover": "Open Discover →",
  "index_explore_the_platform": "Explore the platform",
  "index_open_discover_2": "Open Discover",
  "discover_discovery": "Discovery",
  "discover_discover": "Discover",
  "discover_news_jobs_memes_entertainment_and_commun": "News, jobs, memes, entertainment and community — mixed intelligently so you can move across the whole platform.",
  "discover_nothing_to_discover_yet": "Nothing to discover yet",
  "discover_publish_stories_jobs_or_entertainment_th": "Publish stories, jobs or entertainment — they will appear here automatically.",
  "discover_back_to_home": "Back to home →",
  "reporters_no_published_community_reports_yet": "No published community reports yet.",
  "reporters_share": "↗ Share",
  "reporters_you_may_also_like": "You may also like",
  "more_loading_channels": "Loading channels…",
  "more_our_social_channels_will_appear_here_soo": "Our social channels will appear here soon.",
  "cvbuilder_services": "← Services",
  "cvbuilder_review_free_download_for": "Your polished CV:",
  "cvbuilder_ats_optimization": "ATS optimization",
  "cvbuilder_check_how_applicant_tracking_systems_wil": "Check how applicant tracking systems will read your CV, then paste a job description to align keywords.",
  "cvbuilder_ats_readiness": "ATS readiness",
  "cvbuilder_grade": "Grade",
  "cvbuilder_next_steps": "Next steps",
  "cvbuilder_detected_terms": "Detected terms:",
  "cvbuilder_match_a_job_description": "Match a job description",
  "cvbuilder_match": "Match",
  "cvbuilder_missing_keywords_to_weave_in": "Missing keywords to weave in:",
  "cvbuilder_matched": "Matched:",
  "cvbuilder_choose_a_premium_template": "Choose a premium template",
  "cvbuilder_layouts_inspired_by_professional_executi": "Designs that help your strengths stand out.",
  "cvbuilder_cv_fonts_sizes": "CV fonts & sizes",
  "cvbuilder_choose_how_your_cv_looks_subheadings_sec": "Choose how your CV looks. Subheadings (section titles like Experience) use the heading font and size.",
  "cvbuilder_body_font": "Body font",
  "cvbuilder_heading_font": "Heading font",
  "cvbuilder_name_size_pt": "Name size (pt)",
  "cvbuilder_section_heading_size_pt": "Section heading size (pt)",
  "cvbuilder_body_text_size_pt": "Body text size (pt)",
  "cvbuilder_line_height": "Line height",
  "cvbuilder_section_spacing_px": "Section spacing (px)",
  "cvbuilder_professional_experience": "Professional experience",
  "cvbuilder_role": "Role",
  "cvbuilder_add_subsection": "+ Add subsection",
  "cvbuilder_add_role": "+ Add role",
  "cvbuilder_skills_and_competence": "Skills and competence",
  "cvbuilder_education": "Education",
  "cvbuilder_add_education": "+ Add education",
  "cvbuilder_referees": "Referees",
  "cvbuilder_add_referees_if_available_leave_blank_to": "Add referees if available. Leave blank to show “Available upon request.”",
  "cvbuilder_add_referee": "+ Add referee",
  "cvbuilder_preview_cv": "Preview CV",
  "cvbuilder_edit_details": "Edit details",
  "cvbuilder_continue_to_payment": "Continue to payment (",
  "cvbuilder_grade_2": "(grade",
  "cvbuilder_preview_shows_a_notice_bar_paid_download": "Preview shows a notice bar. Paid download has no watermark and matches this layout.",
  "cvbuilder_payment": "Payment",
  "cvbuilder_amount": "Amount:",
  "cvbuilder_after_payment_is_confirmed_your_cv_downl": ". After payment is confirmed, your CV downloads to this device and is emailed to the order address. M-Pesa and PayPal can confirm automatically.",
  "cvbuilder_till": "Till:",
  "cvbuilder_paybill": "· Paybill:",
  "cvbuilder_phone": "· Phone:",
  "cvbuilder_pay_with_m_pesa_stk": "Pay with M-Pesa (STK)",
  "cvbuilder_you_will_be_redirected_to_paypal_to_comp": "You will be redirected to PayPal to complete payment. Return here to download after confirmation.",
  "cvbuilder_pay_with_paypal": "Pay with PayPal",
  "cvbuilder_paypal_is_not_configured_by_ledgerlinepr": "PayPal is not configured by LedgerlinePress yet.",
  "cvbuilder_transfer_to_the_bank_account_published_b": "Transfer to the bank account published by the desk, then enter the reference below.",
  "cvbuilder_submit_bank_reference": "Submit bank reference",
  "cvbuilder_submit_crypto_reference": "Submit crypto reference",
  "cvbuilder_back_to_preview": "Back to preview",
  "category_nothing_published_in_this_section_yet_ch": "Nothing published in this section yet. Check back soon.",
  "category_reads": "reads",
  "category_section": "Section",
  "category_this_section_is_loading_or_has_no_publis": "This section is loading or has no published stories yet.",
  "category_front_page": "Front page",
  "homecards_top_story": "Top story",
  "homelayouts_reads": "reads",
  "homelayouts_vs": "VS",
  "homelayouts_featured": "Featured",
  "homelayouts_fr": "FR",
  "homelayouts_front_page": "Front page",
  "homelayouts_story": "Story",
  "homelayouts_section": "Section",
  "homelayouts_reads_2": "Reads",
  "homelayouts_shares": "Shares",
  "homelayouts_reads_3": "reads · #",
  "homerecipesstrip_ledgerline_kitchen": "Ledgerline kitchen",
  "homerecipesstrip_yummy_recipes_to_cook_today": "Yummy recipes to cook today",
  "homerecipesstrip_all_recipes": "All recipes →",
  "homerecipesstrip_min": "min",
  "homepageemployerstrip_careerbridge": "CareerBridge",
  "homepageemployerstrip_hiring_now": "Hiring now",
  "homepageemployerstrip_all_jobs": "All jobs →",
  "homepageemployerstrip_career_advice_from_employers": "Career advice from employers",
  "homepageemployerstrip_build_your_cv": "Build your CV",
  "homepageemployerstrip_seeker_dashboard": "Seeker dashboard",
  "homepageemployerstrip_employer_dashboard": "Employer dashboard",
  "homepageemployerstrip_register_as_employer": "Register as employer",
  "homepagehabitwidgets_breaking": "Breaking",
  "homepagehabitwidgets_sound": "Sound",
  "homepagehabitwidgets_unlock_full_briefing": "Unlock full briefing",
  "homepagehabitwidgets_sign_in": "Sign in",
  "homepagehabitwidgets_to_start_a_visit_streak_and_earn_rewards": "to start a visit streak and earn rewards.",
  "homepagehabitwidgets_days": "days",
  "homepagehabitwidgets_longest": "Longest:",
  "homepagehabitwidgets_check_in_today": "Check in today",
  "homepagehabitwidgets_fuel_weather_and_rates_appear_when_admin": "Fuel, weather and rates appear when admin publishes a snapshot.",
  "homepagehabitwidgets_petrol": "Petrol:",
  "homepagehabitwidgets_diesel": "Diesel:",
  "homepagehabitwidgets_usd": "USD:",
  "homepagehabitwidgets_sponsored_by": "Sponsored by",
  "homepagehabitwidgets_support_this_writer": "Support this writer",
  "homepagehabitwidgets_good_morning_sponsored": "Good morning · Sponsored",
  "homepagehabitwidgets_learn_more": "Learn more",
  "homepagerevenuewidgets_explore_ledgerline": "Explore Ledgerline",
  "homepagerevenuewidgets_latest_classifieds": "Latest classifieds",
  "homepagerevenuewidgets_see_all": "See all",
  "homepagerevenuewidgets_featured": "Featured",
  "homepagerevenuewidgets_learn_something_new": "Learn something new",
  "homepagerevenuewidgets_all_courses": "All courses",
  "homepagerevenuewidgets_trusted_local_businesses": "Trusted local businesses",
  "homepagerevenuewidgets_directory": "Directory",
  "homepagerevenuewidgets_verified": "Verified",
  "homepagerevenuewidgets_stay_ahead": "Stay ahead",
  "homepagerevenuewidgets_free_tips_or_paid_digests_you_choose": "Free tips or paid digests — you choose.",
  "homepagerevenuewidgets_join_the_newsletter": "Join the newsletter",
  "homepagerevenuewidgets_grow_with_us": "Grow with us",
  "homepagerevenuewidgets_offer_a_service_request_a_managed_space_": "Offer a service? Request a managed space on Ledgerline.",
  "homepagerevenuewidgets_request_a_space": "Request a space",
  cv_home_kicker: "Your next chapter",
  cv_why_points: "🎓 Turn coursework and attachments into real strengths\n🎯 Speak the language of the job advert\n✨ Choose a design that looks the part\n🚀 Be ready the moment a vacancy opens",
  more_kicker: "Stay in the loop",
  discover_title: "Find your next favourite story",
  discover_text: "Fresh angles, useful guides and people worth knowing.",
  reporters_title: "Your street has a story",
  reporters_text: "See it, report it, and help your community be heard.",
  section_styles: "politics | magazine | Power, decisions and what they mean for you\nbusiness | grid | Money moves, markets and ideas that pay\nsport | spotlight | The wins, the drama and the names to watch\nworld | timeline | The global stories reaching home\nentertainment | spotlight | Stars, screens and the talk of the moment\nculture | magazine | The way we live, create and celebrate\nhealth | grid | Clear information for a stronger you\ntechnology | grid | Tools and breakthroughs changing tomorrow\nlocal | timeline | What is happening near you\nhope | magazine | Real people, real comebacks\nevents | grid | Make your next plan\njobs | timeline | Your next opportunity starts here",
  cv_home_title: "That job has your name on it",
  cv_home_text: "Stop being overlooked. Turn what you have studied, built and done into a CV that makes employers want to meet you.",
  cv_home_button: "Build my winning CV",
  cv_home_points: "🎓 No experience yet? Your projects and attachments can speak for you\n🎯 Aim every line at the job you really want\n✨ Stand out with a sharp, professional design\n🚀 Apply today while the opening is still open",
  cv_page_title: "Make them call you for the interview",
  cv_page_text: "You have worked for your skills. Give them a CV that gets them noticed.",
  more_title: "Never miss an opening",
  more_text: "Jobs, breaking stories and recipes, delivered where you already chat.",
  home_open_roles_career_moves_and_opportunities_near_you: "Open roles, career moves and opportunities near you.",
  home_events_tenders_and_community_openings: "Events, tenders and community openings.",
  home_curated_for_you: "Curated for you",
  home_discover_more: "Discover more",
  home_sponsored_promoted: "Sponsored & promoted",
  home_featured_placements: "Featured placements",
  home_guides_and_moves_for_your_next_role: "Guides and moves for your next role.",
  home_founders_and_builders_to_watch: "Founders and builders to watch.",
  home_technology_shaping_tomorrow: "Technology shaping tomorrow.",
  home_breaking_across_ledgerline: "Breaking across Ledgerline",
  home_most_read_right_now: "Most read right now",
  home_your_neighbourhood: "Your neighbourhood",
  home_watch_and_read_the_buzz: "Watch and read the buzz",
  home_markets_and_money: "Markets and money",
  home_both_sides_side_by_side: "Both sides, side by side",
  home_front_page_digest: "Front page digest",
  home_voices_and_columns: "Voices and columns",
  home_good_news_that_lifts_you: "Good news that lifts you",
  home_for_you_across_ledgerline: "For you across Ledgerline",
  mag_home_quizzes: "Test yourself",
  mag_home_play: "Play quiz",
  mag_home_galleries: "In pictures",
  mag_home_badges: "Reader badges",
  mag_home_write: "Have a story to tell?",
  mag_home_apply: "Write for us",
  home_keep_exploring: "Keep exploring",
  // Services listing
  services_eyebrow: "Career and writing services",
  services_title: "Get the CV that gets you interviews",
  services_intro: "Employers decide in seconds. Our career specialists present your experience clearly, confidently and in the language recruiters look for, so every application earns the response it deserves.",
  services_perks: "Written by career specialists | Every service is reviewed by our desk before it reaches you.\nPay securely with M-Pesa | Pay once from your phone. No hidden fees.\nDelivered to your inbox | Finished files are sent to the email you order with.",
};
export type CopyKey = keyof typeof COPY_DEFAULTS;

async function rows(sql: string, params: any[] = []): Promise<any[]> {
  const db = await getDb();
  const r: any = await db.query(sql, params);
  return r?.rows ?? r ?? [];
}
const ensure = () => rows("create table if not exists site_copy (key text primary key, value text not null)");
async function assertAdmin(ctx: any) {
  const found = await rows("select role from profiles where user_id = $1 limit 1", [ctx.userId]);
  if (!["admin", "super_admin"].includes(found[0]?.role)) throw new Error("Admins only");
}

export const getCopyFn = createServerFn({ method: "GET" }).handler(async () => {
  await ensure();
  const saved = await rows("select key, value from site_copy");
  return { ...COPY_DEFAULTS, ...Object.fromEntries(saved.map((r) => [r.key, r.value])) } as Record<CopyKey, string>;
});

export const saveCopyFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { copy: Record<string, string>; price?: number }) => d)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    await ensure();
    for (const k of Object.keys(COPY_DEFAULTS)) {
      if (typeof data.copy[k] !== "string") continue;
      await rows("insert into site_copy (key, value) values ($1,$2) on conflict (key) do update set value = excluded.value", [k, data.copy[k].slice(0, 6000)]);
    }
    if (data.price && data.price > 0) {
      await rows("insert into premium_services (id, slug, title, service_type, price_cents) values ('svc-cv-builder','cv-builder','Professional CV builder','cv_builder',$1) on conflict (slug) do update set price_cents = excluded.price_cents", [Math.round(data.price * 100)]);
    }
    return { ok: true };
  });

/** Adds any missing top-bar links; existing ones are switched back on. */
export const restoreTopNavFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const items = [["For you", "/"], ["Discover", "/discover"], ["Community Reporters", "/reporters"], ["More", "/more"]];
    for (const [i, [label, href]] of items.entries()) {
      const found = await rows("update site_nav_links set enabled = true where href = $1 and location in ('top','both') returning id", [href]);
      if (!found.length) {
        await rows("insert into site_nav_links (id, label, href, location, enabled, sort_order) values ($1,$2,$3,'top',true,$4) on conflict (id) do update set enabled = true", [`top-core-${i}`, label, href, i + 1]);
      }
    }
    return { ok: true };
  });

export function useCopy() {
  const [copy, setCopy] = useState<Record<CopyKey, string>>(COPY_DEFAULTS);
  useEffect(() => {
    // Merge with defaults so keys missing from the saved copy never come back undefined.
    void getCopyFn().then((c: any) => setCopy({ ...COPY_DEFAULTS, ...(c || {}) })).catch(() => null);
  }, []);
  return copy;
}

let cached: Promise<Record<CopyKey, string>> | null = null;
/** One editable piece of text; all instances share a single request. */
export function T({ k }: { k: CopyKey }) {
  const [v, setV] = useState<string>(COPY_DEFAULTS[k]);
  useEffect(() => {
    if (!cached) {
      cached = getCopyFn().catch(() => {
        cached = null;
        return COPY_DEFAULTS as Record<CopyKey, string>;
      }) as Promise<Record<CopyKey, string>>;
    }
    // Keys missing from the saved copy fall back to the built-in default.
    void cached.then((c) => setV((c as any)?.[k] ?? COPY_DEFAULTS[k]));
  }, [k]);
  return v;
}


/** The CV builder's download price, read by the website settings page. */
export const getCvPriceFn = createServerFn({ method: "GET" }).handler(async () => {
  const r = await rows("select price_cents from premium_services where slug = 'cv-builder' limit 1");
  return { priceKes: r[0] ? Math.round(Number(r[0].price_cents) / 100) : null };
});

/** Saves the CV builder download price in whole shillings. Admins only. */
export const saveCvPriceFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { priceKes: number }) => d)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const kes = Math.round(Number(data.priceKes));
    if (!Number.isFinite(kes) || kes < 1 || kes > 1000000) throw new Error("Enter a price between KES 1 and KES 1,000,000.");
    await rows(
      "insert into premium_services (id, slug, title, service_type, price_cents) values ('svc-cv-builder','cv-builder','Professional CV builder','cv_builder',$1) on conflict (slug) do update set price_cents = excluded.price_cents",
      [kes * 100],
    );
    return { ok: true, priceKes: kes };
  });
