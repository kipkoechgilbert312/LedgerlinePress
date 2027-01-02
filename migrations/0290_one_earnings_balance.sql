-- One balance. The earnings table is the source of truth for money EARNED.
-- user_wallets.available_cents now holds only money the user TOPPED UP.

-- 1. Accept every earning kind the app writes (tips, sales and others were being rejected silently).
alter table earnings drop constraint if exists earnings_kind_check;

-- 2. Record where each wallet withdrawal came from.
alter table user_withdraw_requests add column if not exists earnings_cents int not null default 0;
alter table user_withdraw_requests add column if not exists credit_cents int not null default 0;

-- 3. Move existing data across, once only.
do $$
begin
  if to_regclass('wallet_balance_backup_0290') is null then
    create table wallet_balance_backup_0290 as select * from user_wallets;

    -- Old wallet withdrawals count against earnings, so nothing can be paid twice.
    update user_withdraw_requests set earnings_cents = amount_cents;

    -- Redeemed live points only ever reached the wallet: record them as earnings.
    insert into earnings (id, user_id, kind, amount_cents, ref_key, note, status, available_at)
    select 'mig290-' || r.id, r.user_id, 'live_gift',
           coalesce((select l.net_cents from platform_revenue_ledger l where l.source_id = r.id limit 1), r.cents),
           'lpr:' || r.id, 'Live points redeemed (net)', 'available', now()
    from live_point_redeems r
    join profiles p on p.user_id = r.user_id
    where r.status = 'completed' and r.cents > 0
    on conflict (ref_key) do nothing;

    -- Keep only topped-up money in the wallet.
    update user_wallets w set
      available_cents = greatest(0, least(w.available_cents, coalesce((
        select sum(d.amount_cents)::int from user_deposit_intents d
        where d.user_id = w.user_id and d.status = 'confirmed'), 0))),
      updated_at = now();
  end if;
end $$;

-- 4. The single definition of "earnings you can still take out". Desk, wallet and payouts all use it.
create or replace function ll_earned_balance(p_user text) returns int language sql stable as $$
  select greatest(0,
      coalesce((select sum(amount_cents) from earnings where user_id = p_user
        and coalesce(status, 'available') in ('available', 'paid', 'cleared')
        and coalesce(reverse_reason, '') = ''), 0)
    - coalesce((select sum(amount_cents) from payouts where user_id = p_user
        and status in ('pending', 'approved', 'processing', 'paid', 'complete', 'scheduled', 'sent')), 0)
    - coalesce((select sum(earnings_cents) from user_withdraw_requests where user_id = p_user
        and status not in ('rejected', 'cancelled')), 0)
  )::int
$$;

-- 5. Earnings the user may withdraw right now (respects the admin switches).
create or replace function ll_withdrawable_earnings(p_user text) returns int language sql stable as $$
  select case
    when coalesce((select withdrawals_enabled from site_settings where id = 1), true) = false then 0
    when exists (select 1 from profiles where user_id = p_user and earnings_disabled) then 0
    when exists (select 1 from user_payment_gates where user_id = p_user and withdrawals_enabled = false) then 0
    else ll_earned_balance(p_user)
  end
$$;

-- 6. Withdraw in one locked step, so two quick clicks cannot spend the same money.
create or replace function ll_wallet_withdraw(
  p_id text, p_user text, p_amount int, p_fee int, p_method text, p_details text
) returns void language plpgsql as $$
declare
  earned int;
  credit int;
  from_earned int;
  from_credit int;
begin
  perform pg_advisory_xact_lock(hashtext(p_user));
  earned := ll_withdrawable_earnings(p_user);
  select available_cents into credit from user_wallets where user_id = p_user for update;
  credit := coalesce(credit, 0);
  if p_amount <= 0 or p_amount > earned + credit then
    raise exception 'Insufficient wallet balance.';
  end if;
  from_earned := least(p_amount, earned);
  from_credit := p_amount - from_earned;
  if from_credit > 0 then
    update user_wallets set available_cents = available_cents - from_credit, updated_at = now()
    where user_id = p_user;
  end if;
  insert into user_withdraw_requests
    (id, user_id, amount_cents, fee_cents, net_cents, method, details_json, destination_snapshot,
     status, earnings_cents, credit_cents)
  values (p_id, p_user, p_amount, p_fee, p_amount - p_fee, p_method, p_details, p_details,
     'pending', from_earned, from_credit);
  insert into wallet_ledger (user_id, kind, amount_cents, reason, source_type, source_id, idempotency_key)
  values (p_user, 'withdraw', p_amount, 'Withdraw request', 'withdraw', p_id, 'withdraw:' || p_id);
end $$;
