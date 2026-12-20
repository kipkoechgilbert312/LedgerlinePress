-- Election poll unlocks use the site's M-Pesa STK. Off until an admin enables it and M-Pesa keys are configured. Idempotent.
insert into feature_stk_enabled (feature_key, enabled, min_cents, label)
values ('polls', false, 100, 'Election poll results')
on conflict (feature_key) do nothing;
