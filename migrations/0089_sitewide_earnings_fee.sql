-- SITE-WIDE: every row inserted into `earnings` automatically takes platform fee + tax
-- and deposits the take into float-platform-revenue. Not limited to open feed.

-- Deposit fee (on inbound money / top-ups) — optional
alter table site_settings add column if not exists deposit_fee_enabled boolean not null default false;
alter table site_settings add column if not exists deposit_fee_bps int not null default 0;

-- Ensure platform account exists
insert into float_accounts (id, kind, label, identifier, currency, balance_cents, low_threshold_cents, sort_order, active)
values (
  'float-platform-revenue',
  'platform_revenue',
  'Platform revenue (fees & tax)',
  'system',
  'KES',
  0,
  0,
  0,
  true
)
on conflict (id) do nothing;

-- Function: apply fee/tax to NEW earnings row (modifies amount_cents to NET)
create or replace function ll_apply_earnings_platform_fee()
returns trigger
language plpgsql
as $$
declare
  fee_on boolean := true;
  tax_on boolean := false;
  fee_bps int := 1000;
  tax_bps int := 500;
  gross int;
  fee_cents int;
  tax_cents int;
  net int;
  acct text := 'float-platform-revenue';
  auto_dep boolean := true;
  take int;
  new_bal int;
  lid text;
begin
  -- Skip if already marked net or zero
  if NEW.amount_cents is null or NEW.amount_cents <= 0 then
    return NEW;
  end if;
  -- Avoid double-fee: if note already contains '(net)' or ref_key starts with platform:
  if NEW.note is not null and (NEW.note like '%(net)%' or NEW.note like '%(net after fee/tax)%') then
    return NEW;
  end if;
  if NEW.ref_key is not null and NEW.ref_key like 'platform:%' then
    return NEW;
  end if;

  begin
    select
      coalesce(platform_fee_enabled, true),
      coalesce(earnings_tax_enabled, false),
      coalesce(platform_fee_earnings_bps, 1000),
      coalesce(earnings_tax_rate_bps, 500),
      coalesce(platform_revenue_account_id, 'float-platform-revenue'),
      coalesce(platform_auto_deposit_enabled, true)
    into fee_on, tax_on, fee_bps, tax_bps, acct, auto_dep
    from site_settings where id = 1;
  exception when others then
    fee_on := true;
    tax_on := false;
    fee_bps := 1000;
    tax_bps := 500;
  end;

  -- Gift-specific rates when kind suggests gift
  if NEW.kind is not null and (NEW.kind like '%gift%' or NEW.kind = 'live_gift') then
    begin
      select
        coalesce(platform_fee_enabled, true),
        coalesce(tax_on_gifts_enabled, false),
        coalesce(platform_fee_gift_bps, platform_fee_earnings_bps, 1000),
        coalesce(tax_on_gifts_bps, earnings_tax_rate_bps, 500)
      into fee_on, tax_on, fee_bps, tax_bps
      from site_settings where id = 1;
    exception when others then
      null;
    end;
  end if;

  if not fee_on and not tax_on then
    return NEW;
  end if;

  gross := NEW.amount_cents;
  fee_cents := 0;
  tax_cents := 0;
  if fee_on and fee_bps > 0 then
    fee_cents := (gross * fee_bps) / 10000;
  end if;
  if tax_on and tax_bps > 0 then
    tax_cents := ((gross - fee_cents) * tax_bps) / 10000;
  end if;
  net := gross - fee_cents - tax_cents;
  if net < 0 then net := 0; end if;

  NEW.amount_cents := net;
  if NEW.note is null or NEW.note = '' then
    NEW.note := 'earnings (net)';
  elsif NEW.note not like '%(net)%' then
    NEW.note := left(NEW.note || ' (net)', 200);
  end if;

  take := fee_cents + tax_cents;
  if take > 0 then
    lid := replace(gen_random_uuid()::text, '-', '');
    begin
      insert into platform_revenue_ledger (
        id, source_type, source_id, user_id, gross_cents, fee_cents, tax_cents, net_cents, fee_bps, tax_bps, note
      ) values (
        lid,
        coalesce(NEW.kind, 'earnings'),
        coalesce(NEW.ref_key, NEW.id, ''),
        coalesce(NEW.user_id, ''),
        gross, fee_cents, tax_cents, net, fee_bps, tax_bps,
        left(coalesce(NEW.note, ''), 200)
      );
    exception when others then
      null;
    end;

    if auto_dep and take > 0 then
      begin
        update float_accounts
          set balance_cents = balance_cents + take, updated_at = now()
        where id = acct
        returning balance_cents into new_bal;
        if found then
          insert into float_ledger (id, account_id, kind, amount_cents, balance_after_cents, note, ref, actor_id)
          values (
            replace(gen_random_uuid()::text, '-', ''),
            acct,
            'fee',
            take,
            new_bal,
            left('Auto fee/tax from earnings ' || coalesce(NEW.kind, ''), 500),
            left(coalesce(NEW.ref_key, lid), 120),
            'system'
          );
        end if;
      exception when others then
        null;
      end;
    end if;
  end if;

  return NEW;
end;
$$;

drop trigger if exists trg_ll_earnings_platform_fee on earnings;
create trigger trg_ll_earnings_platform_fee
  before insert on earnings
  for each row
  execute function ll_apply_earnings_platform_fee();

comment on function ll_apply_earnings_platform_fee() is
  'Site-wide: every earnings insert is reduced by admin fee/tax; take goes to platform float account.';
