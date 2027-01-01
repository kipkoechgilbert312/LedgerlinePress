-- Admin-configured charging for wallet-funded adverts
create table if not exists ad_billing (id int primary key default 1 check (id = 1), model text not null check (model in ('cpm','cpc','daily')), rate_cents bigint not null check (rate_cents > 0), updated_by text not null);
alter table house_ads add column if not exists fin_campaign_id text;
create table if not exists ad_billing_usage (ad_id text primary key, carry bigint not null default 0, last_day date);
create or replace function ad_can_serve(p_ad text) returns boolean language sql stable as $$
  select a.fin_campaign_id is null or exists (
    select 1 from ad_billing b
    join fin_campaigns c on c.id = a.fin_campaign_id
    left join ad_billing_usage u on u.ad_id = p_ad
    where (b.model = 'daily' and u.last_day = (now() at time zone 'Africa/Nairobi')::date)
       or (c.status = 'live' and c.funded_cents - c.spent_cents - c.refunded_cents - c.held_cents > 0
           and (c.daily_limit_cents = 0 or c.daily_limit_cents > (select coalesce(sum(amount_cents), 0) from fin_campaign_spend s where s.campaign_id = c.id and s.created_at >= date_trunc('day', now())))))
  from house_ads a where a.id = p_ad
$$;
create or replace function ad_bill(p_ad text, p_kind text) returns void language plpgsql as $$
declare b ad_billing; c fin_campaigns; u ad_billing_usage; cid text; amt bigint := 0; today date := (now() at time zone 'Africa/Nairobi')::date; spent_today bigint;
begin
  select fin_campaign_id into cid from house_ads where id = p_ad;
  select * into b from ad_billing where id = 1;
  if cid is null or b.id is null then return; end if;
  insert into ad_billing_usage (ad_id) values (p_ad) on conflict do nothing;
  select * into u from ad_billing_usage where ad_id = p_ad for update;
  select * into c from fin_campaigns where id = cid for update;
  if c.status <> 'live' then return; end if;
  if b.model = 'cpm' and p_kind = 'view' then amt := (u.carry + b.rate_cents) / 1000; u.carry := (u.carry + b.rate_cents) % 1000;
  elsif b.model = 'cpc' and p_kind = 'click' then amt := b.rate_cents;
  elsif b.model = 'daily' and p_kind = 'view' and u.last_day is distinct from today then amt := b.rate_cents; u.last_day := today;
  end if;
  update ad_billing_usage set carry = u.carry, last_day = u.last_day where ad_id = p_ad;
  amt := least(amt, c.funded_cents - c.spent_cents - c.refunded_cents - c.held_cents);
  if c.daily_limit_cents > 0 then
    select coalesce(sum(amount_cents), 0) into spent_today from fin_campaign_spend where campaign_id = cid and created_at >= date_trunc('day', now());
    amt := least(amt, c.daily_limit_cents - spent_today);
  end if;
  if amt > 0 then perform fin_campaign_record(cid, b.updated_by, amt, case when p_kind = 'view' then 1 else 0 end, 0, 'auto-' || gen_random_uuid()); end if;
end $$;
