-- Refund controls (advertiser campaigns):
--  * Every refund needs a second admin, whatever the amount (the requesting admin counts as the first).
--  * Refunds go only to the number or account that paid. Each campaign records its paying account;
--    payments and moves that would mix accounts are refused.
--  * A refund is due within refund_days of the request; the due date is stored and overdue refunds are flagged.

alter table fin_campaigns add column if not exists payer_account text;
alter table fin_payments add column if not exists due_at timestamptz;

-- Record a payment, naming the number or account that paid.
drop function if exists fin_campaign_fund(text, text, bigint, text);
create or replace function fin_campaign_fund(p_id text, p_admin text, p_amt bigint, p_ref text, p_payer text) returns void language plpgsql as $$
declare c fin_campaigns; payer text := trim(coalesce(p_payer, ''));
begin
  perform fin_require_admin(p_admin); perform fin_require_compliance();
  select * into c from fin_campaigns where id = p_id for update;
  if c.id is null or c.status = 'ended' then raise exception 'Campaign is not open for payment.'; end if;
  if p_amt <= 0 or c.funded_cents + p_amt > c.budget_cents then raise exception 'Amount must be above zero and within the unfunded budget.'; end if;
  if length(trim(p_ref)) < 3 then raise exception 'Enter the payment reference.'; end if;
  if length(payer) < 3 then raise exception 'Enter the number or account that paid.'; end if;
  if coalesce(c.payer_account, '') <> '' and c.payer_account <> payer then
    raise exception 'This campaign was paid from another number or account. Refunds go only to the account that paid, so every payment must come from the same one.';
  end if;
  perform fin_post('deposit', 'advertiser_payment', 'adpay:' || trim(p_ref), 'Advertiser payment: ' || c.name, p_admin, jsonb_build_array(
    jsonb_build_object('a','bank_cash','s','debit','c',p_amt), jsonb_build_object('a','campaign_escrow','s','credit','c',p_amt)));
  update fin_campaigns set funded_cents = funded_cents + p_amt,
    payer_account = case when coalesce(payer_account, '') = '' then payer else payer_account end,
    status = case when status = 'draft' and funded_cents + p_amt >= budget_cents then 'live' else status end where id = p_id;
end $$;

-- Record the paying account on a campaign that has none yet (for example one paid before this rule).
create or replace function fin_campaign_set_payer(p_id text, p_admin text, p_payer text) returns void language plpgsql as $$
declare c fin_campaigns; payer text := trim(coalesce(p_payer, ''));
begin
  perform fin_require_admin(p_admin);
  select * into c from fin_campaigns where id = p_id for update;
  if c.id is null then raise exception 'Campaign not found.'; end if;
  if coalesce(c.payer_account, '') <> '' then raise exception 'The paying account is already recorded.'; end if;
  if length(payer) < 3 then raise exception 'Enter the number or account that paid.'; end if;
  update fin_campaigns set payer_account = payer where id = p_id;
end $$;

-- Move unspent money to another open campaign of the same advertiser, paid from the same account.
create or replace function fin_campaign_move(p_from text, p_to text, p_admin text) returns void language plpgsql as $$
declare f fin_campaigns; t fin_campaigns; amt bigint;
begin
  perform fin_require_admin(p_admin);
  select * into f from fin_campaigns where id = p_from for update;
  select * into t from fin_campaigns where id = p_to for update;
  if f.id is null or t.id is null or f.id = t.id or f.status <> 'ended' or t.status = 'ended' or f.advertiser_id <> t.advertiser_id then
    raise exception 'Money can move only from an ended campaign to an open one of the same advertiser.'; end if;
  if coalesce(f.payer_account, '') = '' then raise exception 'Record the paying account on the ended campaign before moving its money.'; end if;
  if coalesce(t.payer_account, '') <> '' and t.payer_account <> f.payer_account then
    raise exception 'The target campaign was paid from a different account. Money can only be combined with money from the same account.'; end if;
  amt := least(f.funded_cents - f.spent_cents - f.refunded_cents - f.held_cents, t.budget_cents - t.funded_cents);
  if amt <= 0 then raise exception 'Nothing to move.'; end if;
  perform fin_move('transfer', 'campmove:' || gen_random_uuid()::text, 'Unspent budget: ' || f.name || ' to ' || t.name, p_admin, 'campaign_escrow', 'campaign_escrow', amt);
  update fin_campaigns set funded_cents = funded_cents - amt where id = p_from;
  update fin_campaigns set funded_cents = funded_cents + amt,
    payer_account = case when coalesce(payer_account, '') = '' then f.payer_account else payer_account end,
    status = case when status = 'draft' and funded_cents + amt >= budget_cents then 'live' else status end where id = p_to;
end $$;

-- Request a refund. It always goes to the paying account and always needs two admins.
drop function if exists fin_request_refund(text, text, text);
create or replace function fin_request_refund(p_campaign text, p_actor text) returns text language plpgsql as $$
declare c fin_campaigns; pid text := gen_random_uuid()::text; amt bigint; days int;
begin
  select * into c from fin_campaigns where id = p_campaign for update;
  if c.id is null then raise exception 'Campaign not found.'; end if;
  if c.advertiser_id <> p_actor then perform fin_require_admin(p_actor); end if;
  perform fin_require_compliance();
  if c.status <> 'ended' then raise exception 'A campaign must be ended before a refund.'; end if;
  if coalesce(c.payer_account, '') = '' then raise exception 'Record the number or account that paid for this campaign before a refund.'; end if;
  amt := c.funded_cents - c.spent_cents - c.refunded_cents - c.held_cents;
  if amt <= 0 then raise exception 'There is nothing to refund.'; end if;
  days := fin_setting('refund_days', '30')::int;
  insert into fin_payments (id, kind, payee_user_id, amount_cents, source_account, destination, campaign_id, approvals_required, due_at, requested_by)
  values (pid, 'refund', c.advertiser_id, amt, 'campaign_escrow', c.payer_account, c.id, 2, now() + make_interval(days => days), p_actor);
  -- An admin who requests the refund counts as the first approval; a different admin must approve it.
  if p_actor <> c.advertiser_id then
    insert into fin_payment_approvals (payment_id, admin_id) values (pid, p_actor);
  end if;
  update fin_campaigns set held_cents = held_cents + amt where id = c.id;
  perform fin_move('refund_request', 'payreq:' || pid, 'Refund requested: ' || c.name, p_actor, 'campaign_escrow', 'payout_reserved', amt);
  return pid;
end $$;
