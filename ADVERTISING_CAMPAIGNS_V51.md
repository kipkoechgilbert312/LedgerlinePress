# Advertising campaigns: admin approvals and advertiser status (v51)

## Admin: Desk → Advertising → Campaign approvals
- Lists every self-serve campaign. Filter by status: awaiting approval, awaiting payment, scheduled,
  live, paused, rejected, completed, all. Counts and a status chart at the top.
- Actions depend on status:
  - Awaiting approval: approve (optional note) or reject (reason required, shown to the advertiser).
  - Awaiting payment: confirm payment (provider reference required) or reject.
  - Live or scheduled: pause or complete.
  - Paused: resume or complete.
- Every action is checked on the server for admin or super admin, and recorded with the admin as actor.

## Campaign statuses
- Approving a campaign with a future start date sets it to scheduled. Without a future start it goes live.
- A paid campaign becomes live or scheduled from its dates (previously it was set to an intermediate status).
- Resume restores a paused campaign to live or scheduled if it is paid and in its dates.

## Advertiser dashboard
- Each campaign shows its status in plain words and the admin's reason, when there is one.
- Spend counts paid campaigns that are live, scheduled or completed.
- The dashboard requires sign-in.

## Staff exclusion from ad delivery
- Support and accountant are excluded, alongside admin, super admin, editor and marketer.

## Notes
- Owner payment through a provider is not built yet. Payment is confirmed by an admin after checking
  the provider reference.
- The house-ad delivery path and the existing Advertising network settings are unchanged.
