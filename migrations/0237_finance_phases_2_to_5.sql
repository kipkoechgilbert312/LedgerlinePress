-- Finance Phases 2-5: reward holds, verified shares, campaigns, refunds, payouts, two-admin approval.
-- Money moves only inside these functions, so each action is atomic. Amounts are integer cents.
alter table ledger_accounts add column if not exists balance_cents bigint not null default 0;
insert into ledger_accounts (code, name, normal_side) values
  ('reward_reserved', 'Rewards on hold (pending)', 'credit'),
  ('reward_payable', 'Rewards approved, awaiting payment', 'credit'),
  ('campaign_escrow', 'Advertiser campaign escrow', 'credit'),
  ('payout_reserved', 'Payments requested, not yet sent', 'credit')
on conflict (code) do nothing;
update ledger_accounts a set balance_cents = coalesce((select sum(case when l.side = a.normal_side then l.amount_cents else -l.amount_cents end)
  from ledger_lines l where l.account_code = a.code), 0);
alter table ledger_accounts drop constraint if exists ledger_accounts_no_overdraw;
alter table ledger_accounts add constraint ledger_accounts_no_overdraw check (balance_cents >= 0);

create or replace function fin_apply_line() returns trigger language plpgsql as $$
begin
  update ledger_accounts set balance_cents = balance_cents + case when normal_side = new.side then new.amount_cents else -new.amount_cents end
   where code = new.account_code;
  return new;
end $$;
drop trigger if exists fin_lines_balance on ledger_lines;
create trigger fin_lines_balance after insert on ledger_lines for each row execute function fin_apply_line();

insert into fin_settings (key, value) values
  ('new_account_days', '30'), ('max_accounts_per_ip', '3'),
  ('disposable_domains', 'mailinator.com,guerrillamail.com,10minutemail.com,tempmail.com,temp-mail.org,yopmail.com,trashmail.com,sharklasers.com')
on conflict (key) do nothing;

create table if not exists fin_payments (
  id text primary key, kind text not null check (kind in ('reward','refund','operating')),
  payee_user_id text, amount_cents bigint not null check (amount_cents > 0), source_account text not null,
  destination text not null default '', note text not null default '', campaign_id text,
  status text not null default 'requested' check (status in ('requested','approved','paid','rejected')),
  approvals_required int not null default 1, provider_reference text, reason text not null default '',
  requested_by text not null, created_at timestamptz not null default now(), paid_by text, paid_at timestamptz);
create unique index if not exists fin_payments_ref on fin_payments (lower(provider_reference));
create table if not exists fin_payment_approvals (
  payment_id text not null references fin_payments(id), admin_id text not null,
  created_at timestamptz not null default now(), primary key (payment_id, admin_id));
create table if not exists fin_rewards (
  id text primary key, user_id text not null, article_id text, kind text not null,
  amount_cents bigint not null check (amount_cents > 0), ref_key text not null unique, note text not null default '',
  pool text not null, status text not null default 'pending' check (status in ('pending','approved','rejected','paid')),
  available_at timestamptz not null default now(), reason text not null default '', payment_id text,
  decided_by text, decided_at timestamptz, created_at timestamptz not null default now());
create index if not exists fin_rewards_user on fin_rewards (user_id, created_at desc);
create index if not exists fin_rewards_status on fin_rewards (status, available_at);
create table if not exists fin_share_referrals (
  referred_user_id text primary key, sharer_user_id text not null, article_id text,
  status text not null default 'waiting' check (status in ('waiting','verified','rejected')),
  reason text not null default '', created_at timestamptz not null default now());
create table if not exists fin_campaigns (
  id text primary key, advertiser_id text not null, name text not null,
  budget_cents bigint not null check (budget_cents > 0), daily_limit_cents bigint not null default 0,
  funded_cents bigint not null default 0, spent_cents bigint not null default 0,
  refunded_cents bigint not null default 0, held_cents bigint not null default 0,
  delivered bigint not null default 0, reach bigint not null default 0,
  status text not null default 'draft' check (status in ('draft','live','paused','ended')),
  ended_at timestamptz, created_at timestamptz not null default now(),
  check (funded_cents >= spent_cents + refunded_cents + held_cents));
create table if not exists fin_campaign_spend (
  id text primary key, campaign_id text not null references fin_campaigns(id), amount_cents bigint not null,
  delivered bigint not null default 0, reach bigint not null default 0, reference text not null unique,
  created_by text not null, created_at timestamptz not null default now());

create or replace function fin_setting(k text, d text) returns text language sql stable as $$
  select coalesce((select value from fin_settings where key = k), d) $$;

create or replace function fin_require_admin(u text) returns void language plpgsql as $$
begin
  if not exists (select 1 from profiles where user_id = u and role in ('admin','super_admin')) then
    raise exception 'Only admins can do this.';
  end if;
end $$;

create or replace function fin_require_compliance() returns void language plpgsql as $$
begin
  if (select count(*) from fin_compliance where status = 'confirmed' and area in ('tax','payout','advertising')) < 3 then
    raise exception 'Payments are disabled until tax, payout and advertising obligations are confirmed.';
  end if;
end $$;

create or replace function fin_post(p_type text, p_source text, p_ref text, p_desc text, p_by text, p_lines jsonb) returns text language plpgsql as $$
declare jid text := gen_random_uuid()::text; dr bigint; cr bigint; l record;
begin
  select coalesce(sum((x->>'c')::bigint) filter (where x->>'s' = 'debit'), 0),
         coalesce(sum((x->>'c')::bigint) filter (where x->>'s' = 'credit'), 0)
    into dr, cr from jsonb_array_elements(p_lines) x;
  if dr <= 0 or dr <> cr then raise exception 'The entry does not balance.'; end if;
  insert into ledger_journal (id, entry_type, source, reference, description, created_by, amount_cents)
  values (jid, p_type, p_source, p_ref, left(p_desc, 300), p_by, dr);
  for l in select x->>'a' a, x->>'s' s, (x->>'c')::bigint c from jsonb_array_elements(p_lines) x loop
    insert into ledger_lines (id, journal_id, account_code, side, amount_cents) values (gen_random_uuid()::text, jid, l.a, l.s, l.c);
  end loop;
  return jid;
end $$;

-- Move between two credit-normal accounts.
create or replace function fin_move(p_type text, p_ref text, p_desc text, p_by text, p_from text, p_to text, p_amt bigint) returns text language sql as $$
  select fin_post(p_type, p_type, p_ref, p_desc, p_by, jsonb_build_array(
    jsonb_build_object('a', p_from, 's', 'debit', 'c', p_amt), jsonb_build_object('a', p_to, 's', 'credit', 'c', p_amt))) $$;

-- ---------- Phase 2: rewards ----------
create or replace function fin_reward_accrue(p_user text, p_article text, p_kind text, p_amt bigint, p_ref text, p_note text)
returns text language plpgsql as $$
declare v_pool text; bal bigint; rid text := gen_random_uuid()::text; day_cap bigint; month_cap bigint; net bigint;
begin
  if p_amt <= 0 then return 'Rate is zero.'; end if;
  select case when role = 'author' then 'author_pool' else 'reader_pool' end into v_pool from profiles where user_id = p_user;
  if v_pool is null then return 'Profile not found.'; end if;
  select balance_cents into bal from ledger_accounts where code = v_pool for update;
  if coalesce(bal, 0) < p_amt then return 'Reader rewards are paused until the reward pool is funded.'; end if;
  select coalesce(reader_daily_budget_cents, 0), coalesce(reader_monthly_budget_cents, 0) into day_cap, month_cap from site_settings where id = 1;
  if day_cap > 0 and p_amt + (select coalesce(sum(amount_cents), 0) from fin_rewards where status <> 'rejected' and created_at >= date_trunc('day', now())) > day_cap then
    return 'Today''s reward budget has been used. It resets tomorrow.'; end if;
  if month_cap > 0 and p_amt + (select coalesce(sum(amount_cents), 0) from fin_rewards where status <> 'rejected' and created_at >= date_trunc('month', now())) > month_cap then
    return 'This month''s reward budget has been used.'; end if;
  if exists (select 1 from fin_rewards where ref_key = p_ref) then return 'This reward was already recorded.'; end if;
  -- The earnings row keeps history, and its existing trigger applies the site fee and tax.
  insert into earnings (id, user_id, article_id, kind, amount_cents, ref_key, note, status, reverse_reason)
  values (rid, p_user, p_article, case when p_kind in ('reader_read','reader_share','reader_like','reader_react','comment') then p_kind else 'referral' end,
          p_amt, p_ref, p_note, 'ledger', 'moved_to_ledger')
  on conflict (ref_key) do nothing
  returning amount_cents into net;
  if net is null then return 'This reward was already recorded.'; end if;
  if net < p_amt then
    perform fin_move('allocation', 'fee:' || rid, 'Site fee and tax on reward', 'system', v_pool, 'operating', p_amt - net);
  end if;
  if net <= 0 then return 'Nothing is payable after fees.'; end if;
  insert into fin_rewards (id, user_id, article_id, kind, amount_cents, ref_key, note, pool, available_at)
  values (rid, p_user, p_article, p_kind, net, p_ref, p_note, v_pool,
          now() + make_interval(hours => fin_setting('holding_hours', '72')::int));
  perform fin_move('reward_accrual', 'reward:' || rid, p_note, 'system', v_pool, 'reward_reserved', net);
  return '';
end $$;

create or replace function fin_release_due() returns int language plpgsql as $$
declare r record; n int := 0;
begin
  for r in select w.id, w.amount_cents from fin_rewards w
     where w.status = 'pending' and w.available_at <= now()
       and not exists (select 1 from reward_flags f where f.user_id = w.user_id and f.status = 'open')
       and not exists (select 1 from profiles p where p.user_id = w.user_id and (p.status = 'blocked' or p.earnings_disabled))
     order by w.created_at limit 500 for update of w skip locked loop
    perform fin_move('reward_approval', 'approve:' || r.id, 'Holding period passed', 'system', 'reward_reserved', 'reward_payable', r.amount_cents);
    update fin_rewards set status = 'approved', decided_at = now(), decided_by = 'system' where id = r.id;
    n := n + 1;
  end loop;
  return n;
end $$;

create or replace function fin_reward_reject(p_id text, p_admin text, p_reason text) returns void language plpgsql as $$
declare r fin_rewards;
begin
  perform fin_require_admin(p_admin);
  if length(trim(p_reason)) < 3 then raise exception 'Give a reason for the rejection.'; end if;
  select * into r from fin_rewards where id = p_id for update;
  if r.id is null or r.status not in ('pending','approved') or r.payment_id is not null then
    raise exception 'This reward cannot be rejected. Reject its payment first if one is open.'; end if;
  perform fin_move('reward_rejection_release', 'reject:' || r.id, p_reason, p_admin,
    case when r.status = 'pending' then 'reward_reserved' else 'reward_payable' end, r.pool, r.amount_cents);
  update fin_rewards set status = 'rejected', reason = left(p_reason, 300), decided_by = p_admin, decided_at = now() where id = p_id;
end $$;

-- ---------- Phase 3: verified shares ----------
create or replace function fin_share_claim(p_code text, p_referred text, p_article text) returns boolean language plpgsql as $$
declare sharer text;
begin
  select user_id into sharer from profiles where referral_code = p_code and p_code <> '' limit 1;
  if sharer is null or sharer = p_referred then return false; end if;
  if not exists (select 1 from "user" where id = p_referred
       and "createdAt" > now() - make_interval(days => fin_setting('new_account_days', '30')::int)) then return false; end if;
  insert into fin_share_referrals (referred_user_id, sharer_user_id, article_id) values (p_referred, sharer, p_article)
  on conflict (referred_user_id) do nothing;
  return found;
end $$;

create or replace function fin_share_qualify(p_referred text, p_article text) returns text language plpgsql as $$
declare r fin_share_referrals; u record; why text := ''; amt bigint; on_ boolean; res text;
begin
  select * into r from fin_share_referrals where referred_user_id = p_referred for update;
  if r.referred_user_id is null or r.status = 'rejected' then return 'none'; end if;
  select email, "emailVerified" v into u from "user" where id = p_referred;
  if u.v is not true then return 'unverified'; end if;
  if split_part(lower(u.email), '@', 2) = any(string_to_array(replace(lower(fin_setting('disposable_domains', '')), ' ', ''), ',')) then
    why := 'Disposable email address';
  elsif exists (select 1 from "session" a join "session" b on a."ipAddress" = b."ipAddress"
        where a."userId" = p_referred and b."userId" = r.sharer_user_id and coalesce(a."ipAddress", '') <> '') then
    why := 'Same network address as the sharer';
  elsif (select count(distinct b."userId") from "session" a join "session" b on a."ipAddress" = b."ipAddress"
        where a."userId" = p_referred and coalesce(a."ipAddress", '') <> '') > fin_setting('max_accounts_per_ip', '3')::int then
    why := 'Too many accounts on one network address';
  end if;
  if why <> '' then
    update fin_share_referrals set status = 'rejected', reason = why where referred_user_id = p_referred;
    insert into reward_flags (id, user_id, reason, status) values (gen_random_uuid()::text, r.sharer_user_id, 'Share referral refused: ' || why, 'open');
    return 'rejected';
  end if;
  update fin_share_referrals set status = 'verified' where referred_user_id = p_referred;
  select reader_rate_share_cents, reader_earn_enabled and coalesce(reader_earn_share_enabled, true) into amt, on_ from site_settings where id = 1;
  if on_ is not true or not exists (select 1 from profiles where user_id = r.sharer_user_id and earn_status = 'approved'
       and status <> 'blocked' and not coalesce(earnings_disabled, false)) then return 'not_eligible'; end if;
  res := fin_reward_accrue(r.sharer_user_id, p_article, 'reader_share', amt,
     'share:' || r.sharer_user_id || ':' || p_referred || ':' || coalesce(p_article, ''), 'Verified visitor from your share');
  return case when res = '' then 'rewarded' else res end;
end $$;

-- ---------- Phase 4: campaigns ----------
create or replace function fin_campaign_fund(p_id text, p_admin text, p_amt bigint, p_ref text) returns void language plpgsql as $$
declare c fin_campaigns;
begin
  perform fin_require_admin(p_admin); perform fin_require_compliance();
  select * into c from fin_campaigns where id = p_id for update;
  if c.id is null or c.status = 'ended' then raise exception 'Campaign is not open for payment.'; end if;
  if p_amt <= 0 or c.funded_cents + p_amt > c.budget_cents then raise exception 'Amount must be above zero and within the unfunded budget.'; end if;
  if length(trim(p_ref)) < 3 then raise exception 'Enter the payment reference.'; end if;
  perform fin_post('deposit', 'advertiser_payment', 'adpay:' || trim(p_ref), 'Advertiser payment: ' || c.name, p_admin, jsonb_build_array(
    jsonb_build_object('a','bank_cash','s','debit','c',p_amt), jsonb_build_object('a','campaign_escrow','s','credit','c',p_amt)));
  update fin_campaigns set funded_cents = funded_cents + p_amt,
    status = case when status = 'draft' and funded_cents + p_amt >= budget_cents then 'live' else status end where id = p_id;
end $$;

create or replace function fin_campaign_record(p_id text, p_admin text, p_amt bigint, p_delivered bigint, p_reach bigint, p_ref text) returns void language plpgsql as $$
declare c fin_campaigns; rd bigint; au bigint; lines jsonb; full_ref text := 'spend:' || trim(p_ref);
begin
  perform fin_require_admin(p_admin);
  select * into c from fin_campaigns where id = p_id for update;
  if c.id is null or c.status <> 'live' then raise exception 'Only a live campaign can record spend.'; end if;
  if p_amt <= 0 or p_amt > c.funded_cents - c.spent_cents - c.refunded_cents - c.held_cents then raise exception 'Spend exceeds the remaining budget.'; end if;
  if c.daily_limit_cents > 0 and p_amt + (select coalesce(sum(amount_cents), 0) from fin_campaign_spend where campaign_id = p_id and created_at >= date_trunc('day', now())) > c.daily_limit_cents then
    raise exception 'Spend exceeds the daily limit.'; end if;
  if length(trim(p_ref)) < 3 then raise exception 'Enter a delivery reference.'; end if;
  rd := p_amt * fin_setting('split_reader_percent', '20')::int / 100;
  au := p_amt * fin_setting('split_author_percent', '50')::int / 100;
  select jsonb_agg(jsonb_build_object('a', a, 's', s, 'c', c2)) into lines from (values
    ('campaign_escrow','debit',p_amt), ('reader_pool','credit',rd), ('author_pool','credit',au), ('operating','credit',p_amt - rd - au)
  ) v(a, s, c2) where c2 > 0;
  perform fin_post('allocation', 'campaign_spend', full_ref, 'Campaign delivery: ' || c.name, p_admin, lines);
  insert into fin_campaign_spend (id, campaign_id, amount_cents, delivered, reach, reference, created_by)
  values (gen_random_uuid()::text, p_id, p_amt, greatest(p_delivered, 0), greatest(p_reach, 0), full_ref, p_admin);
  update fin_campaigns set spent_cents = spent_cents + p_amt, delivered = delivered + greatest(p_delivered, 0), reach = reach + greatest(p_reach, 0),
    status = case when spent_cents + p_amt + refunded_cents + held_cents >= budget_cents then 'ended' else status end,
    ended_at = case when spent_cents + p_amt + refunded_cents + held_cents >= budget_cents then now() else ended_at end where id = p_id;
end $$;

create or replace function fin_campaign_status(p_id text, p_admin text, p_status text) returns void language plpgsql as $$
begin
  perform fin_require_admin(p_admin);
  update fin_campaigns set status = p_status, ended_at = case when p_status = 'ended' then now() else ended_at end
   where id = p_id and status <> 'ended' and p_status in ('live','paused','ended') and (p_status <> 'live' or funded_cents > spent_cents);
  if not found then raise exception 'That change is not allowed (a campaign must be funded to go live, and cannot reopen).'; end if;
end $$;

-- Reuse unspent money from an ended campaign on another campaign of the same advertiser.
create or replace function fin_campaign_move(p_from text, p_to text, p_admin text) returns void language plpgsql as $$
declare f fin_campaigns; t fin_campaigns; amt bigint;
begin
  perform fin_require_admin(p_admin);
  select * into f from fin_campaigns where id = p_from for update;
  select * into t from fin_campaigns where id = p_to for update;
  if f.id is null or t.id is null or f.id = t.id or f.status <> 'ended' or t.status = 'ended' or f.advertiser_id <> t.advertiser_id then
    raise exception 'Money can move only from an ended campaign to an open one of the same advertiser.'; end if;
  amt := least(f.funded_cents - f.spent_cents - f.refunded_cents - f.held_cents, t.budget_cents - t.funded_cents);
  if amt <= 0 then raise exception 'Nothing to move.'; end if;
  perform fin_move('transfer', 'campmove:' || gen_random_uuid()::text, 'Unspent budget: ' || f.name || ' to ' || t.name, p_admin, 'campaign_escrow', 'campaign_escrow', amt);
  update fin_campaigns set funded_cents = funded_cents - amt where id = p_from;
  update fin_campaigns set funded_cents = funded_cents + amt,
    status = case when status = 'draft' and funded_cents + amt >= budget_cents then 'live' else status end where id = p_to;
end $$;

-- ---------- Phase 5: payments ----------
create or replace function fin_needed(p_amt bigint) returns int language sql stable as $$
  select case when p_amt > fin_setting('approval_threshold_cents', '5000000')::bigint then 2 else 1 end $$;

create or replace function fin_request_reward_payout(p_user text, p_destination text, p_min bigint) returns text language plpgsql as $$
declare pid text := gen_random_uuid()::text; total bigint; ids text[];
begin
  perform fin_require_compliance();
  if not exists (select 1 from profiles where user_id = p_user and earn_status = 'approved' and status <> 'blocked' and not coalesce(earnings_disabled, false)) then
    raise exception 'Your account is not approved for payouts.'; end if;
  perform fin_release_due();
  select array_agg(id), coalesce(sum(amount_cents), 0) into ids, total from
    (select id, amount_cents from fin_rewards where user_id = p_user and status = 'approved' and payment_id is null for update) x;
  if total <= 0 or total < p_min then raise exception 'Your approved balance is below the minimum withdrawal.'; end if;
  insert into fin_payments (id, kind, payee_user_id, amount_cents, source_account, destination, approvals_required, requested_by)
  values (pid, 'reward', p_user, total, 'reward_payable', p_destination, fin_needed(total), p_user);
  update fin_rewards set payment_id = pid where id = any(ids);
  perform fin_move('payout_request', 'payreq:' || pid, 'Reward payout requested', p_user, 'reward_payable', 'payout_reserved', total);
  return pid;
end $$;

create or replace function fin_request_operating(p_admin text, p_from text, p_amt bigint, p_destination text, p_note text) returns text language plpgsql as $$
declare pid text := gen_random_uuid()::text; need int;
begin
  perform fin_require_admin(p_admin); perform fin_require_compliance();
  if p_from not in ('operating','float_fund') then raise exception 'Choose operating costs or the float.'; end if;
  if p_amt <= 0 or length(trim(p_destination)) < 3 or length(trim(p_note)) < 3 then raise exception 'Enter an amount, a destination and a reason.'; end if;
  need := fin_needed(p_amt);
  insert into fin_payments (id, kind, amount_cents, source_account, destination, note, status, approvals_required, requested_by)
  values (pid, 'operating', p_amt, p_from, p_destination, p_note, case when need = 1 then 'approved' else 'requested' end, need, p_admin);
  insert into fin_payment_approvals (payment_id, admin_id) values (pid, p_admin);
  perform fin_move('payout_request', 'payreq:' || pid, p_note, p_admin, p_from, 'payout_reserved', p_amt);
  return pid;
end $$;

create or replace function fin_request_refund(p_campaign text, p_actor text, p_destination text) returns text language plpgsql as $$
declare c fin_campaigns; pid text := gen_random_uuid()::text; amt bigint;
begin
  select * into c from fin_campaigns where id = p_campaign for update;
  if c.id is null then raise exception 'Campaign not found.'; end if;
  if c.advertiser_id <> p_actor then perform fin_require_admin(p_actor); end if;
  perform fin_require_compliance();
  if c.status <> 'ended' then raise exception 'A campaign must be ended before a refund.'; end if;
  amt := c.funded_cents - c.spent_cents - c.refunded_cents - c.held_cents;
  if amt <= 0 or length(trim(p_destination)) < 3 then raise exception 'There is nothing to refund, or the destination is missing.'; end if;
  insert into fin_payments (id, kind, payee_user_id, amount_cents, source_account, destination, campaign_id, approvals_required, requested_by)
  values (pid, 'refund', c.advertiser_id, amt, 'campaign_escrow', p_destination, c.id, fin_needed(amt), p_actor);
  update fin_campaigns set held_cents = held_cents + amt where id = c.id;
  perform fin_move('refund_request', 'payreq:' || pid, 'Refund requested: ' || c.name, p_actor, 'campaign_escrow', 'payout_reserved', amt);
  return pid;
end $$;

create or replace function fin_payment_approve(p_id text, p_admin text) returns text language plpgsql as $$
declare p fin_payments; n int;
begin
  perform fin_require_admin(p_admin); perform fin_require_compliance();
  select * into p from fin_payments where id = p_id for update;
  if p.id is null or p.status <> 'requested' then raise exception 'This payment is not waiting for approval.'; end if;
  if p.payee_user_id = p_admin then raise exception 'You cannot approve a payment to yourself.'; end if;
  insert into fin_payment_approvals (payment_id, admin_id) values (p_id, p_admin) on conflict do nothing;
  if not found then raise exception 'You already approved this. A different admin must approve it.'; end if;
  select count(*) into n from fin_payment_approvals where payment_id = p_id;
  if n >= p.approvals_required then update fin_payments set status = 'approved' where id = p_id; return 'approved'; end if;
  return 'waiting';
end $$;

create or replace function fin_payment_paid(p_id text, p_admin text, p_ref text) returns void language plpgsql as $$
declare p fin_payments;
begin
  perform fin_require_admin(p_admin); perform fin_require_compliance();
  select * into p from fin_payments where id = p_id for update;
  if p.id is null or p.status <> 'approved' then raise exception 'Only an approved payment can be marked paid.'; end if;
  if p.payee_user_id = p_admin then raise exception 'You cannot record a payment to yourself.'; end if;
  if length(trim(p_ref)) < 5 then raise exception 'Enter the M-Pesa or bank transaction code.'; end if;
  update fin_payments set status = 'paid', provider_reference = trim(p_ref), paid_by = p_admin, paid_at = now() where id = p_id;
  perform fin_post('payout', case when p.kind = 'refund' then 'refund' else 'payout' end, 'paid:' || p_id, 'Paid, ref ' || trim(p_ref), p_admin, jsonb_build_array(
    jsonb_build_object('a','payout_reserved','s','debit','c',p.amount_cents), jsonb_build_object('a','bank_cash','s','credit','c',p.amount_cents)));
  update fin_rewards set status = 'paid' where payment_id = p_id;
  if p.kind = 'refund' then
    update fin_campaigns set held_cents = held_cents - p.amount_cents, refunded_cents = refunded_cents + p.amount_cents where id = p.campaign_id;
  end if;
end $$;

create or replace function fin_payment_reject(p_id text, p_actor text, p_reason text) returns void language plpgsql as $$
declare p fin_payments;
begin
  select * into p from fin_payments where id = p_id for update;
  if p.id is null or p.status not in ('requested','approved') then raise exception 'This payment is already closed.'; end if;
  if not (p.kind = 'reward' and p.payee_user_id = p_actor and p.status = 'requested') then perform fin_require_admin(p_actor); end if;
  update fin_payments set status = 'rejected', reason = left(p_reason, 300) where id = p_id;
  perform fin_move('reversal', 'payrej:' || p_id, p_reason, p_actor, 'payout_reserved', p.source_account, p.amount_cents);
  update fin_rewards set payment_id = null where payment_id = p_id;
  if p.kind = 'refund' then update fin_campaigns set held_cents = held_cents - p.amount_cents where id = p.campaign_id; end if;
end $$;

-- ---------- One-time carry-over ----------
do $$
declare s record; u record; pool record;
begin
  if not exists (select 1 from fin_settings where key = 'opening_done') then
    select coalesce(reader_pool_funded_cents,0) - coalesce(reader_pool_paid_cents,0) r,
           coalesce(author_pool_funded_cents,0) - coalesce(author_pool_paid_cents,0) a into s from site_settings where id = 1;
    for pool in select * from (values ('reader_pool', s.r), ('author_pool', s.a)) v(code, cents) loop
      if pool.cents > 0 and not exists (select 1 from ledger_journal where reference = 'opening:' || pool.code) then
        perform fin_post('opening', 'opening_balance', 'opening:' || pool.code, 'Opening pool balance', 'system', jsonb_build_array(
          jsonb_build_object('a','bank_cash','s','debit','c',pool.cents), jsonb_build_object('a',pool.code,'s','credit','c',pool.cents)));
      end if;
    end loop;
    insert into fin_settings values ('opening_done', '1');
  end if;
  -- Reader rewards already credited but not yet withdrawn become ledger liabilities.
  for u in select e.user_id,
      greatest(0, coalesce(sum(e.amount_cents) filter (where e.status = 'available'), 0)
        - coalesce((select sum(p.amount_cents) from payouts p where p.user_id = e.user_id and p.period like 'reader-%'
                    and p.status in ('pending','approved','processing','paid','complete','scheduled','held')), 0)) av,
      coalesce(sum(e.amount_cents) filter (where e.status = 'pending'), 0) pe,
      (select case when role = 'author' then 'author_pool' else 'reader_pool' end from profiles where user_id = e.user_id) pl
    from earnings e where e.kind in ('reader_read','reader_share','reader_like','reader_react','welcome_bonus','invite_bonus')
      and e.status in ('available','pending') and coalesce(e.reverse_reason, '') = '' group by e.user_id loop
    for pool in select * from (values ('approved', u.av, 'reward_payable'), ('pending', u.pe, 'reward_reserved')) v(st, cents, acct) loop
      if pool.cents > 0 then
        insert into fin_rewards (id, user_id, kind, amount_cents, ref_key, note, pool, status)
        values (gen_random_uuid()::text, u.user_id, 'carried_balance', pool.cents, 'legacy:' || pool.st || ':' || u.user_id, 'Balance carried over', u.pl, pool.st);
        perform fin_post('opening', 'legacy_rewards_owed', 'legacy:' || pool.st || ':' || u.user_id, 'Unpaid rewards carried over', 'system', jsonb_build_array(
          jsonb_build_object('a','bank_cash','s','debit','c',pool.cents), jsonb_build_object('a',pool.acct,'s','credit','c',pool.cents)));
      end if;
    end loop;
    update earnings set status = 'ledger', reverse_reason = 'moved_to_ledger' where user_id = u.user_id
      and kind in ('reader_read','reader_share','reader_like','reader_react','welcome_bonus','invite_bonus') and status in ('available','pending');
  end loop;
end $$;
