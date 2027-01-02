/**
 * Email, SEO, Analytics, timezone, logos, country CPM, ad slots.
 */
import { getSql } from "@/lib/db";
import { categoriesForSave } from "@/lib/news/categories";

function text(v: unknown) { return v == null ? "" : String(v); }
function num(v: unknown) { const n = typeof v === "number" ? v : Number(v); return Number.isFinite(n) ? n : 0; }
function flag(v: unknown) { return v === true || v === "t" || v === "true" || v === 1; }

export type ExtraSettings = {
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpPassword: string;
  smtpFromEmail: string;
  smtpFromName: string;
  smtpSecure: boolean;
  seoTitleSuffix: string;
  seoDefaultTitle: string;
  seoDefaultDescription: string;
  seoKeywords: string;
  seoRobots: string;
  googleAnalyticsId: string;
  googleTagManagerId: string;
  timezone: string;
  dateFormat: string;
  timeFormat: string;
  faviconUrl: string;
  logoUrl: string;
  footerLogoUrl: string;
  emailLogoUrl: string;
  adHeader: string;
  adInArticle: string;
  adSidebar: string;
  adFooter: string;
  adSticky: string;
  adToc: string;
  adblockMessage: string;
  adblockDetection: boolean;
  cpmEnabled: boolean;
  cpmDefaultCents: number;
  enableToc: boolean;
  enableFaqSchema: boolean;
  enableDarkMode: boolean;
  twitterHandle: string;
  paidViewMinSeconds: number;
  paidViewMaxPerIp: number;
  paidViewBlockVpn: boolean;
  paidViewBlockAdblock: boolean;
  recaptchaSiteKey: string;
  recaptchaSecretKey: string;
  recaptchaMinScore: number;
  recaptchaOnLogin: boolean;
  recaptchaOnRegister: boolean;
  recaptchaOnContact: boolean;
  recaptchaOnView: boolean;
  cookieBarEnabled: boolean;
  cookieBarText: string;
  customHeadHtml: string;
  customFooterHtml: string;
  googleOauthClientId: string;
  googleOauthClientSecret: string;
  facebookAppId: string;
  mailchimpApiKey: string;
  mailchimpListId: string;
  // Dual image support (URL paste + direct uploads)
  allowImageUrls: boolean;
  allowImageUploads: boolean;
  s3Endpoint: string;
  s3Bucket: string;
  s3Region: string;
  s3AccessKey: string;
  s3SecretKey: string;
  s3PublicBase: string;
  maxUploadMb: number;
  // Global payments & receiving accounts
  allowedWithdrawalMethods: string;
  receivingMpesaTill: string;
  receivingMpesaPaybill: string;
  receivingMpesaPaybillAccount: string;
  receivingMpesaPhone: string;
  receivingBankName: string;
  receivingBankAccountName: string;
  receivingBankAccountNumber: string;
  receivingBankBranch: string;
  receivingPaypalEmail: string;
  receivingNotes: string;
  autoPayoutPrefer: string;
  // Extra analytics
  analyticsCustomHead: string;
  analyticsCustomBody: string;
  facebookPixelId: string;
  clarityProjectId: string;
  servicesAutoConfirm: boolean;
  servicesAutoDownload: boolean;
  cvSectionOrder: string;
  servicePaymentMethods: string;
  paypalAutoConfirmServices: boolean;
  taxEnabled: boolean;
  taxVatRateBps: number;
  taxPricesIncludeVat: boolean;
  kraPin: string;
  kraVatNumber: string;
  companyLegalName: string;
  companyAddress: string;
  companyLogoUrl: string;
  companyStampUrl: string;
  receiptEmailEnabled: boolean;
  etimsEnabled: boolean;
  etimsAutoSubmit: boolean;
  etimsApiBase: string;
  etimsUsername: string;
  etimsPassword: string;
  etimsBranchId: string;
  etimsDeviceSerial: string;
  jobCvPopupEnabled: boolean;
  jobCvPopupText: string;
  cvMatchApplyMin: number;
  cvMatchRevampBelow: number;
  requirePaidCvToApply: boolean;
  coverLetterEnabled: boolean;
  coverLetterFree: boolean;
  coverLetterPriceCents: number;
  cvBuilderFree: boolean;
  /** Show rotating ads on the public CV builder page */
  cvBuilderAdsEnabled: boolean;
  fxBaseCurrency: string;
  fxManualRates: string;
  fxApiUrl: string;
  countryPaymentMap: string;
  contentCheckEnabled: boolean;
  contentAutoApprove: boolean;
  contentRequireImages: boolean;
  contentMinImages: number;
  contentMaxPlagiarismPct: number;
  contentMaxAiPct: number;
  contentMinUniquenessPct: number;
  contentSpellMaxIssues: number;
  contentProvider: string;
  contentApiKey: string;
  contentApiSecret: string;
  contentApiUsername: string;
  contentApiBaseUrl: string;
  contentApiExtraJson: string;
  contentCheckOnSubmit: boolean;
  employerPremiumEnabled: boolean;
  employerPremiumPlans: string;
  jobDefaultExpiryDays: number;
  jobNearExpiryDays: number;
  autoShortlistEnabled: boolean;
  autoShortlistMinScore: number;
  autoRejectBelowScore: number;
  autoRejectEmailEnabled: boolean;
  autoShortlistEmailEnabled: boolean;
  rejectEmailTemplate: string;
  shortlistEmailTemplate: string;
  jobsAdsEnabled: boolean;
  jobsAdsEveryN: number;
  jobsAdsenseSlot: string;
  jobsAdHtml: string;
  jobPostFeeCents: number;
  jobPremiumFeeCents: number;
  jobPremiumDays: number;
  jobPostRequiresPayment: boolean;
  authorsCanPostJobs: boolean;
  contextualAdsEnabled: boolean;
  contextualAdsMap: string;
  relatedJobsAdsEnabled: boolean;
  relatedJobsAdsLimit: number;
  adRotationEnabled: boolean;
  adRotationIntervalSec: number;
  adRotationMode: string;
  adRotationPool: string;
  requireEmailVerification: boolean;
  requirePhoneOtp: boolean;
  requireCaptcha: boolean;
  profileAutoApprove: boolean;
  minAuthorAge: number;
  strongPasswordRequired: boolean;
  inArticleAdsEnabled: boolean;
  inArticleAdsEveryNBlocks: number;
  awardPerApprovedPost: boolean;
  awardPerPostCents: number;
  emailTopicsJson: string;
  adminMessageEmail: boolean;
  authorMessageEmail: boolean;
  sourcesEnabled: boolean;
  maxAuthorTopics: number;
  topicEditDays: number;
  allowedCategories: string;
  enabledEditors: string;
  defaultEditor: string;
  tagsEnabled: boolean;
  footballEnabled: boolean;
  footballApiProvider: string;
  footballApiBaseUrl: string;
  footballApiKey: string;
  footballApiHost: string;
  footballApiExtraHeaders: string;
  footballCacheSeconds: number;
  footballLeagues: string;
  footballShowOnHome: boolean;
  footballTeamsJson: string;
  recipesEnabled: boolean;
  articleFormatEnabled: boolean;
  googleSiteVerification: string;
  bingSiteVerification: string;
  yandexVerification: string;
  organizationDescription: string;
  organizationSameAs: string;
  defaultOgImage: string;
};

export async function readExtraSettings(): Promise<ExtraSettings> {
  const sql = await getSql();
  const rows = await sql`select * from site_settings where id = 1`;
  const r = (rows[0] || {}) as Record<string, any>;
  return {
    smtpHost: text(r.smtp_host),
    smtpPort: num(r.smtp_port) || 587,
    smtpUser: text(r.smtp_user),
    smtpPassword: text(r.smtp_password) ? "••••••••" : "",
    smtpFromEmail: text(r.smtp_from_email),
    smtpFromName: text(r.smtp_from_name),
    smtpSecure: flag(r.smtp_secure),
    seoTitleSuffix: text(r.seo_title_suffix),
    seoDefaultTitle: text(r.seo_default_title),
    seoDefaultDescription: text(r.seo_default_description),
    seoKeywords: text(r.seo_keywords),
    seoRobots: text(r.seo_robots) || "index,follow",
    googleAnalyticsId: text(r.google_analytics_id),
    googleTagManagerId: text(r.google_tag_manager_id),
    timezone: text(r.timezone) || "Africa/Nairobi",
    dateFormat: text(r.date_format) || "DD MMM YYYY",
    timeFormat: text(r.time_format) || "HH:mm",
    faviconUrl: text(r.favicon_url) || "/favicon.svg",
    logoUrl: text(r.logo_url) || "/logo.png",
    footerLogoUrl: text(r.footer_logo_url),
    emailLogoUrl: text(r.email_logo_url),
    adHeader: text(r.ad_header),
    adInArticle: text(r.ad_in_article),
    adSidebar: text(r.ad_sidebar),
    adFooter: text(r.ad_footer),
    adSticky: text(r.ad_sticky),
    adToc: text(r.ad_toc),
    adblockMessage: text(r.adblock_message) || "Please disable your ad blocker to support our writers.",
    adblockDetection: flag(r.adblock_detection),
    cpmEnabled: flag(r.cpm_enabled),
    cpmDefaultCents: num(r.cpm_default_cents) || 50,
    enableToc: r.enable_toc == null ? true : flag(r.enable_toc),
    enableFaqSchema: r.enable_faq_schema == null ? true : flag(r.enable_faq_schema),
    enableDarkMode: r.enable_dark_mode == null ? true : flag(r.enable_dark_mode),
    twitterHandle: text(r.twitter_handle),
    paidViewMinSeconds: num(r.paid_view_min_seconds) || 15,
    paidViewMaxPerIp: num(r.paid_view_max_per_ip) || 3,
    paidViewBlockVpn: r.paid_view_block_vpn == null ? true : flag(r.paid_view_block_vpn),
    paidViewBlockAdblock: r.paid_view_block_adblock == null ? true : flag(r.paid_view_block_adblock),
    recaptchaSiteKey: text(r.recaptcha_site_key),
    recaptchaSecretKey: text(r.recaptcha_secret_key) ? "••••••••" : "",
    recaptchaMinScore: Number(r.recaptcha_min_score) || 0.5,
    recaptchaOnLogin: flag(r.recaptcha_on_login),
    recaptchaOnRegister: r.recaptcha_on_register == null ? true : flag(r.recaptcha_on_register),
    recaptchaOnContact: r.recaptcha_on_contact == null ? true : flag(r.recaptcha_on_contact),
    recaptchaOnView: flag(r.recaptcha_on_view),
    cookieBarEnabled: r.cookie_bar_enabled == null ? true : flag(r.cookie_bar_enabled),
    cookieBarText: text(r.cookie_bar_text),
    customHeadHtml: text(r.custom_head_html),
    customFooterHtml: text(r.custom_footer_html),
    googleOauthClientId: text(r.google_oauth_client_id),
    googleOauthClientSecret: text(r.google_oauth_client_secret) ? "••••••••" : "",
    facebookAppId: text(r.facebook_app_id),
    mailchimpApiKey: text(r.mailchimp_api_key) ? "••••••••" : "",
    mailchimpListId: text(r.mailchimp_list_id),
    allowImageUrls: r.allow_image_urls == null ? true : flag(r.allow_image_urls),
    allowImageUploads: r.allow_image_uploads == null ? true : flag(r.allow_image_uploads),
    s3Endpoint: text(r.s3_endpoint),
    s3Bucket: text(r.s3_bucket),
    s3Region: text(r.s3_region) || "auto",
    s3AccessKey: text(r.s3_access_key) ? "••••••••" : "",
    s3SecretKey: text(r.s3_secret_key) ? "••••••••" : "",
    s3PublicBase: text(r.s3_public_base),
    maxUploadMb: num(r.max_upload_mb) || 8,
    allowedWithdrawalMethods: text(r.allowed_withdrawal_methods) || '["mpesa","bank","paypal"]',
    receivingMpesaTill: text(r.receiving_mpesa_till),
    receivingMpesaPaybill: text(r.receiving_mpesa_paybill),
    receivingMpesaPaybillAccount: text(r.receiving_mpesa_paybill_account),
    receivingMpesaPhone: text(r.receiving_mpesa_phone),
    receivingBankName: text(r.receiving_bank_name),
    receivingBankAccountName: text(r.receiving_bank_account_name),
    receivingBankAccountNumber: text(r.receiving_bank_account_number),
    receivingBankBranch: text(r.receiving_bank_branch),
    receivingPaypalEmail: text(r.receiving_paypal_email),
    receivingNotes: text(r.receiving_notes),
    autoPayoutPrefer: text(r.auto_payout_prefer) || "mpesa",
    analyticsCustomHead: text(r.analytics_custom_head),
    analyticsCustomBody: text(r.analytics_custom_body),
    facebookPixelId: text(r.facebook_pixel_id),
    clarityProjectId: text(r.clarity_project_id),
    servicesAutoConfirm: r.services_auto_confirm === undefined || r.services_auto_confirm === null ? true : flag(r.services_auto_confirm),
    servicesAutoDownload: r.services_auto_download === undefined || r.services_auto_download === null ? true : flag(r.services_auto_download),
    cvSectionOrder: text(r.cv_section_order) || '["header","summary","skillsProfile","experience","competence","education","languages","certifications","referees"]',
    servicePaymentMethods: text(r.service_payment_methods) || '["mpesa","paypal","bank"]',
    paypalAutoConfirmServices: r.paypal_auto_confirm_services === undefined || r.paypal_auto_confirm_services === null ? true : flag(r.paypal_auto_confirm_services),
    taxEnabled: r.tax_enabled === undefined || r.tax_enabled === null ? true : flag(r.tax_enabled),
    taxVatRateBps: num(r.tax_vat_rate_bps) || 1600,
    taxPricesIncludeVat: r.tax_prices_include_vat === undefined || r.tax_prices_include_vat === null ? true : flag(r.tax_prices_include_vat),
    kraPin: text(r.kra_pin),
    kraVatNumber: text(r.kra_vat_number),
    companyLegalName: text(r.company_legal_name),
    companyAddress: text(r.company_address),
    companyLogoUrl: text(r.company_logo_url),
    companyStampUrl: text(r.company_stamp_url),
    receiptEmailEnabled: r.receipt_email_enabled === undefined || r.receipt_email_enabled === null ? true : flag(r.receipt_email_enabled),
    etimsEnabled: flag(r.etims_enabled),
    etimsAutoSubmit: flag(r.etims_auto_submit),
    etimsApiBase: text(r.etims_api_base) || "https://etims-api-sbx.kra.go.ke",
    etimsUsername: text(r.etims_username),
    etimsPassword: text(r.etims_password) ? "••••••••" : "",
    etimsBranchId: text(r.etims_branch_id) || "00",
    etimsDeviceSerial: text(r.etims_device_serial),
    jobCvPopupEnabled: r.job_cv_popup_enabled === undefined || r.job_cv_popup_enabled === null ? true : flag(r.job_cv_popup_enabled),
    jobCvPopupText: text(r.job_cv_popup_text),
    cvMatchApplyMin: num(r.cv_match_apply_min) || 70,
    cvMatchRevampBelow: num(r.cv_match_revamp_below) || 65,
    requirePaidCvToApply: r.require_paid_cv_to_apply === undefined || r.require_paid_cv_to_apply === null ? true : flag(r.require_paid_cv_to_apply),
    coverLetterEnabled: r.cover_letter_enabled === undefined || r.cover_letter_enabled === null ? true : flag(r.cover_letter_enabled),
    coverLetterFree: flag(r.cover_letter_free),
    coverLetterPriceCents: num(r.cover_letter_price_cents) || 150000,
    cvBuilderFree: flag(r.cv_builder_free),
    cvBuilderAdsEnabled:
      r.cv_builder_ads_enabled === undefined || r.cv_builder_ads_enabled === null
        ? true
        : flag(r.cv_builder_ads_enabled),
    fxBaseCurrency: text(r.fx_base_currency) || "KES",
    fxApiUrl: text(r.fx_api_url) || "https://open.er-api.com/v6/latest/KES",
    fxManualRates: (() => {
      const v = r.fx_manual_rates;
      if (v == null || v === "") return "{}";
      if (typeof v === "object") return JSON.stringify(v);
      const s = String(v);
      return s && s !== "[object Object]" ? s : "{}";
    })(),
    countryPaymentMap: text(r.country_payment_map) || '{"KE":["mpesa","paypal","bank"],"DEFAULT":["paypal","bank"]}',
    contentCheckEnabled: r.content_check_enabled === undefined || r.content_check_enabled === null ? true : flag(r.content_check_enabled),
    contentAutoApprove: flag(r.content_auto_approve),
    contentRequireImages: r.content_require_images === undefined || r.content_require_images === null ? true : flag(r.content_require_images),
    contentMinImages: num(r.content_min_images) || 1,
    contentMaxPlagiarismPct: num(r.content_max_plagiarism_pct) || 15,
    contentMaxAiPct: num(r.content_max_ai_pct) || 40,
    contentMinUniquenessPct: num(r.content_min_uniqueness_pct) || 85,
    contentSpellMaxIssues: num(r.content_spell_max_issues) || 5,
    contentProvider: text(r.content_provider) || "none",
    contentApiKey: text(r.content_api_key) ? "••••••••" : "",
    contentApiSecret: text(r.content_api_secret) ? "••••••••" : "",
    contentApiUsername: text(r.content_api_username),
    contentApiBaseUrl: text(r.content_api_base_url),
    contentApiExtraJson: text(r.content_api_extra_json) || "{}",
    contentCheckOnSubmit: r.content_check_on_submit === undefined || r.content_check_on_submit === null ? true : flag(r.content_check_on_submit),
    employerPremiumEnabled: r.employer_premium_enabled === undefined || r.employer_premium_enabled === null ? true : flag(r.employer_premium_enabled),
    employerPremiumPlans: text(r.employer_premium_plans),
    jobDefaultExpiryDays: num(r.job_default_expiry_days) || 30,
    jobNearExpiryDays: num(r.job_near_expiry_days) || 7,
    autoShortlistEnabled: r.auto_shortlist_enabled === undefined || r.auto_shortlist_enabled === null ? true : flag(r.auto_shortlist_enabled),
    autoShortlistMinScore: num(r.auto_shortlist_min_score) || 70,
    autoRejectBelowScore: num(r.auto_reject_below_score) || 65,
    autoRejectEmailEnabled: r.auto_reject_email_enabled === undefined || r.auto_reject_email_enabled === null ? true : flag(r.auto_reject_email_enabled),
    autoShortlistEmailEnabled: r.auto_shortlist_email_enabled === undefined || r.auto_shortlist_email_enabled === null ? true : flag(r.auto_shortlist_email_enabled),
    rejectEmailTemplate: text(r.reject_email_template),
    shortlistEmailTemplate: text(r.shortlist_email_template),
    jobsAdsEnabled: flag(r.jobs_ads_enabled),
    jobsAdsEveryN: num(r.jobs_ads_every_n) || 3,
    jobsAdsenseSlot: text(r.jobs_adsense_slot),
    jobsAdHtml: text(r.jobs_ad_html),
    jobPostFeeCents: num(r.job_post_fee_cents),
    jobPremiumFeeCents: num(r.job_premium_fee_cents),
    jobPremiumDays: num(r.job_premium_days) || 14,
    jobPostRequiresPayment: flag(r.job_post_requires_payment),
    authorsCanPostJobs: flag(r.authors_can_post_jobs),
    contextualAdsEnabled: r.contextual_ads_enabled === undefined || r.contextual_ads_enabled === null ? true : flag(r.contextual_ads_enabled),
    contextualAdsMap: text(r.contextual_ads_map) || "{}",
    relatedJobsAdsEnabled: r.related_jobs_ads_enabled === undefined || r.related_jobs_ads_enabled === null ? true : flag(r.related_jobs_ads_enabled),
    relatedJobsAdsLimit: num(r.related_jobs_ads_limit) || 4,
    adRotationEnabled: r.ad_rotation_enabled === undefined || r.ad_rotation_enabled === null ? true : flag(r.ad_rotation_enabled),
    adRotationIntervalSec: num(r.ad_rotation_interval_sec) || 30,
    adRotationMode: text(r.ad_rotation_mode) || "round_robin",
    adRotationPool: text(r.ad_rotation_pool) || "{}",
    requireEmailVerification: r.require_email_verification === undefined || r.require_email_verification === null ? true : flag(r.require_email_verification),
    requirePhoneOtp: flag(r.require_phone_otp),
    requireCaptcha: r.require_captcha === undefined || r.require_captcha === null ? true : flag(r.require_captcha),
    profileAutoApprove: flag(r.profile_auto_approve),
    minAuthorAge: num(r.min_author_age) || 18,
    strongPasswordRequired: r.strong_password_required === undefined || r.strong_password_required === null ? true : flag(r.strong_password_required),
    inArticleAdsEnabled: r.in_article_ads_enabled === undefined || r.in_article_ads_enabled === null ? true : flag(r.in_article_ads_enabled),
    inArticleAdsEveryNBlocks: num(r.in_article_ads_every_n_blocks) || 3,
    awardPerApprovedPost: flag(r.award_per_approved_post),
    awardPerPostCents: num(r.award_per_post_cents),
    emailTopicsJson: text(r.email_topics_json),
    adminMessageEmail: r.admin_message_email === undefined || r.admin_message_email === null ? true : flag(r.admin_message_email),
    authorMessageEmail: r.author_message_email === undefined || r.author_message_email === null ? true : flag(r.author_message_email),
    sourcesEnabled: r.sources_enabled === undefined || r.sources_enabled === null ? true : flag(r.sources_enabled),
    maxAuthorTopics: num(r.max_author_topics) || 4,
    topicEditDays: num(r.topic_edit_days) || 30,
    allowedCategories: text(r.allowed_categories) || "[]",
    enabledEditors: text(r.enabled_editors) || '["markdown","richtext","block"]',
    defaultEditor: text(r.default_editor) || "markdown",
    tagsEnabled: r.tags_enabled === undefined || r.tags_enabled === null ? true : flag(r.tags_enabled),
    footballEnabled: r.football_enabled === undefined || r.football_enabled === null ? true : flag(r.football_enabled),
    footballApiProvider: text(r.football_api_provider) || "custom",
    footballApiBaseUrl: text(r.football_api_base_url),
    footballApiKey: text(r.football_api_key) ? "••••••••" : "",
    footballApiHost: text(r.football_api_host),
    footballApiExtraHeaders: text(r.football_api_extra_headers) || "{}",
    footballCacheSeconds: num(r.football_cache_seconds) || 60,
    footballLeagues: text(r.football_leagues),
    footballShowOnHome: r.football_show_on_home === undefined || r.football_show_on_home === null ? true : flag(r.football_show_on_home),
    footballTeamsJson: text(r.football_teams_json) || "[]",
    recipesEnabled: r.recipes_enabled === undefined || r.recipes_enabled === null ? true : flag(r.recipes_enabled),
    articleFormatEnabled: r.article_format_enabled === undefined || r.article_format_enabled === null ? true : flag(r.article_format_enabled),
    googleSiteVerification: text(r.google_site_verification),
    bingSiteVerification: text(r.bing_site_verification),
    yandexVerification: text(r.yandex_verification),
    organizationDescription: text(r.organization_description),
    organizationSameAs: text(r.organization_same_as),
    defaultOgImage: text(r.default_og_image),
  };
}

export async function saveExtraSettings(input: ExtraSettings): Promise<void> {
  const sql = await getSql();
  try {
    await sql`alter table site_settings add column if not exists cv_builder_ads_enabled boolean default true`;
  } catch {
    /* ignore */
  }
  const keepSecret = (v: string, col: string) => {
    const t = (v || "").trim();
    return !t || t === "••••••••";
  };
  // Each JSON-valued field must parse before anything is written, so a typo cannot break payouts or pages.
  const jsonFields: [string, string][] = [
    ["allowedWithdrawalMethods", String(input.allowedWithdrawalMethods || "")],
    ["servicePaymentMethods", String(input.servicePaymentMethods || "")],
    ["cvSectionOrder", String(input.cvSectionOrder || "")],
    ["organizationSameAs", String(input.organizationSameAs || "")],
    ["footballApiExtraHeaders", String(input.footballApiExtraHeaders || "")],
    ["footballTeamsJson", String(input.footballTeamsJson || "")],
  ];
  for (const [name, value] of jsonFields) {
    if (!value.trim()) continue;
    try {
      JSON.parse(value);
    } catch {
      throw new Error(`${name} must be valid JSON, for example [] or {}. Fix it and save again.`);
    }
  }
  const port = Number(input.smtpPort);
  if (input.smtpPort !== undefined && (!Number.isInteger(port) || port < 1 || port > 65535)) {
    throw new Error("SMTP port must be a whole number between 1 and 65535.");
  }

  const cur = await sql`select smtp_password, recaptcha_secret_key, google_oauth_client_secret, mailchimp_api_key, s3_access_key, s3_secret_key, etims_password from site_settings where id = 1`;
  const c = cur[0] || {};
  const smtpPass = keepSecret(input.smtpPassword, "") ? text(c.smtp_password) : input.smtpPassword.slice(0, 200);
  const recaptchaSec = keepSecret(String(input.recaptchaSecretKey || ""), "") ? text(c.recaptcha_secret_key) : String(input.recaptchaSecretKey || "").slice(0, 200);
  const oauthSec = keepSecret(String(input.googleOauthClientSecret || ""), "") ? text(c.google_oauth_client_secret) : String(input.googleOauthClientSecret || "").slice(0, 200);
  const mcKey = keepSecret(String(input.mailchimpApiKey || ""), "") ? text(c.mailchimp_api_key) : String(input.mailchimpApiKey || "").slice(0, 200);
  const s3Access = keepSecret(String(input.s3AccessKey || ""), "") ? text(c.s3_access_key) : String(input.s3AccessKey || "").slice(0, 200);
  const s3Secret = keepSecret(String(input.s3SecretKey || ""), "") ? text(c.s3_secret_key) : String(input.s3SecretKey || "").slice(0, 200);
  const etimsPw = keepSecret(String(input.etimsPassword || ""), "") ? text(c.etims_password) : String(input.etimsPassword || "").slice(0, 200);
  await sql`
    update site_settings set
      smtp_host = ${input.smtpHost.slice(0, 120)},
      smtp_port = ${input.smtpPort},
      smtp_user = ${input.smtpUser.slice(0, 120)},
      smtp_password = ${smtpPass},
      smtp_from_email = ${input.smtpFromEmail.slice(0, 120)},
      smtp_from_name = ${input.smtpFromName.slice(0, 80)},
      smtp_secure = ${input.smtpSecure},
      seo_title_suffix = ${input.seoTitleSuffix.slice(0, 80)},
      seo_default_title = ${input.seoDefaultTitle.slice(0, 120)},
      seo_default_description = ${input.seoDefaultDescription.slice(0, 300)},
      seo_keywords = ${input.seoKeywords.slice(0, 300)},
      seo_robots = ${input.seoRobots.slice(0, 40)},
      google_analytics_id = ${input.googleAnalyticsId.slice(0, 40)},
      google_tag_manager_id = ${input.googleTagManagerId.slice(0, 40)},
      timezone = ${input.timezone.slice(0, 60)},
      date_format = ${input.dateFormat.slice(0, 40)},
      time_format = ${input.timeFormat.slice(0, 40)},
      favicon_url = ${input.faviconUrl.slice(0, 300)},
      logo_url = ${input.logoUrl.slice(0, 2000)},
      footer_logo_url = ${input.footerLogoUrl.slice(0, 2000)},
      email_logo_url = ${input.emailLogoUrl.slice(0, 2000)},
      ad_header = ${input.adHeader.slice(0, 5000)},
      ad_in_article = ${input.adInArticle.slice(0, 5000)},
      ad_sidebar = ${input.adSidebar.slice(0, 5000)},
      ad_footer = ${input.adFooter.slice(0, 5000)},
      ad_sticky = ${input.adSticky.slice(0, 5000)},
      ad_toc = ${input.adToc.slice(0, 5000)},
      adblock_message = ${input.adblockMessage.slice(0, 300)},
      adblock_detection = ${input.adblockDetection},
      cpm_enabled = ${input.cpmEnabled},
      cpm_default_cents = ${Math.max(0, input.cpmDefaultCents)},
      enable_toc = ${input.enableToc},
      enable_faq_schema = ${input.enableFaqSchema},
      enable_dark_mode = ${input.enableDarkMode},
      twitter_handle = ${input.twitterHandle.slice(0, 40)},
      paid_view_min_seconds = ${Math.max(5, Number(input.paidViewMinSeconds) || 15)},
      paid_view_max_per_ip = ${Math.max(1, Number(input.paidViewMaxPerIp) || 3)},
      paid_view_block_vpn = ${Boolean(input.paidViewBlockVpn)},
      paid_view_block_adblock = ${Boolean(input.paidViewBlockAdblock)},
      recaptcha_site_key = ${String(input.recaptchaSiteKey || "").slice(0, 200)},
      recaptcha_secret_key = ${recaptchaSec},
      recaptcha_min_score = ${Number(input.recaptchaMinScore) || 0.5},
      recaptcha_on_login = ${Boolean(input.recaptchaOnLogin)},
      recaptcha_on_register = ${Boolean(input.recaptchaOnRegister)},
      recaptcha_on_contact = ${Boolean(input.recaptchaOnContact)},
      recaptcha_on_view = ${Boolean(input.recaptchaOnView)},
      cookie_bar_enabled = ${Boolean(input.cookieBarEnabled)},
      cookie_bar_text = ${String(input.cookieBarText || "").slice(0, 500)},
      custom_head_html = ${String(input.customHeadHtml || "").slice(0, 10000)},
      custom_footer_html = ${String(input.customFooterHtml || "").slice(0, 10000)},
      google_oauth_client_id = ${String(input.googleOauthClientId || "").slice(0, 200)},
      google_oauth_client_secret = ${oauthSec},
      facebook_app_id = ${String(input.facebookAppId || "").slice(0, 80)},
      mailchimp_api_key = ${mcKey},
      mailchimp_list_id = ${String(input.mailchimpListId || "").slice(0, 80)},
      allow_image_urls = ${Boolean(input.allowImageUrls)},
      allow_image_uploads = ${Boolean(input.allowImageUploads)},
      s3_endpoint = ${String(input.s3Endpoint || "").slice(0, 300)},
      s3_bucket = ${String(input.s3Bucket || "").slice(0, 120)},
      s3_region = ${String(input.s3Region || "auto").slice(0, 40)},
      s3_access_key = ${s3Access},
      s3_secret_key = ${s3Secret},
      s3_public_base = ${String(input.s3PublicBase || "").slice(0, 300)},
      max_upload_mb = ${Math.max(1, Math.min(20, Number(input.maxUploadMb) || 8))},
      allowed_withdrawal_methods = ${String(input.allowedWithdrawalMethods || '["mpesa","bank","paypal"]').slice(0, 500)},
      receiving_mpesa_till = ${String(input.receivingMpesaTill || "").slice(0, 40)},
      receiving_mpesa_paybill = ${String(input.receivingMpesaPaybill || "").slice(0, 40)},
      receiving_mpesa_paybill_account = ${String(input.receivingMpesaPaybillAccount || "").slice(0, 40)},
      receiving_mpesa_phone = ${String(input.receivingMpesaPhone || "").slice(0, 30)},
      receiving_bank_name = ${String(input.receivingBankName || "").slice(0, 80)},
      receiving_bank_account_name = ${String(input.receivingBankAccountName || "").slice(0, 80)},
      receiving_bank_account_number = ${String(input.receivingBankAccountNumber || "").slice(0, 40)},
      receiving_bank_branch = ${String(input.receivingBankBranch || "").slice(0, 80)},
      receiving_paypal_email = ${String(input.receivingPaypalEmail || "").slice(0, 120)},
      receiving_notes = ${String(input.receivingNotes || "").slice(0, 500)},
      auto_payout_prefer = ${String(input.autoPayoutPrefer || "mpesa").slice(0, 20)},
      analytics_custom_head = ${String(input.analyticsCustomHead || "").slice(0, 10000)},
      analytics_custom_body = ${String(input.analyticsCustomBody || "").slice(0, 10000)},
      facebook_pixel_id = ${String(input.facebookPixelId || "").slice(0, 40)},
      clarity_project_id = ${String(input.clarityProjectId || "").slice(0, 40)},
      services_auto_confirm = ${Boolean(input.servicesAutoConfirm)},
      services_auto_download = ${Boolean(input.servicesAutoDownload)},
      cv_section_order = ${String(input.cvSectionOrder || '["header","summary","skillsProfile","experience","competence","education","languages","certifications","referees"]').slice(0, 1000)},
      service_payment_methods = ${String(input.servicePaymentMethods || '["mpesa","paypal","bank"]').slice(0, 500)},
      paypal_auto_confirm_services = ${Boolean(input.paypalAutoConfirmServices)},
      tax_enabled = ${Boolean(input.taxEnabled)},
      tax_vat_rate_bps = ${Math.max(0, Math.min(3000, Number(input.taxVatRateBps) || 1600))},
      tax_prices_include_vat = ${Boolean(input.taxPricesIncludeVat)},
      kra_pin = ${String(input.kraPin || "").slice(0, 20)},
      kra_vat_number = ${String(input.kraVatNumber || "").slice(0, 40)},
      company_legal_name = ${String(input.companyLegalName || "").slice(0, 160)},
      company_address = ${String(input.companyAddress || "").slice(0, 500)},
      company_logo_url = ${String(input.companyLogoUrl || "").slice(0, 500)},
      company_stamp_url = ${String(input.companyStampUrl || "").slice(0, 500)},
      receipt_email_enabled = ${Boolean(input.receiptEmailEnabled)},
      etims_enabled = ${Boolean(input.etimsEnabled)},
      etims_auto_submit = ${Boolean(input.etimsAutoSubmit)},
      etims_api_base = ${String(input.etimsApiBase || "").slice(0, 200)},
      etims_username = ${String(input.etimsUsername || "").slice(0, 120)},
      etims_branch_id = ${String(input.etimsBranchId || "00").slice(0, 20)},
      etims_device_serial = ${String(input.etimsDeviceSerial || "").slice(0, 80)},
      job_cv_popup_enabled = ${Boolean(input.jobCvPopupEnabled)},
      job_cv_popup_text = ${String(input.jobCvPopupText || "").slice(0, 500)},
      cv_match_apply_min = ${Math.max(0, Math.min(100, Number(input.cvMatchApplyMin) || 70))},
      cv_match_revamp_below = ${Math.max(0, Math.min(100, Number(input.cvMatchRevampBelow) || 65))},
      require_paid_cv_to_apply = ${Boolean(input.requirePaidCvToApply)},
      cover_letter_enabled = ${Boolean(input.coverLetterEnabled)},
      cover_letter_free = ${Boolean(input.coverLetterFree)},
      cover_letter_price_cents = ${Math.max(0, Number(input.coverLetterPriceCents) || 0)},
      cv_builder_free = ${Boolean(input.cvBuilderFree)},
      cv_builder_ads_enabled = ${Boolean(input.cvBuilderAdsEnabled ?? true)},
      fx_base_currency = ${String(input.fxBaseCurrency || "KES").slice(0, 8)},
      fx_api_url = ${String(input.fxApiUrl || "").slice(0, 300)},
      fx_manual_rates = ${String(input.fxManualRates || "{}").slice(0, 8000)}::jsonb,
      country_payment_map = ${String(input.countryPaymentMap || "{}").slice(0, 2000)},
      content_check_enabled = ${Boolean(input.contentCheckEnabled)},
      content_auto_approve = ${Boolean(input.contentAutoApprove)},
      content_require_images = ${Boolean(input.contentRequireImages)},
      content_min_images = ${Math.max(0, Number(input.contentMinImages) || 0)},
      content_max_plagiarism_pct = ${Math.max(0, Math.min(100, Number(input.contentMaxPlagiarismPct) || 15))},
      content_max_ai_pct = ${Math.max(0, Math.min(100, Number(input.contentMaxAiPct) || 40))},
      content_min_uniqueness_pct = ${Math.max(0, Math.min(100, Number(input.contentMinUniquenessPct) || 85))},
      content_spell_max_issues = ${Math.max(0, Number(input.contentSpellMaxIssues) || 5)},
      content_provider = ${String(input.contentProvider || "none").slice(0, 40)},
      content_api_username = ${String(input.contentApiUsername || "").slice(0, 120)},
      content_api_base_url = ${String(input.contentApiBaseUrl || "").slice(0, 300)},
      content_api_extra_json = ${String(input.contentApiExtraJson || "{}").slice(0, 2000)},
      content_check_on_submit = ${Boolean(input.contentCheckOnSubmit)},
      employer_premium_enabled = ${Boolean(input.employerPremiumEnabled)},
      employer_premium_plans = ${String(input.employerPremiumPlans || "[]").slice(0, 4000)},
      job_default_expiry_days = ${Math.max(1, Number(input.jobDefaultExpiryDays) || 30)},
      job_near_expiry_days = ${Math.max(1, Number(input.jobNearExpiryDays) || 7)},
      auto_shortlist_enabled = ${Boolean(input.autoShortlistEnabled)},
      auto_shortlist_min_score = ${Math.max(0, Math.min(100, Number(input.autoShortlistMinScore) || 70))},
      auto_reject_below_score = ${Math.max(0, Math.min(100, Number(input.autoRejectBelowScore) || 65))},
      auto_reject_email_enabled = ${Boolean(input.autoRejectEmailEnabled)},
      auto_shortlist_email_enabled = ${Boolean(input.autoShortlistEmailEnabled)},
      reject_email_template = ${String(input.rejectEmailTemplate || "").slice(0, 2000)},
      shortlist_email_template = ${String(input.shortlistEmailTemplate || "").slice(0, 2000)},
      jobs_ads_enabled = ${Boolean(input.jobsAdsEnabled)},
      jobs_ads_every_n = ${Math.max(1, Number(input.jobsAdsEveryN) || 3)},
      jobs_adsense_slot = ${String(input.jobsAdsenseSlot || "").slice(0, 40)},
      jobs_ad_html = ${String(input.jobsAdHtml || "").slice(0, 5000)},
      job_post_fee_cents = ${Math.max(0, Number(input.jobPostFeeCents) || 0)},
      job_premium_fee_cents = ${Math.max(0, Number(input.jobPremiumFeeCents) || 0)},
      job_premium_days = ${Math.max(1, Number(input.jobPremiumDays) || 14)},
      job_post_requires_payment = ${Boolean(input.jobPostRequiresPayment)},
      authors_can_post_jobs = ${Boolean(input.authorsCanPostJobs)},
      contextual_ads_enabled = ${Boolean(input.contextualAdsEnabled)},
      contextual_ads_map = ${String(input.contextualAdsMap || "{}").slice(0, 10000)},
      related_jobs_ads_enabled = ${Boolean(input.relatedJobsAdsEnabled)},
      related_jobs_ads_limit = ${Math.max(1, Number(input.relatedJobsAdsLimit) || 4)},
      ad_rotation_enabled = ${Boolean(input.adRotationEnabled)},
      ad_rotation_interval_sec = ${Math.max(5, Math.min(600, Number(input.adRotationIntervalSec) || 30))},
      ad_rotation_mode = ${String(input.adRotationMode || "round_robin").slice(0, 20)},
      ad_rotation_pool = ${String(input.adRotationPool || "{}").slice(0, 5000)},
      require_email_verification = ${Boolean(input.requireEmailVerification)},
      require_phone_otp = ${Boolean(input.requirePhoneOtp)},
      require_captcha = ${Boolean(input.requireCaptcha)},
      profile_auto_approve = ${Boolean(input.profileAutoApprove)},
      min_author_age = ${Math.max(13, Number(input.minAuthorAge) || 18)},
      strong_password_required = ${Boolean(input.strongPasswordRequired)},
      in_article_ads_enabled = ${Boolean(input.inArticleAdsEnabled)},
      in_article_ads_every_n_blocks = ${Math.max(1, Number(input.inArticleAdsEveryNBlocks) || 3)},
      award_per_approved_post = ${Boolean(input.awardPerApprovedPost)},
      award_per_post_cents = ${Math.max(0, Number(input.awardPerPostCents) || 0)},
      email_topics_json = ${String(input.emailTopicsJson || "[]").slice(0, 4000)},
      admin_message_email = ${Boolean(input.adminMessageEmail)},
      author_message_email = ${Boolean(input.authorMessageEmail)},
      sources_enabled = ${Boolean(input.sourcesEnabled)},
      max_author_topics = ${Math.max(1, Math.min(12, Number(input.maxAuthorTopics) || 4))},
      topic_edit_days = ${Math.max(1, Number(input.topicEditDays) || 30)},
      allowed_categories = ${categoriesForSave(input.allowedCategories)},
      enabled_editors = ${String(input.enabledEditors || "[]").slice(0, 500)},
      default_editor = ${String(input.defaultEditor || "markdown").slice(0, 20)},
      tags_enabled = ${Boolean(input.tagsEnabled)},
      football_enabled = ${Boolean(input.footballEnabled)},
      football_api_provider = ${String(input.footballApiProvider || "custom").slice(0, 40)},
      football_api_base_url = ${String(input.footballApiBaseUrl || "").slice(0, 400)},
      football_api_host = ${String(input.footballApiHost || "").slice(0, 200)},
      football_api_extra_headers = ${String(input.footballApiExtraHeaders || "{}").slice(0, 2000)},
      football_cache_seconds = ${Math.max(15, Math.min(600, Number(input.footballCacheSeconds) || 60))},
      football_leagues = ${String(input.footballLeagues || "").slice(0, 200)},
      football_show_on_home = ${Boolean(input.footballShowOnHome)},
      football_teams_json = ${String(input.footballTeamsJson || "[]").slice(0, 8000)},
      recipes_enabled = ${Boolean(input.recipesEnabled !== false)},
      article_format_enabled = ${Boolean(input.articleFormatEnabled !== false)},
      google_site_verification = ${String(input.googleSiteVerification || "").slice(0, 200)},
      bing_site_verification = ${String(input.bingSiteVerification || "").slice(0, 200)},
      yandex_verification = ${String(input.yandexVerification || "").slice(0, 200)},
      seo_title_suffix = ${String(input.seoTitleSuffix || "").slice(0, 80)},
      organization_description = ${String(input.organizationDescription || "").slice(0, 500)},
      organization_same_as = ${String(input.organizationSameAs || "[]").slice(0, 2000)},
      default_og_image = ${String(input.defaultOgImage || "/og.jpg").slice(0, 300)},
      seo_keywords = ${String(input.seoKeywords || "").slice(0, 500)},
      updated_at = now()
    where id = 1
  `;

  // API keys that should not be wiped when the client sends the masked placeholder
  const contentKey = String((input as any).contentApiKey || "");
  if (contentKey && contentKey !== "••••••••") {
    await sql`update site_settings set content_api_key = ${contentKey.slice(0, 200)} where id = 1`;
  }
  const contentSecret = String((input as any).contentApiSecret || "");
  if (contentSecret && contentSecret !== "••••••••") {
    await sql`update site_settings set content_api_secret = ${contentSecret.slice(0, 200)} where id = 1`;
  }
  // eTIMS password: saved here like the other secrets (previously it was never written).
  if (etimsPw !== text(c.etims_password)) {
    await sql`update site_settings set etims_password = ${etimsPw} where id = 1`;
  }
  const fbKey = String((input as any).footballApiKey || "");
  if (fbKey && fbKey !== "••••••••") {
    await sql`update site_settings set football_api_key = ${fbKey.slice(0, 200)} where id = 1`;
  }

  // Keep float dashboard account numbers in sync with receiving Till / Paybill / bank / PayPal
  try {
    const { syncFloatIdentifiersFromSettings } = await import("./float");
    await syncFloatIdentifiersFromSettings();
  } catch {
    /* float tables may lag migration */
  }
}

export async function listCountryCpm() {
  const sql = await getSql();
  try {
    const rows = await sql`select * from country_cpm order by tier, country_name`;
    return rows.map((r: Record<string, any>) => ({
      countryCode: text(r.country_code),
      countryName: text(r.country_name),
      cpmCents: num(r.cpm_cents),
      tier: num(r.tier),
    }));
  } catch {
    return [];
  }
}

export async function saveCountryCpm(code: string, name: string, cpmCents: number, tier: number) {
  const sql = await getSql();
  await sql`
    insert into country_cpm (country_code, country_name, cpm_cents, tier, updated_at)
    values (${code.toUpperCase().slice(0, 4)}, ${name.slice(0, 80)}, ${Math.max(0, cpmCents)}, ${tier}, now())
    on conflict (country_code) do update set
      country_name = excluded.country_name,
      cpm_cents = excluded.cpm_cents,
      tier = excluded.tier,
      updated_at = now()
  `;
}

export async function cpmForCountry(countryCode: string): Promise<number> {
  const sql = await getSql();
  const settings = await sql`select cpm_enabled, cpm_default_cents from site_settings where id = 1`;
  if (!settings[0] || !flag(settings[0].cpm_enabled)) return 0;
  const code = (countryCode || "").toUpperCase().slice(0, 4);
  try {
    const row = await sql`select cpm_cents from country_cpm where country_code = ${code}`;
    if (row[0]) return num(row[0].cpm_cents);
  } catch { /* ignore */ }
  return num(settings[0].cpm_default_cents) || 50;
}

/** Extract H2/H3 headings for Table of Contents */
export function buildToc(markdown: string): { id: string; level: number; text: string }[] {
  const lines = markdown.split("\n");
  const toc: { id: string; level: number; text: string }[] = [];
  for (const line of lines) {
    const m = /^(#{2,3})\s+(.+)$/.exec(line.trim());
    if (!m) continue;
    const text = m[2].replace(/[#*_`]/g, "").trim();
    const id = text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    toc.push({ id, level: m[1].length, text });
  }
  return toc;
}

/** Build FAQ schema from Q:/A: patterns or ## headings + following paragraph */
export function buildFaqSchema(markdown: string, pageUrl: string): string | null {
  const faqs: { q: string; a: string }[] = [];
  const blocks = markdown.split(/\n\n+/);
  for (let i = 0; i < blocks.length - 1; i++) {
    const qMatch = /^(?:#{2,3}\s+)?(?:Q[:：]\s*)?(.+\?)\s*$/i.exec(blocks[i].trim());
    if (qMatch && blocks[i + 1] && !blocks[i + 1].trim().startsWith("#")) {
      faqs.push({ q: qMatch[1].trim(), a: blocks[i + 1].replace(/[#*_`]/g, "").trim().slice(0, 500) });
    }
  }
  if (faqs.length < 2) return null;
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  }).replace(/</g, "\\u003c");
}
