# LedgerlinePress Affiliate & Referral Network

Implementation follows `LedgerlinePress_Affiliate_Network_Implementation_Guide.docx`.

## What was added

### Database (`migrations/0207_affiliate_network.sql`)
- `affiliates`, `aff_network_links`, `aff_network_clicks`, `affiliate_referrals`
- `affiliate_commission_rules` (seeded for registration, news readership, CareerBridge, EventsHub, SokoHub, SkillMarket, advertising)
- `affiliate_conversions`, `affiliate_commissions` (ledger)
- `affiliate_reading_events`, `affiliate_withdrawals`, `affiliate_payouts`
- `affiliate_fraud_flags`, `affiliate_audit_log`, `affiliate_marketing_assets`
- Programme + payment API key columns on `site_settings` (no hardcoded secrets)

Table names `aff_network_*` avoid collision with the existing product-affiliate `affiliate_links` table (migration 0009).

### Server library (`src/lib/affiliate/`)
- **Attribution**: first-touch (configurable), recent-account gate, self-referral block, hashed click tokens
- **Commission engine**: idempotent conversions, fixed/percentage rules, caps, hold release, reversals
- **Affiliate service**: apply, links, balance (derived from ledger), withdrawal with `SELECT … FOR UPDATE`
- **Settings**: admin-configurable rates, windows, M-Pesa Daraja / PayPal / bank keys
- **Server functions**: affiliate portal + admin desk APIs

### Routes
| Path | Purpose |
|------|---------|
| `/ref/$code` | Click tracking + cookie + safe redirect |
| `/affiliate` | Public programme overview |
| `/affiliate/register` | Application form |
| `/affiliate/dashboard` | Stats, links, QR, commissions, CSV export, withdraw |
| `/affiliate/terms` | Programme terms |
| `/desk/affiliates` | Admin: applications, settings/API keys, rules, withdrawals |

### Me tab
Fallback directory includes **Affiliate programme** → `/affiliate`.

### Payments
Admin configures only API keys / instructions in Desk → Affiliates → settings:
- `manual_mpesa` — record payment reference
- `mpesa_daraja` — consumer key/secret, shortcode, passkey, env
- `paypal` — client id/secret
- `bank` — free-text instructions  

Nothing is hardcoded in source.

### News reading & multi-service
Rules are seeded (disabled by default). Enable per event in Desk → rules.  
Services call `emitAffiliateConversion({ eventType, service, userId, idempotencyKey, eligibleNetAmountCents, … })` from server code only after the real business milestone (payment confirmed, account verified, reading milestone, etc.).

### Tests
`src/lib/affiliate/affiliate.test.ts` — utils (codes, hashing, path safety).  
Extend with DB-backed tests once migrations are applied.

### Known follow-ups (from prior notes)
- Cookie is intentionally not HttpOnly so the client can bridge the token on login; server stores only the SHA-256 hash.
- Withdrawal uses a transaction + row lock on `affiliates`.
- Prefer integrating `/desk/affiliates` into `desk-app.tsx` tab list when you share that component’s tabs.

## Deploy (Ubuntu / Termux → LedgerlinePress)

1. Unzip this project onto the server.
2. `npm ci` (or `npm install`).
3. Ensure `DATABASE_URL` (Neon) and auth env vars are set.
4. `npm run db:migrate` — applies `0207_affiliate_network.sql`.
5. `npm run build && npm run deploy` (or your PM2 / wrangler flow).
6. In Desk → Affiliates: enable programme, set rules, paste payment API keys.
7. Approve affiliates; share `/ref/{CODE}` links.

## Integration snippet (registration)

After a new account is verified:

```ts
import { emitAffiliateConversion } from "@/lib/affiliate";
// and/or bridgeAttributionFn from the client with the llp_aff_token cookie value

await emitAffiliateConversion({
  eventType: "account_verified",
  service: "platform",
  userId,
  idempotencyKey: `account_verified:${userId}`,
});
```

For EventsHub ticket payment, SokoHub listing payment, etc., use the matching `event_type` from the seeded rules with a unique `idempotencyKey` tied to the payment id.
