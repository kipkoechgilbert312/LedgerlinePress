-- Placement management: each placement is either served automatically on site slots,
-- or delivered by editors (sponsored article, newsletter).
alter table ad_placements add column if not exists fulfilment text not null default 'auto';
update ad_placements set fulfilment = 'editorial' where id in ('pl_sponsored_article', 'pl_newsletter');
alter table house_ads add column if not exists delivery_url text not null default '';
