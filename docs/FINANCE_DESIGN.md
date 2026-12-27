# LedgerlinePress: reader rewards, wallets, campaigns and funding

Status: Phases 1 to 5 are built (see ROUND24_FINANCE_PHASES_2_TO_5.txt). Phase 6 (reports and exports) is not. Ledger tables are named ledger_accounts, ledger_journal and ledger_lines.
Decisions 1 to 8 were given for Phase 1 and are applied in section 10.

## 1. Accounts (separate ledgers)

| Account | Holds | Source of money | Can pay out |
|---|---|---|---|
| Reader rewards pool | Money reserved for reader rewards | Admin deposits; agreed share of net ad revenue | Reader rewards only |
| Author payments pool | Money reserved for author payments | Admin deposits; agreed share of net ad revenue | Author payments only |
| Operating float | Money for operating costs and transfers | Admin deposits; agreed share of net ad revenue | Approved operating payments |
| Campaign escrow (per campaign) | Advertiser prepayments, one balance per campaign | Advertiser payment before go-live | Campaign delivery only; unspent handled by refund policy |
| Collected revenue | Revenue received, not yet allocated | Advertiser payments, other revenue | Only by allocation to the accounts above |

Admin-deposited money and collected revenue are stored with different source types, so they can always be told apart.

## 2. Ledger rules

- Double-entry. Every movement is a journal entry with at least two lines (debit and credit) that balance.
- Each entry records: source type (deposit, advertiser_payment, allocation, reward_accrual,
  reward_approval, reward_rejection_release, payout, transfer, refund, reversal), amount, currency,
  transaction reference, responsible admin (or system), and timestamp.
- Entries are never updated or deleted. A mistake is corrected by a reversing entry.
- A payment or transfer is refused if the source account's available balance is below the amount.
- Available balance = funded total − reserved (pending rewards and approved-but-unpaid) − paid.

## 3. Reward states

    accrued (pending) --holding period ends + checks pass--> approved --payout sent--> paid
           |                                                   |
           +--fraud or ineligible / admin rejects--> rejected   +--(not paid, cancelled) --> rejected
    rejected --> amount returns to the Reader rewards pool as available

- Pending: recorded, held during the verification period. Reserved in the pool. Not a payable amount.
- Approved: passed verification, available for payout.
- Paid: payment confirmed by the payment provider.
- Rejected: invalid, fraudulent or ineligible. Amount returns to the pool automatically, with a reason.
- The holding period is editable (default in section 9).

## 4. Verified-visitor rule for shares

1. Every share link carries the sharer's unique referral code.
2. An anonymous click earns nothing.
3. The visitor is verified only after: account registered, email verified, and anti-fraud checks
   passed (duplicate account and device/IP velocity checks, disposable email check).
4. A reward is recorded only when the referred, verified visitor completes a qualifying action.
5. Each qualifying action is recorded with a unique key (sharer, referred account, article, action)
   so the same activity cannot pay twice.
6. Suspicious or duplicate accounts are flagged and their rewards are rejected, with a reason.

## 5. Reader wallet (what the reader sees)

- Balance available, pending (held), approved (awaiting payment), paid, and rejected.
- Each reward line: date, action, amount, status, and rejection reason where applicable.
- Payment history with references.

## 6. Advertiser campaigns

- An advertiser pays before the campaign goes live. Campaign goes live only when escrow is funded.
- Each campaign has its own budget and spending limit. Spend is recorded per campaign.
- Advertisers see: spend, remaining budget, and performance (delivered actions, reach).
- When spend is recognised, the net amount is allocated by the agreed percentages (section 9).
- Unspent balance stays available for future campaigns, or is refunded under the refund policy.

## 7. Admin funds and payments

Admin can: deposit money into the reward ledger or operating float (with source reference),
authorise payments from funds already collected, transfer between approved accounts where
permitted, and view available, reserved, pending, completed payments and total deposits.
Every deposit, transfer and payment records source, amount, date, reference and responsible admin.

Controls: no spending beyond available funds; pending rewards are never treated as approved
payments; rejected rewards return to the right pool; large payments need a second approver (decision 6).

## 8. Build order

1. Phase 1 — Ledger foundation: journal tables, balanced entries, immutability, available-balance
   checks, audit trail. Migrate existing pool figures into the ledger as opening balances.
2. Phase 2 — Reward states: pending, approved, rejected, holding period, rejection release,
   automatic fraud checks, reader wallet screens.
3. Phase 3 — Verified referrals: referral codes on share links, verification, deduplication.
4. Phase 4 — Campaigns: prepaid escrow, per-campaign budgets, advertiser reporting, allocation.
5. Phase 5 — Payments: connect a payment provider; payouts only from approved, funded balances.
6. Phase 6 — Reports: complete financial position for every account, exports.

Phase 5 needs a payment provider account and credentials. It is not something I can test here.

## 9. Decisions needed before Phase 1

1. Payment channel for reader and author payouts (for example M-Pesa business payouts, bank transfer).
2. Ad revenue split. The brief gives readers 20% of net ad revenue. What share goes to authors,
   and what to operating costs? The current pool split (80% readers / 20% authors of pool funding)
   conflicts with the separate-accounting rule and should be replaced by the agreed split.
3. Holding period before approval (suggested: 72 hours, editable).
4. Definition of "verified" for shares (suggested: email verified plus the anti-fraud checks above).
5. Refund policy for unspent campaign balances (refund after how many days, to which account).
6. Approval rule: one admin, or two admins for payments above an amount (suggested: above KES 50,000).
7. Currency and rounding (suggested: KES, stored in cents, rounded down).
8. Tax and regulatory obligations for payouts and advertiser payments in Kenya. Confirm with an accountant or lawyer before Phase 5.

## 10. Phase 1 as built

- Accounts: bank_cash (real money, asset), reader_pool, author_pool, operating, float_fund,
  revenue_collected. Pools are separate accounts; no money moves between pools except by
  allocation or the permitted operating transfer.
- Revenue split (editable, must total 100): reader 20%, author 50%, operating 30%. Rounding goes to operating.
- Holding period, two-admin threshold (KES 50,000) and refund period (30 days) are stored as settings.
  Only the threshold is used so far (by payouts in Phase 5). Holding period is used in Phase 2.
- Postings: balanced, atomic (one statement), refused if they would overdraw an account, unique reference,
  append-only (update and delete are blocked by a database trigger where the database allows it).
- Amounts: integer cents; KES input is rounded down.
- Opening balances: the existing reward pool figures are posted once as deposits from bank cash.
- Admin: Desk -> Finance shows every account balance, deposits, revenue, allocations, transfers,
  settings and the journal with reference and admin.

Not in Phase 1 (unchanged):
- Reader reward credits still use the legacy pool counters. They move onto the ledger in Phase 2,
  together with reservations for pending rewards.
- No payments are sent (Phase 5).
- Refunds and campaigns (Phase 4).
- Reserved and pending figures show zero until Phase 2 and Phase 5.

Before Phase 5 (payments), your accountant or lawyer must confirm the Kenyan tax, payout and
advertising obligations, as decided in item 8.

## 11. Compliance confirmations (Desk -> Finance)

- Three obligations are tracked separately: tax, payout, advertising.
- Each is confirmed by an accountant or lawyer (advisor reference required), or by an admin self-review
  (written notes of at least 40 characters required). The record shows who confirmed, when, and on what basis.
- A self-review is the admin's own judgment, not legal or tax advice. Confirmation can be withdrawn with a reason.
- Payments (Phase 5) call assertPaymentsAllowed(), which refuses until all three are confirmed.
