
-- Descriptions are required at application layer for market listings and deals.
-- Flag empty active listings for seller review (do not auto-delete).
update market_listings
  set status = 'draft'
  where status = 'active'
    and length(trim(coalesce(description, ''))) < 20;
