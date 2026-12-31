# Advertiser Dashboard: Read-only audit (LedgerlinePress)

Scope: the implementation guide's the repository and schema audit. No application code was
changed. Findings come from reading the repository; nothing was run against a database.

## 1. Summary
A self-serve advertising system already exists. It is not the system the guide describes, and it
has security and integrity gaps that must be fixed before any advertiser-facing work is built on it.
Build work should not start until the security items below are closed.

## 2. Critical findings (fixed, see ADVERTISER_SECURITY_FIXES.md)

| # | Finding | Where | Why it matters |
|---|---------|-------|----------------|
| C1 | Campaign review, campaign list and placement admin functions have no admin check. Any signed-in user can approve, reject, pause or list every advertiser's campaigns. | src/lib/news/self-serve-ads.server.ts: adminListAdCampaignsFn, adminReviewAdCampaignFn, adminUpsertAdPlacementFn | Cross-account access and unauthorised approvals. Guide §11, §3.2. |
| C2 | An advertiser can mark their own campaign paid by calling markCampaignPaidFn with any method and reference. Nothing is verified with a payment provider. | self-serve-ads.server.ts: markCampaignPaidFn | Violates "never treat a browser-submitted status as proof of payment" (guide §1). Campaigns can serve unpaid. |
| C3 | Staff test uses `!!user.role`, which is true for every account with any role. | markCampaignPaidFn: isStaff | Privilege escalation by role presence. |
| C4 | House-ad admin save and list functions have no admin check. The list returns all house ads including advertiser user ids. | src/lib/news/house-ads-stk.server.ts: adminSaveHouseAdFn, adminListHouseAdsFn | Unauthorised creation and edit of homepage ads; data exposure. |
| C5 | `profiles` has no `id` column, but 82 queries in 51 files filter it with `user_id = … or id = …`. Each such query fails. Several are inside try/catch blocks and silently return no role. | e.g. src/lib/tenant/context.server.ts:182, src/lib/news/verification.server.ts, src/lib/news/ad-networks.ts:550, src/lib/news/house-ads-stk.server.ts:25 | Role checks can silently fail. Likely contributor to "Admins only" errors and to the earlier sign-in role bounce. Needs a full enumeration (see the security fixes note). |

## 3. Other findings

- Duplicate campaign concept. Two createAdCampaignFn implementations both insert into `ad_campaigns`
  with different column sets: src/lib/news/self-serve-ads.server.ts:240 and
  src/lib/news/growth-revenue-seo.server.ts:553. Two advertiser UIs use them (src/routes/advertise.tsx
  and src/routes/advertiser.tsx). The guide forbids duplicate concepts.
- Overlapping delivery models: `house_ads` (homepage delivery via getHouseAdsForPlacementFn), `ad_campaigns`
  with `ad_campaign_creatives`, `self_serve_placements` (rail/sidebar slots), `distribution_items`
  (placement feed), and the network configuration in src/lib/news/ad-networks.ts. Only `house_ads` is
  read by page components. Campaigns reach pages only indirectly, when approval writes a `house_ads` row.
- No admin screen manages `ad_campaigns` or `house_ads`. Admin review and list functions are not called
  by any screen (grep: no callers in src/components or src/routes).
- Campaign status model differs from the guide. Code uses draft / pending_review / live / paused /
  ended / rejected / paid. The guide specifies ten states (draft, awaiting payment, awaiting approval,
  approved, scheduled, active, paused, completed, rejected, cancelled).
- Staff exclusion list (src/lib/news/ad-networks.ts:546) is admin, super_admin, editor, marketer. The
  guide also requires support and accountant. Exclusion is applied in one delivery path, not in
  page-ad, ad-slot or global-site-ads.
- Network configuration contains `headerScript` (ad-networks.ts:44). Guide §11 forbids executing
  advertiser or unvetted script; the trust boundary for network scripts must be decided.
- Advertiser pages: src/routes/advertise/dashboard.tsx uses the current-user hook but not the RequireAuth
  gate. Confirm behaviour for signed-out visitors.
- Currency: "KES" appears in 163 source files. The guide asks for a configured currency, not hardcoding.
- Positive: the M-Pesa STK path verifies payment through the Safaricom callback (/api/mpesa/stk-callback),
  and manual confirmation is restricted to admins (house-ads-stk.server.ts:436-441). This is the pattern
  to reuse for payments. Pricing is read from the placement in the database, not the browser.

## 4. Existing assets to reuse (guide §15: reuse before creating)
- Auth: Better Auth session via authMiddleware (src/lib/auth/middleware.ts). Reuse; add no new auth.
- Advertiser identity: `advertiser_accounts` (migrations/0003) linked by user_id. Reuse.
- Campaigns: `ad_campaigns` and `ad_campaign_creatives`. Keep one, after deciding the canonical version (decision D1).
- Packages and placements: `ad_packages`, `ad_placements` (migrations/0055, 0103). Admin-managed; reuse.
- Orders: `ad_orders` (migrations/0055). Reuse as the commercial order record.
- Statistics: `ad_campaign_stats_daily`. Needs event-level tracking for the guide's measurement rules.
- Verified payment: M-Pesa STK path in house-ads-stk.server.ts.
- Audit: `fin_audit_log` (used by migrations and runner). Confirm fit for advertiser audit (decision D4).
- Ledger: `fin_*` tables (migrations/0235-0237) with double-entry journal (`ledger_journal`, `ledger_lines`).
  Candidate for the immutable ledger in guide §10 (decision D3).
- Existing advertiser UI: src/routes/advertise.tsx, src/routes/advertise/dashboard.tsx,
  src/routes/advertise/takeover.tsx, src/routes/advertiser.tsx (legacy, to retire after consolidation).

## 5. Implementation map (file level, proposed)

| Guide area | Existing file(s) | Action |
|------------|------------------|--------|
| Campaign server logic | self-serve-ads.server.ts, growth-revenue-seo.server.ts | Consolidate into one module; delete the duplicate createAdCampaign. |
| Server function wrappers | self-serve-ads-function.ts, growth-revenue-seo-function.ts | Keep one wrapper set. |
| Admin review | self-serve-ads.server.ts (adminReviewAdCampaignFn) | Add role check; route through a status transition function (guide §4.1). |
| Payment | self-serve-ads.server.ts (markCampaignPaidFn), house-ads-stk.server.ts | Remove self-declared paid; mark paid only from verified callbacks. |
| Delivery | global-site-ads.tsx, page-ad.tsx, ad-slot.tsx, house-ad.tsx, ad-networks.ts | Create one central decision service (guide §8); components call only it. |
| Staff exclusion | ad-networks.ts (STAFF) | Extend to support and accountant; apply in the central service. |
| Advertiser UI | routes/advertise/*, routes/advertiser.tsx | Consolidate under /advertiser/* per guide §9 after decisions. |
| Admin UI | components/desk-app.tsx (no ad campaign tab) | Add an Advertising section for approvals, inventory, pricing, audit. |
| Schema | migrations 0003, 0055, 0070, 0103, 0113, 0235-0237 | Additive migrations only (guide §10). |
| Analytics | ad_campaign_stats_daily, house_ads counters | New event table with dedupe (guide §6.2). |

## 6. Next steps
- Close C1–C5 (done, see ADVERTISER_SECURITY_FIXES.md). Enumerate every `profiles … or id` query (C5) and fix it
  with user_id-only lookups. Add role checks to all admin ad functions. Remove self-declared payment.
  Extend the staff list. Each fix needs a test that a non-admin receives an error.
- Continue the advertiser build as the guide describes, reusing the assets above.

## 7. Decisions needed before the advertiser build continues
- D1. Canonical campaign system: keep `self-serve-ads.server.ts` (more complete) and retire the growth copy, or the reverse?
- D2. Payment providers: M-Pesa STK only, or also card/PayPal? The guide says only configured, real providers.
- D3. Ledger: use the existing fin_* double-entry ledger for advertiser charges and refunds?
- D4. Audit log: reuse fin_audit_log, or create an advertiser audit table?
- D5. Roles: advertisers as an existing role, or a new role plus organisation membership? (Guide §3.2 allows one account per advertiser to start.)
- D6. Network header scripts: keep as trusted, admin-only configuration, or remove?
- D7. Currency: keep KES as the single configured currency, or make it configurable now?

## 8. Verification notes
- Findings C1–C5 were verified by reading the cited lines. C5's count is from a text search of
  `src`; each query's error handling still needs review.
- No migration or runtime test was executed in this audit.
