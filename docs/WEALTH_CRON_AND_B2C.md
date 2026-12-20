# Wealth: Cron maturity, B2C callbacks, referral payouts

## Maturity cron

- **HTTP endpoint:** `GET|POST /api/cron/maturity?limit=50`
- **Auth:** header `x-cron-secret: <CRON_SECRET>` or `Authorization: Bearer <CRON_SECRET>`
- **Secret:** `wrangler secret put CRON_SECRET` (required in production)
- **Wrangler:** `triggers.crons: ["0 3 * * *"]` (03:00 UTC daily) in `wrangler.jsonc`
- Cloudflare Cron Triggers invoke the Worker `scheduled` event. Point your scheduler (or a thin scheduled fetch) at:

  ```
  POST https://<SITE_URL>/api/cron/maturity
  x-cron-secret: <CRON_SECRET>
  ```

- Staff can still run **Process due maturities** from Desk → Ledgerline Wealth.

## B2C Result vs Timeout (separate URLs)

| URL | Purpose |
|-----|---------|
| `/api/mpesa/b2c-callback` | **ResultURL** — success or confirmed failure |
| `/api/mpesa/b2c-timeout` | **QueueTimeOutURL** — outcome **unknown**; funds stay reserved |

Register both on Daraja. `submitWalletWithdrawalB2c` defaults:

- Result → `${SITE_URL}/api/mpesa/b2c-callback`
- Timeout → `${SITE_URL}/api/mpesa/b2c-timeout`

Timeout never auto-releases or auto-pays. Late success on ResultURL finalizes once.

## Referral mass payout

Desk → Ledgerline Wealth → **Referral commissions**:

1. Load commissions
2. Select earned rows → **Bulk approve** → status `payable`
3. **Mark paid** with payout reference after actual disbursement

States: earned → payable → paid (or held / reversed).
