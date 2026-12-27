import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { a as getSql } from "./db-BSqunP1P.js";
import { t as authMiddleware } from "./middleware-DHYMBJAw.js";
//#region src/lib/news/cms-pages.ts?tss-serverfn-split
/**
* Admin-managed public pages (CMS). Nothing permanent is hardcoded in the UI —
* routes load title/summary/body from site_pages. Seed copy is AdSense-oriented:
* original newsroom identity, privacy disclosures for ads/cookies, no incentivized
* ad clicks, no get-rich claims, clear contact and ownership.
*/
function text(v) {
	return v == null ? "" : String(v);
}
async function requireAdmin(sql, userId) {
	const rows = await sql`select role from profiles where user_id = ${userId}`;
	if (!rows[0] || ![
		"admin",
		"super_admin",
		"editor"
	].includes(text(rows[0].role))) throw new Error("Staff only.");
}
/** Default professional copy — seeded once; admin can edit every field in Desk. */
var DEFAULT_PAGES = {
	about: {
		title: "About Ledgerline",
		summary: "Ledgerline is an independent digital news publication covering public affairs, business, sport, culture, and community life.",
		body: `## Our purpose

Ledgerline is a digital newsroom. We publish original reporting, analysis, and features so readers can follow the stories that shape public life—locally, nationally, and where relevant, internationally.

We are built as a publication, not as a social network first. Articles have clear structure, bylines where appropriate, and editorial oversight. Community tools (discussion, polls, member spaces) exist to support engagement with the news, under published house rules.

## What you will find

- **News and features** across sections the desk maintains
- **Corrections** when we get something wrong
- **Community spaces** the publisher may enable (open feed, chat, topic rooms)
- **Optional member programmes** with published rates for specific eligible actions—never presented as guaranteed income or investment returns

## Who we serve

Readers who want straightforward journalism; contributors who meet editorial standards; and partners who place labelled advertising under our commercial guidelines.

## Ownership and contact

The site is operated by the publisher named in site settings. For press, corrections, or formal notices, use the Contact page.

## Advertising

When ads appear, they are labelled. We do not ask anyone to click ads. Placement follows our policies and the requirements of advertising partners such as Google AdSense where used.`
	},
	privacy: {
		title: "Privacy Policy",
		summary: "How Ledgerline collects, uses, stores, and shares information when you use our website and related services.",
		body: `## Introduction

This Privacy Policy explains how Ledgerline (“we”, “us”) processes information when you visit our website, create an account, or use related features. By using the service you acknowledge this policy. We may update it; the live version on this page is the current one.

## Information we collect

**Account information** you provide: name, email address, password (stored as a secure hash), optional profile details, country preference, and payment destination details you submit for withdrawals.

**Usage information:** pages viewed, approximate device type, general location (for example country or region derived from network signals), IP address (which may be truncated or hashed in logs), and security events such as sign-in from a new device.

**Content you submit:** comments, community posts, messages in rooms, support messages, and similar material.

**Cookies and similar technologies:** we and third parties may use cookies, pixels, or local storage to keep you signed in, remember preferences, measure traffic, and—when advertising is enabled—serve and measure ads.

## Google advertising and analytics

If we use Google AdSense, Google Analytics, or related Google products:

- Third parties, including Google, may use cookies or similar technologies to collect information about your visits to this and other sites in order to provide ads or analytics.
- You can learn more about how Google uses data from sites that use its services at Google’s published policy pages (for example, “How Google uses information from sites or apps that use our services”).
- You may control ads personalisation through your Google account settings and browser controls where available.
- In regions that require consent for non-essential cookies or personalised ads, we aim to present appropriate choices.

## How we use information

- To operate the news site and your account
- To moderate content and protect security
- To process payouts or subscriptions you request
- To measure aggregate traffic and improve reliability
- To comply with law and enforce our Terms

We do not sell your personal information.

## Sharing

We may share data with service providers who host the site, send email, process payments, or serve ads—only as needed to run the service—and when required by law or to protect rights and safety.

## Retention

Account data is kept while your account remains active. Technical logs and traffic samples may be rotated on a schedule. You may request account deletion subject to our review processes and legal obligations.

## Security

We use reasonable technical and organisational measures, including password hashing and access controls. No method of transmission over the internet is completely secure.

## Your choices

Update profile and payment details in your account. Contact us to request access, correction, or deletion where applicable law provides those rights. Adjust cookie and ad settings in your browser or relevant account centres.

## Children

The service is not directed at children under 16 (or a higher age required in your country).

## Contact

Privacy questions: use the Contact page with the subject “Privacy”.`
	},
	terms: {
		title: "Terms of Use",
		summary: "Rules for using Ledgerline, including accounts, content, advertising, and liability.",
		body: `## Agreement

By accessing Ledgerline you agree to these Terms and our Privacy Policy. If you do not agree, do not use the site.

## The service

Ledgerline publishes news and related features. We may change or discontinue features. Community rooms, polls, and member tools are optional and may be free or paid as stated on each page.

## Accounts

Provide accurate registration information. You are responsible for activity under your account. We may require verification (email, device, or desk review) and may suspend accounts that violate these Terms or the law.

## Acceptable use

You must not:

- Post illegal content, including child sexual abuse material or content that facilitates crime
- Post sexually explicit or pornographic material in community spaces
- Harass, threaten, or dox others; run scams or phishing; spam; or manipulate engagement metrics
- Instruct anyone to click on advertisements, or use deceptive layouts to generate accidental ad clicks
- Attempt to hack, inject malicious code, or disrupt the service
- Impersonate others or misrepresent your affiliation with Ledgerline

We may remove content and restrict accounts. We may cooperate with law enforcement.

## User content

You retain ownership of content you post. You grant Ledgerline a non-exclusive licence to host, display, and moderate it in connection with the service.

## Member credits and payouts

Where the publisher enables activity-based credits:

- Credits follow published rules (eligible actions, frequency limits, quality checks)
- Balances may be adjusted for error, fraud, or policy breaches
- Payouts require valid payment details, minimum thresholds, and may include tax deductions where configured
- **Credits are not a salary, investment product, or guarantee of income**

## Advertising

Ads, when shown, are labelled. You must not ask users to click ads. Placement is intended to comply with partner policies including Google AdSense programme policies where those products are used.

## Advertiser campaign refunds

This section covers advertising campaigns only. Refunds for courses, events, tips and classifieds are not covered by this section.

- Unspent campaign money may be refunded once the campaign has ended. Unspent money is the part of the paid budget that has not been used to deliver the campaign.
- Refunds are paid only to the number or account that paid for the campaign.
- We will refund within 30 days of receiving the request.
- A second Ledgerline administrator must approve every refund before it is paid.
- Instead of a refund, the advertiser may ask us to move the unspent amount to another open campaign of theirs.

## Third-party dealings

Users may discuss services or opinions (for example in sports rooms). **Ledgerline is not a party to private transactions between users** and is **not liable for scams, failed deals, or losses** arising from user-to-user contact.

## Disclaimers

Content is provided “as is”. We strive for accuracy but do not warrant completeness. Opinion reflects the author’s views.

## Limitation of liability

To the fullest extent permitted by law, Ledgerline and its operators are not liable for indirect, incidental, or consequential damages, or for lost profits or data arising from use of the site or reliance on user-generated content.

## Changes

We may update these Terms. Continued use after changes are posted constitutes acceptance.

## Contact

Legal notices: Contact page, subject “Legal”.`
	},
	ethics: {
		title: "Editorial standards & ethics",
		summary: "How Ledgerline approaches accuracy, fairness, conflicts, and community conduct.",
		body: `## Accuracy

Claims that can be checked should be checked. Sources are named when possible. Significant factual errors are corrected with a dated note.

## Originality

Plagiarism is not accepted. Writers are accountable for their work. AI tools, if used for assistance, do not remove human responsibility for published text.

## Independence

News, analysis, and opinion are labelled. Sponsored or branded content is disclosed. Advertising is kept distinct from independent reporting.

## Conflicts

Contributors should disclose relevant financial, family, or political ties. Editors may require disclosure or recusal.

## Community conduct

Harassment, hate speech targeting protected characteristics, coordinated inauthentic behaviour, and illegal content are not allowed. Moderators may hide posts and restrict accounts.

## Advertising ethics

We do not encourage clicks on ads. We decline commercial material that is clearly deceptive or that conflicts with these standards.`
	},
	copyright: {
		title: "Copyright & takedown",
		summary: "Ownership of content on Ledgerline and how to report infringement.",
		body: `## Ownership

Unless otherwise noted, site design and staff-produced articles are owned by the publisher or licensed to it. User-generated posts remain the user’s property, licensed to us as described in the Terms of Use.

## Using our material

Short quotation with attribution may be allowed under applicable law. Wholesale copying without permission is not.

## Notice of claimed infringement

If you believe material on Ledgerline infringes your copyright, contact us via the Contact page with:

1. Your contact details
2. A description of the copyrighted work
3. The URL of the material on this site
4. A statement that you believe the use is not authorised

We may remove or disable access while reviewing a notice. Repeat infringement can lead to account restrictions.`
	},
	contact: {
		title: "Contact",
		summary: "How to reach the Ledgerline desk for support, press, corrections, and legal notices.",
		body: `## Get in touch

Use the contact form on this site (or the email published by the desk in site settings) for:

- Reader questions and account support
- Correction requests
- Press and partnership enquiries
- Copyright and legal notices
- Privacy requests

Include a clear subject line and enough detail for us to respond. We aim to reply within a reasonable time; complex legal matters may take longer.

We do not solicit clicks on advertisements. Support staff will never ask you to click ads to “unlock” a feature.`
	},
	guide: {
		title: "Write for Ledgerline",
		summary: "How independent contributors can pitch and file stories for editorial review.",
		body: `## Who can contribute

Readers with relevant knowledge may apply to write. Approval is editorial, not automatic.

## What we look for

- Original reporting or clearly labelled analysis
- Accurate facts and fair context
- Clear structure and readable language
- Media you have the right to use

## Process

1. Create an account and complete any contributor application the desk requires
2. Draft in the writer tools
3. Submit for review
4. Editors may approve, request changes, or decline

## Standards

Follow the Ethics page. Do not invent sources. Do not copy other outlets. Do not publish illegal or sexually explicit material.

## Recognition

When engagement-based credits are enabled for approved stories, they follow published rates. They are not a guarantee of income.`
	},
	corrections: {
		title: "Corrections",
		summary: "How Ledgerline handles factual errors and how readers can report them.",
		body: `## Our commitment

When we publish a significant factual error, we correct it. Corrections are noted on the story with a date where practical.

## How to request a correction

Use the Contact page or the story reporting tools. Include:

- The article URL
- The statement you believe is wrong
- The correct information, with a source if possible

Opinion and interpretation are not the same as factual error. We review good-faith requests and decide on the appropriate remedy.`
	},
	"media-kit": {
		title: "Media kit",
		summary: "Information for advertisers and partners interested in labelled placements on Ledgerline.",
		body: `## About the audience

Ledgerline serves readers who follow news and public-interest coverage. Detailed metrics may be shared with serious commercial enquiries.

## Formats

- Display placements on homepage, section, and story pages (labelled)
- Sponsored or branded content packages (clearly disclosed)
- Newsletter sponsorship when available

## Standards

Advertising must be distinguishable from editorial content. We do not accept campaigns that ask users to click ads for rewards, or that violate law or our ethics guidelines. Where Google AdSense or similar products are used, placements are intended to comply with those partners’ policies.

## Enquiries

Contact the desk via the Contact page with organisation name, dates, budget range, and format.`
	},
	help: {
		title: "Help & support",
		summary: "Practical answers for accounts, reading, community features, and payouts.",
		body: `## Accounts

**Create an account** on the Join page. **Sign in** with the same email. **Reset a forgotten password** from the login screen; check your email for the link.

**New device alerts:** you may receive a verification code if we detect an unusual sign-in. If it was not you, change your password.

## Reading and community

News articles are free to read. Community posting, rooms, and some features require a signed-in, eligible account. Report abuse from the post or profile tools.

## Participation credits

If enabled, credits apply only to eligible actions under published rules (for example once per article). They are not guaranteed income. See your Earn dashboard for balances and rates the desk has published.

## Payouts

Set your country and payment method on the Earn page. Withdrawals require the minimum balance and valid details. Failed transfers are reversed so your balance is not lost.

## Advertising

Never click ads to “help the site.” We never ask you to do that.

## Still stuck?

Use the Contact page with a clear description of the problem.`
	},
	recipe_guidelines: {
		title: "Recipe writer guidelines",
		summary: "How to write a recipe readers can trust and cook: what to include, how to write ingredients and steps, photo rules, categories and the review flow.",
		body: `## Who can post recipes

Recipe chefs and authors with an approved author account can submit recipes from the Author studio. Use the **Add recipe** button on your dashboard.

## How to submit a recipe

1. Open the Author studio and choose **Add recipe**.
2. Give the recipe a clear title that names the dish (at least 8 characters).
3. Write a short description that tells readers why they will love it.
4. Choose one category from the list. Categories are set by LedgerlinePress.
5. Add a photo of the finished dish. The first photo is the cover.
6. Add ingredients, method steps, times, servings and any tips.
7. Save as a draft while you work, or submit for review when it is ready.

## What every recipe needs

- A descriptive title and a short description
- At least one original photo of the finished dish
- At least two ingredients
- At least two method steps
- Servings, and prep and cook times where you can
- One category

Recipes missing any of these cannot be submitted. Your Author studio will tell you what to add.

## Writing good ingredients

- Put the quantity and unit first: "2 tbsp cooking oil", "500 g beef, cubed".
- One ingredient per line. Do not combine several items in one line.
- Say when an ingredient is optional.

## Writing good method steps

- One clear action per step: heat, add, stir, simmer, rest, serve.
- Give timing and a visual cue, such as "until the onions turn golden".
- Keep steps in the order you cook them.
- Mention equipment only when it matters.

## Photos

- Use your own photo of the dish you made.
- Use good natural light and a clean background.
- Show the finished dish. Close-ups of texture help.
- Do not use watermarks, logos, or photos taken from other websites.

## Tips and nutrition

- Use the tips box for substitutions, timing tricks and serving ideas.
- If you add nutrition information, label it as approximate and per serving.
- State allergens such as nuts, dairy, gluten or seafood in the tips.

## Originality and credit

- Write the method in your own words.
- If a recipe is adapted from a family source, a book or another website, say so and credit the source.
- Do not copy whole recipes from other publications.

## Review and publishing

Every recipe follows the same workflow as articles:

- **Draft**: saved only to you while you work.
- **Under review**: submitted to the LedgerlinePress desk.
- **Approved and published**: visible on the Recipes kitchen and the homepage.
- **Rejected**: the desk leaves a note explaining what to fix. Edit and resubmit.

Approval is never automatic. The desk may edit titles or move a recipe to the right category.

## Keep it honest

Do not make health claims a recipe cannot support. Do not ask readers to click ads or share posts for rewards. Recipes that break these rules may be rejected.

Administrators can update this page at any time from the Desk.`
	},
	recipe_earnings: {
		title: "Earn with your recipes",
		summary: "How recipe chefs earn on LedgerlinePress from approved, published recipes, and what to do to earn more.",
		body: `## How recipe earnings work

Recipes use the same publishing and earnings system as articles. Once a recipe is approved and published, it can earn from the engagement it receives: views, likes and shares, as set out in the current earnings rules in your Author studio.

Earnings are not guaranteed. They depend on the audience your recipe reaches and on the published rates in force at the time.

## Steps to start earning

1. Create or sign in to your author account.
2. Complete your profile and add a payout method in the Author studio.
3. Submit a recipe with a photo, a category, clear ingredients and steps.
4. Wait for the desk to review and approve it.
5. Share your recipe with readers and keep cooking new dishes.

## What helps a recipe do well

- Clear, honest photos of the finished dish
- Short, specific titles readers can search for
- Ingredients and steps that work the first time
- Seasonal and everyday dishes, quick weeknight meals, and family favourites
- Accurate times and servings

## What does not earn

- Copied recipes or photos you do not own
- Recipes with no real method
- Asking readers to click ads or to share for rewards
- Spam, repeated posts or misleading titles

Recipes that break the guidelines may be rejected, and earnings on rejected work are not paid.

## Where to see your earnings

Open the Author studio and choose the Earnings tab. Your approved recipes appear with their views, likes and shares.

Administrators can update this page at any time from the Desk.`
	},
	author_guidelines: {
		title: "Author guidelines — high-quality content",
		summary: "What LedgerlinePress requires from authors: accuracy, originality, structure, sourcing, ethics and submission standards.",
		body: `## Purpose of these guidelines

These guidelines explain how to produce work that meets LedgerlinePress editorial standards. They apply to staff writers, contributors and community reporters whose work is considered for publication.

Administrators may update this page at any time. The version published here is the version that applies.

## What high-quality content looks like

1. **A clear news or feature purpose** — Tell readers why the story matters now.
2. **Original reporting or original analysis** — Do not paste press releases or other publications without substantial original work and attribution.
3. **Accurate facts** — Names, dates, figures, titles and locations must be checked.
4. **Fairness** — Give subjects a chance to respond to serious claims when practical.
5. **Readable structure** — Strong opening, logical sections, short paragraphs, subheads where helpful.
6. **Evidence** — Link or cite public documents, data and on-the-record sources where appropriate.
7. **Clean language** — Prefer precise words over hype. Avoid sensational claims you cannot support.
8. **Rights-cleared media** — Only upload images/video you have rights to use; caption and credit them.
9. **Ethics** — No fabrication, plagiarism, hate speech, or deliberate deception.
10. **Audience value** — Prefer stories that inform, explain or hold power to account.

## Before you submit

- Complete your author profile (display name, bio, contacts the desk requires).
- Accept current house rules and contributor terms.
- Confirm any conflict of interest in the pitch or notes field.
- Run a spelling and fact check pass.
- Add a suggested headline, summary and category.
- Attach supporting files only when they strengthen the story.

## Headline and summary

- Headlines should be specific and honest — not clickbait.
- Summaries should state the main news point in one or two sentences.
- Do not promise outcomes the article does not deliver.

## Sourcing and attribution

- Prefer named, on-the-record sources for serious claims.
- Distinguish fact, allegation and opinion.
- Attribute statistics to the publishing institution and date.
- Never invent quotes or anonymous sources that do not exist.

## Photos, video and data

- Use original or licensed media only.
- Do not manipulate images to mislead.
- Protect minors and vulnerable people; blur or omit identifying details when required.
- Data visualisations must not distort scale or context.

## What happens after submission

1. Desk review (accuracy, legal risk, fit).
2. Possible requests for changes or more evidence.
3. Approval, scheduling or rejection with a reason when practical.
4. Publication under LedgerlinePress house style.

Approval is editorial — not automatic. Meeting these guidelines improves the chance of publication but does not guarantee it.

## Earnings and promotions

When contributor earnings are enabled, amounts and eligibility are set by administrators. Only approved, published work that meets programme rules may qualify. Do not promise readers or sources that a story will pay a specific amount.

## Advertising and platform policy alignment

LedgerlinePress aims to publish content that remains suitable for responsible advertising partners, including Google publisher products when enabled by administrators:

- **Original value** — Prefer substantial original reporting or analysis over thin scraped pages.
- **No illegal or infringing material** — Copyright abuse, pirated files, and unlawful content are rejected.
- **No dangerous or deceptive schemes** — Do not promote fraud, harmful activities, or false claims.
- **No invalid traffic incentives** — Never ask readers to click ads, reload pages to earn, or use bots.
- **Clear separation** — Editorial content must not be confused with ads; sponsored work must be labelled when the desk requires it.
- **Privacy** — Do not publish private personal data without a strong public-interest basis and legal care.

Administrators control whether ads appear on any page. Contributors do not place ad code themselves.

## Contact

Questions about standards: use **Me → Contact** or the desk messaging tools available in your author dashboard.`
	},
	become_author: {
		title: "Become an author",
		summary: "How to register, verify and submit work as a LedgerlinePress author or contributor.",
		body: `## Overview

Authors help LedgerlinePress publish original journalism and analysis. Registration creates a service-scoped author account. Publishing rights and earnings depend on desk approval and programme settings configured by administrators.

## Steps

1. Register with the Author pathway (not a generic reader account if you intend to submit).
2. Complete your profile and any verification the desk requires.
3. Read **Author guidelines**.
4. Draft in the author studio and submit for review.
5. Respond to editorial feedback.
6. After approval, your work may appear on the site and in discovery feeds.

## What we look for

- Demonstrated ability to write clearly
- Respect for accuracy and ethics
- Consistency and reliability
- Subject knowledge in your chosen beats

## What not to do

- Do not submit scraped or AI-generated content presented as original reporting without disclosure and human editorial responsibility.
- Do not harass sources or publish private data without a strong public-interest basis and legal care.
- Do not buy or sell bylines.

Administrators control open registration, verification gates and pay rates.`
	},
	community_reporter_guide: {
		title: "Community Reporter handbook",
		summary: "Standards for local field reporting, safety, consent and rewards.",
		body: `## Role

Community Reporters document local events, public services, development and human-interest stories for LedgerlinePress review.

## Quality expectations

Same core standards as authors: accuracy, originality, fair treatment of subjects, rights-cleared media, and clear writing.

## Safety

- Do not enter active conflict zones or unsafe facilities without professional protection.
- Prioritise personal safety over a photo or quote.
- Inform a trusted contact when reporting in isolated areas.

## Consent and dignity

- Ask before filming private property or identifiable private individuals in sensitive contexts.
- Extra care with children and vulnerable adults.
- Avoid exploiting suffering for engagement.

## Rewards

Reward categories and amounts are set by administrators. Only eligible published work may earn. See the Community Reporter programme page for current rules.`
	},
	hope_guide: {
		title: "Hope Stories guidelines",
		summary: "Ethical inspirational storytelling, consent and verification.",
		body: `## Purpose

Hope Stories highlight resilience, kindness and community transformation without exploiting trauma.

## Standards

- Informed consent from story subjects where identity is revealed
- No fabricated testimonials
- Transparent sponsorship disclosure when partners are involved
- Verify sensitive claims before publication
- Separate fundraising from contributor earnings

Administrators manage categories, verification and any reward rules.`
	},
	heartbridge_guide: {
		title: "HeartBridge community standards",
		summary: "Advice, introductions, privacy and paid access rules.",
		body: `## Purpose

HeartBridge hosts relationship advice, reconciliation stories and optional personal introductions.

## Privacy

- Members control what is public versus unlockable
- Private phone numbers and photos stay protected until rules and payments (if enabled) allow access
- Harassment, non-consensual image sharing and scams are prohibited

## Advice posts

Be honest, respectful and avoid presenting personal opinion as professional clinical advice unless you are qualified and clearly identified.

Administrators moderate content and configure paid unlock settings.`
	},
	sokohub_guide: {
		title: "SokoHub seller guide",
		summary: "Listing quality, prohibited items and boost packages.",
		body: `## Listing quality

- Accurate title, price, location and contact path
- Clear photos you have rights to use
- Honest condition and availability

## Prohibited

Illegal goods, fraud, weapons where restricted, and misleading pricing.

## Visibility

Featured and package boosts are optional products configured by administrators. Approval may be required before a listing goes live.`
	},
	bizconnect_guide: {
		title: "BizConnect directory guide",
		summary: "How businesses get listed, verified and discovered.",
		body: `## Listing

Submit accurate business name, category, city, contacts and summary. The desk may verify before public display.

## Verification

Verified badges are granted by administrators after checks they define.

## Conduct

No fake reviews, impersonation or banned business categories.`
	},
	eventshub_guide: {
		title: "EventsHub guide",
		summary: "Publishing and discovering local events.",
		body: `## For attendees

Browse and search upcoming events. Follow organiser instructions for tickets and entry.

## For organisers

Submit complete date, venue, category and description. Misleading events may be removed.

Administrators control publication and any paid promotion.`
	},
	advertise_guide: {
		title: "Advertising on LedgerlinePress",
		summary: "Self-serve placements, creative standards and measurement.",
		body: `## Placements

Homepage, section, sponsored and other slots defined by the desk.

## Creative standards

- No misleading claims
- No prohibited categories under house policy and ad-network rules
- Clear landing destinations

## Billing

Prices, dates and payment methods are configured by administrators. Campaigns run only after successful payment or explicit desk approval.`
	},
	entertainment_guide: {
		title: "Entertainment creator guide",
		summary: "Memes, comedy and viral content standards and earnings.",
		body: `## Content

Original or rights-cleared humour, memes and short video. No non-consensual intimate imagery, hate targeting protected groups, or illegal content.

## Earnings

When enabled, creators may earn from engagement or approved posts per rules set by administrators. View counts must not be artificially inflated.

## Verification

Creators may need verification or activation steps configured by the desk.`
	},
	wealth_guide: {
		title: "Wealth Builder information",
		summary: "Fixed-term products, risks and admin-configured rates.",
		body: `## Important

Wealth Builder products, rates, durations and limits are configured by administrators. This is not a bank deposit guarantee unless a product explicitly says so.

## Before you deposit

- Read the product term sheet on the product page
- Understand lock periods and maturity
- Use only payment methods shown in checkout

Past performance language must not promise guaranteed returns unless the product documentation states a fixed return and conditions.`
	},
	earn_guide: {
		title: "Reader earn & rewards",
		summary: "How reader rewards work when the desk enables them.",
		body: `## Overview

When enabled, readers may earn small rewards for eligible actions defined by administrators (for example verified reads). Rewards are not a salary and may change or pause.

## Rules

- No artificial traffic or click fraud
- One reward per eligible action under anti-abuse rules
- Withdrawals subject to minimum thresholds and verification

See live rates in the earn dashboard when signed in.`
	},
	careers_internal: {
		title: "Careers at LedgerlinePress",
		summary: "Working with the LedgerlinePress team — open roles and conduct.",
		body: `## Open roles

Roles listed under Careers are for working with LedgerlinePress itself, distinct from the public Jobs board.

## Applications

Submit accurate CVs and only through official forms. Never pay anyone for a shortlist.

## Conduct

Staff and contractors follow the same ethics expectations as the newsroom.`
	},
	me_directory_intro: {
		title: "Me — site directory",
		summary: "Your hub for products, registration, guidelines and legal pages.",
		body: `Use the sections below to open product hubs, contributor programmes and legal information. Each detail page is editable by administrators in the CMS so programme rules stay current.`
	},
	cookies: {
		title: "Cookie policy",
		summary: "How LedgerlinePress uses cookies and similar technologies for sign-in, preferences, analytics and advertising — and the controls available to you.",
		body: `## What are cookies?

Cookies are small text files stored on your device. We also use similar technologies (such as local storage) to operate accounts, remember settings, measure traffic, and—when administrators enable advertising—support ad delivery and measurement.

## Categories we may use

1. **Strictly necessary** — Sign-in sessions, security, load balancing.
2. **Preferences** — Language, layout, dismissed notices.
3. **Analytics** — Aggregate traffic and reliability metrics (for example privacy-aware analytics or Google Analytics when enabled).
4. **Advertising** — When Google AdSense or other networks are enabled, those partners may set cookies to serve and measure ads, including personalised ads where allowed.

## Google advertising disclosures

If Google advertising or measurement products are active:

- Google and other third parties may use cookies or similar technologies on this and other sites.
- You can learn how Google uses data from sites that use its services in Google’s published documentation.
- You may control ad personalisation in your Google account settings and browser controls.
- Where law requires consent for non-essential cookies or personalised ads, we aim to present appropriate choices.

## Your controls

- Browser settings to block or delete cookies
- Site cookie banner choices where shown
- Account privacy settings where offered
- Industry opt-out tools where available for interest-based ads

Essential cookies may still be required for sign-in and security.

## Updates

Administrators may update this policy through the CMS. The published version on this page is the current version.

## Contact

Privacy or cookie questions: use **Me → Contact** with the subject “Cookies”.`
	},
	employer_guide: {
		title: "Employer guide — CareerBridge",
		summary: "How organisations register, verify, post jobs and treat applicants on CareerBridge.",
		body: `## Purpose

CareerBridge helps employers present verified company information, publish vacancies and manage applications.

## Getting started

1. Register an **employer** service account (separate from author or reader accounts).
2. Complete company profile fields the desk requires.
3. Complete verification steps when enabled (documents, domain email, or paid activation as configured by administrators).
4. Post jobs with accurate titles, locations, compensation ranges where required by law or house policy, and clear application instructions.

## Fair hiring

- Do not request money for applications or training as a condition of consideration.
- Do not discriminate unlawfully.
- Keep applicant data confidential and use it only for recruitment.

## Paid products

Featured jobs, company boosts and subscription packages are optional and priced by administrators. Ads and boosts must not use misleading claims.

## Contact

Employer support: **Me → Contact** with subject “CareerBridge employer”.`
	},
	career_resources_guide: {
		title: "Career Resources library",
		summary: "How the admin-curated career resources hub works for job seekers.",
		body: `## What you will find

Guides, tools and external links published by LedgerlinePress staff into the Career Resources library. Empty categories mean staff have not published items yet.

## Quality

Resources should be practical and non-deceptive. We do not sell guaranteed jobs. Beware of third-party sites that demand upfront fees for placement.

## Updates

Administrators add, edit and retire resources without changing application code.`
	},
	cv_builder_guide: {
		title: "CV builder",
		summary: "Using the CV builder for CareerBridge applications.",
		body: `## Overview

The CV builder helps candidates structure experience, education and skills. Features available to you depend on admin configuration (free vs premium modules).

## Tips for a strong CV

- Be truthful about dates and titles
- Quantify achievements where possible
- Tailor summaries to the role
- Keep contact details current
- Export or copy only formats the employer accepts

LedgerlinePress does not guarantee interviews or offers.`
	},
	studyhub_guide: {
		title: "StudyHub courses",
		summary: "Courses, assessments and certificates managed by the desk.",
		body: `## Learning on StudyHub

Courses, notes, exams and certificates are created and priced by administrators or authorised instructors.

## Conduct

- Do not share exam answers in public forums in a way that undermines assessment integrity
- Respect instructor copyright
- Complete payment only through official checkout

## Certificates

Certificates are issued only when course rules and grading requirements configured by the desk are met.`
	},
	savings: {
		title: "Fixed-term savings",
		summary: "Optional fixed-term savings products offered by the publisher under published terms—not a bank deposit guarantee scheme unless stated.",
		body: `## How savings on Ledgerline works

Some publishers offer **optional fixed-term savings products** on this site. These are not the same as a licensed bank current account unless the publisher explicitly states a regulated banking partner.

### Typical steps

1. Read the product terms (duration, rate, early withdrawal rules)
2. Open a savings account for a chosen product
3. Deposit using a supported method (for example mobile money or bank transfer)
4. At maturity, interest is applied according to the published formula
5. Withdrawal follows the product rules and any review steps the desk requires

### What is real—and what is not

- Rates and terms are set by the publisher and shown before you accept
- Deposits should only be made through channels the site displays
- This is **not** a promise of unlimited returns or “risk-free riches”
- If a product is paused or full, new openings may be closed

### Risk and responsibility

Only commit funds you can afford under the stated lock-in period. Review Terms and the product sheet carefully. For regulated banking products in your country, confirm the licence details the publisher provides.

### Support

Questions about a deposit status or maturity date: Contact page, subject “Savings”.`
	},
	join: {
		title: "Why join Ledgerline",
		summary: "Benefits of creating a free member account.",
		body: `## Benefits of joining

Creating a free Ledgerline account lets you do more than read as a guest:

- **Follow the newsroom** with a saved profile and preferences
- **Take part in community features** the publisher enables—comments, open feed, polls, and moderated rooms
- **Receive notifications** for messages, friend requests, and important account events
- **Use the Earn dashboard** to see any participation credits the desk has enabled under published rates
- **Set a payout method** in your country when you become eligible
- **Apply to contribute** if you want to write under editorial review

## What joining is not

Membership is free to create. Optional deposits or subscriptions apply only where clearly stated (for example faster verification or a paid room). We do not guarantee income. We never ask you to click advertisements.

## Before you continue

By creating an account you agree to our Terms of Use and Privacy Policy. You must be old enough to form a binding agreement in your country (and at least 18 if you will use advertising-related publisher tools in a commercial capacity).`
	}
};
var DEFAULT_JOIN_BENEFITS_HTML = "";
async function seedCmsPages(force = false) {
	const sql = await getSql();
	for (const [slug, page] of Object.entries(DEFAULT_PAGES)) if (force) await sql`
        insert into site_pages (slug, title, summary, body_md, updated_at)
        values (${slug}, ${page.title}, ${page.summary}, ${page.body}, now())
        on conflict (slug) do update set
          title = excluded.title,
          summary = excluded.summary,
          body_md = excluded.body_md,
          updated_at = now()
      `;
	else await sql`
        insert into site_pages (slug, title, summary, body_md, updated_at)
        values (${slug}, ${page.title}, ${page.summary}, ${page.body}, now())
        on conflict (slug) do update set
          title = case when coalesce(site_pages.body_md, '') = '' then excluded.title else site_pages.title end,
          summary = case when coalesce(site_pages.body_md, '') = '' or length(coalesce(site_pages.summary,'')) < 40 then excluded.summary else site_pages.summary end,
          body_md = case when coalesce(site_pages.body_md, '') = '' or length(site_pages.body_md) < 200 then excluded.body_md else site_pages.body_md end,
          updated_at = case when coalesce(site_pages.body_md, '') = '' or length(site_pages.body_md) < 200 then now() else site_pages.updated_at end
      `;
	await sql`
    update site_settings set
      join_benefits_html = case
        when coalesce(join_benefits_html, '') = '' then ${DEFAULT_JOIN_BENEFITS_HTML}
        else join_benefits_html
      end,
      savings_intro_md = case
        when coalesce(savings_intro_md, '') = '' then ${DEFAULT_PAGES.savings.body}
        else savings_intro_md
      end,
      member_guide_url = case
        when coalesce(member_guide_url, '') = '' then '/Ledgerline-Official-Guide.pdf'
        else member_guide_url
      end
    where id = 1
  `;
	return "CMS pages ready.";
}
async function getCmsPage(slug) {
	const sql = await getSql();
	try {
		await seedCmsPages(false);
	} catch {}
	const rows = await sql`select * from site_pages where slug = ${slug}`;
	if (rows[0]) return {
		slug,
		title: text(rows[0].title),
		summary: text(rows[0].summary),
		body: text(rows[0].body_md)
	};
	const d = DEFAULT_PAGES[slug];
	if (!d) return null;
	return {
		slug,
		title: d.title,
		summary: d.summary,
		body: d.body
	};
}
async function listCmsPages() {
	const sql = await getSql();
	try {
		await seedCmsPages(false);
	} catch {}
	return (await sql`select slug, title, summary, updated_at from site_pages order by slug`).map((r) => ({
		slug: text(r.slug),
		title: text(r.title),
		summary: text(r.summary),
		updatedAt: String(r.updated_at)
	}));
}
async function saveCmsPage(adminId, input) {
	const sql = await getSql();
	await requireAdmin(sql, adminId);
	await sql`
    insert into site_pages (slug, title, summary, body_md, updated_at)
    values (
      ${input.slug.trim().toLowerCase().slice(0, 40)},
      ${input.title.trim().slice(0, 200)},
      ${input.summary.trim().slice(0, 500)},
      ${input.body.slice(0, 1e5)},
      now()
    )
    on conflict (slug) do update set
      title = excluded.title,
      summary = excluded.summary,
      body_md = excluded.body_md,
      updated_at = now()
  `;
	return "Page saved.";
}
async function getSiteExtras() {
	const sql = await getSql();
	try {
		const r = (await sql`
      select member_guide_url, member_guide_label, join_benefits_html, savings_intro_md,
             require_email_verification
      from site_settings where id = 1
    `)[0] || {};
		const reqEv = r.require_email_verification;
		return {
			memberGuideUrl: text(r.member_guide_url),
			memberGuideLabel: text(r.member_guide_label) || "Download full website guide (PDF)",
			joinBenefitsHtml: text(r.join_benefits_html) || DEFAULT_JOIN_BENEFITS_HTML,
			savingsIntroMd: text(r.savings_intro_md) || DEFAULT_PAGES.savings.body,
			requireEmailVerification: reqEv === void 0 || reqEv === null ? true : reqEv === true || reqEv === "t" || reqEv === "true" || reqEv === 1
		};
	} catch {
		return {
			memberGuideUrl: "",
			memberGuideLabel: "Download full website guide (PDF)",
			joinBenefitsHtml: DEFAULT_JOIN_BENEFITS_HTML,
			savingsIntroMd: DEFAULT_PAGES.savings.body,
			requireEmailVerification: true
		};
	}
}
async function saveSiteExtras(adminId, input) {
	const sql = await getSql();
	await requireAdmin(sql, adminId);
	await sql`
    update site_settings set
      member_guide_url = coalesce(${input.memberGuideUrl ?? null}, member_guide_url),
      member_guide_label = coalesce(${input.memberGuideLabel ?? null}, member_guide_label),
      join_benefits_html = coalesce(${input.joinBenefitsHtml ?? null}, join_benefits_html),
      savings_intro_md = coalesce(${input.savingsIntroMd ?? null}, savings_intro_md),
      updated_at = now()
    where id = 1
  `;
	if (input.memberGuideUrl !== void 0) await sql`update site_settings set member_guide_url = ${String(input.memberGuideUrl).slice(0, 500)} where id = 1`;
	if (input.memberGuideLabel !== void 0) await sql`update site_settings set member_guide_label = ${String(input.memberGuideLabel).slice(0, 120)} where id = 1`;
	if (input.joinBenefitsHtml !== void 0) await sql`update site_settings set join_benefits_html = ${String(input.joinBenefitsHtml).slice(0, 2e4)} where id = 1`;
	if (input.savingsIntroMd !== void 0) await sql`update site_settings set savings_intro_md = ${String(input.savingsIntroMd).slice(0, 5e4)} where id = 1`;
	if (input.requireEmailVerification !== void 0) await sql`update site_settings set require_email_verification = ${Boolean(input.requireEmailVerification)} where id = 1`;
	return "Site extras saved.";
}
var listCmsPagesFn_createServerFn_handler = createServerRpc({
	id: "485214a353b344e5dfb3c032c8ffbb7c378256fc15628e8acdde89748489a14a",
	name: "listCmsPagesFn",
	filename: "src/lib/news/cms-pages.ts"
}, (opts) => listCmsPagesFn.__executeServer(opts));
var listCmsPagesFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listCmsPagesFn_createServerFn_handler, async ({ context }) => {
	if (!context.userId) throw new Error("Sign in");
	return listCmsPages();
});
var getCmsPageFn_createServerFn_handler = createServerRpc({
	id: "9a94665e38278c8fe07bb992a0df209335ddd09a0a4d53aee0535f58b3bfe611",
	name: "getCmsPageFn",
	filename: "src/lib/news/cms-pages.ts"
}, (opts) => getCmsPageFn.__executeServer(opts));
var getCmsPageFn = createServerFn({ method: "GET" }).inputValidator((d) => d).handler(getCmsPageFn_createServerFn_handler, async ({ data }) => getCmsPage(data.slug));
var saveCmsPageFn_createServerFn_handler = createServerRpc({
	id: "353a1be1420f2eed157a2dee6070cab38e88e849725c6ff07747d8e9d7bf0ff3",
	name: "saveCmsPageFn",
	filename: "src/lib/news/cms-pages.ts"
}, (opts) => saveCmsPageFn.__executeServer(opts));
var saveCmsPageFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(saveCmsPageFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in");
	return saveCmsPage(context.userId, data);
});
var seedCmsPagesFn_createServerFn_handler = createServerRpc({
	id: "21c3fcf8607a1dc06af010862d87d92854e3f2f5b19d3ee5f70aa6390eaaad15",
	name: "seedCmsPagesFn",
	filename: "src/lib/news/cms-pages.ts"
}, (opts) => seedCmsPagesFn.__executeServer(opts));
var seedCmsPagesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d = {}) => d || {}).handler(seedCmsPagesFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in");
	await requireAdmin(await getSql(), context.userId);
	return seedCmsPages(Boolean(data?.force));
});
var siteExtrasFn_createServerFn_handler = createServerRpc({
	id: "755a7f9a33baba6d69ae311ed27d8d4caf2ad0c9281d92f0d887b2df3796f0ae",
	name: "siteExtrasFn",
	filename: "src/lib/news/cms-pages.ts"
}, (opts) => siteExtrasFn.__executeServer(opts));
var siteExtrasFn = createServerFn({ method: "GET" }).handler(siteExtrasFn_createServerFn_handler, async () => {
	try {
		return await getSiteExtras();
	} catch (e) {
		console.error("[siteExtrasFn]", e);
		return {
			memberGuideUrl: "",
			memberGuideLabel: "Download full website guide (PDF)",
			joinBenefitsHtml: "",
			savingsIntroMd: "",
			requireEmailVerification: true
		};
	}
});
var saveSiteExtrasFn_createServerFn_handler = createServerRpc({
	id: "9e4e7f48b192b17e902c32d06b4b5871af528906cc30bc8f0441beae3f55db5b",
	name: "saveSiteExtrasFn",
	filename: "src/lib/news/cms-pages.ts"
}, (opts) => saveSiteExtrasFn.__executeServer(opts));
var saveSiteExtrasFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(saveSiteExtrasFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in");
	return saveSiteExtras(context.userId, data);
});
//#endregion
export { getCmsPageFn_createServerFn_handler, listCmsPagesFn_createServerFn_handler, saveCmsPageFn_createServerFn_handler, saveSiteExtrasFn_createServerFn_handler, seedCmsPagesFn_createServerFn_handler, siteExtrasFn_createServerFn_handler };

//# sourceMappingURL=cms-pages-Qsm8NgaZ.js.map