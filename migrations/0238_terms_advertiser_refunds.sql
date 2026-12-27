-- Adds the advertiser campaign refund section to the live Terms page.
-- Seeding never overwrites an existing page, so the default text alone would not reach the live site.
-- Idempotent: skips if the section is already present, or if the page no longer has the anchor heading.

update site_pages
set body_md = replace(
      body_md,
      '## Third-party dealings',
      $refund$## Advertiser campaign refunds

This section covers advertising campaigns only. Refunds for courses, events, tips and classifieds are not covered by this section.

- Unspent campaign money may be refunded once the campaign has ended. Unspent money is the part of the paid budget that has not been used to deliver the campaign.
- Refunds are paid only to the number or account that paid for the campaign.
- We will refund within 30 days of receiving the request.
- A second Ledgerline administrator must approve every refund before it is paid.
- Instead of a refund, the advertiser may ask us to move the unspent amount to another open campaign of theirs.

## Third-party dealings$refund$),
    updated_at = now()
where slug = 'terms'
  and position('## Advertiser campaign refunds' in body_md) = 0
  and position('## Third-party dealings' in body_md) > 0;
