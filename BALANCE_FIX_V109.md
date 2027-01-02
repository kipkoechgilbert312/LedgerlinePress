# One balance (v109)

**Rule:** `earnings` = money earned. `user_wallets` = money topped up. Wallet page shows both added together.

## Install
1. Back up your database.
2. `npm install`, then `npm run db:migrate`, then `npm run build`.
   Run the migration before starting the new code.

## Check after installing
Old wallet balances are kept in `wallet_balance_backup_0290`. The new wallet keeps only confirmed top-ups.
Some sales and tips never reached `earnings` (the database rejected them). Review who went down:

```sql
select b.user_id, b.available_cents as old_wallet, w.available_cents as topups_now,
       ll_earned_balance(b.user_id) as earnings_now
from wallet_balance_backup_0290 b join user_wallets w using (user_id)
where b.available_cents > w.available_cents + ll_earned_balance(b.user_id);
```

Old wallet withdrawals are all counted against earnings (the cautious choice: nothing is paid twice).

## Added in v110
- Admin checks in payments now read the role from `profiles`; the admin payment settings call the server properly.
- Platform-core admin actions now require an admin (before, any signed-in user could use them).
- `/earn` shows the same wallet total as `/wallet`. The old `platform_wallet_balances` table was never filled and is no longer shown.

## Added in v111
- Server files now use `src/lib/news/roles.server.ts` to identify the user and admins.
- Only admins or the M-Pesa callback can confirm a payment (customers could otherwise confirm their own).
- Ad campaign admin list and review now require an admin.
- Betting markets, fixtures, savings products and error logs now require an admin (any signed-in user could use them).

## CV builder (v112)
- Flow: details -> payment (email + M-Pesa number) -> prompt -> download and email.
- M-Pesa prompt confirms automatically. Till/paybill codes, bank, crypto and PayPal wait for approval in the desk's CV orders.
- Needs: M-Pesa keys, `BETTER_AUTH_URL` set to your public https address, a callback secret (Desk -> Security), email settings, and "services auto confirm" on.
- Run `npm run db:migrate`.
$
## Admin finance (v113)
- Desk -> Earnings and Payouts show all authors to admins; authors still see only their own.
- Approve is not paid. "Confirm paid" needs the transaction reference.
