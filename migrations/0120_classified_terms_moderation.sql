-- LedgerlinePress classified terms + auto-moderation (text + image heuristics)

alter table classified_settings add column if not exists terms_md text not null default '';
alter table classified_settings add column if not exists terms_version text not null default '1';
alter table classified_settings add column if not exists require_terms_accept boolean not null default true;
alter table classified_settings add column if not exists auto_approve_after_verify boolean not null default true;
alter table classified_settings add column if not exists block_on_policy_fail boolean not null default true;
alter table classified_settings add column if not exists banned_terms text not null default '';
alter table classified_settings add column if not exists banned_image_hints text not null default '';

-- Default terms if empty
update classified_settings set terms_md = E'# LedgerlinePress Classifieds Terms\n\nBy listing you agree:\n\n1. No illegal goods, weapons, drugs, counterfeit, or stolen property.\n2. No adult/sexual services or explicit images.\n3. Accurate description and honest pricing.\n4. You own the right to the images and text you upload.\n5. LedgerlinePress may reject or remove listings that violate these terms.\n6. Fees and featured placements are non-refundable once delivered.\n'
where id = 1 and (terms_md is null or terms_md = '');

update classified_settings set banned_terms = 'weapon,gun,ammo,cocaine,heroin,cannabis for sale,counterfeit,fake notes,sex for sale,escort under,child,porn,scam,lottery hack,forex guaranteed'
where id = 1 and (banned_terms is null or banned_terms = '');

update classified_settings set banned_image_hints = 'nude,nsfw,xxx,porn,weapon,gun,drug'
where id = 1 and (banned_image_hints is null or banned_image_hints = '');

create table if not exists classified_policy_events (
  id text primary key default gen_random_uuid()::text,
  listing_id text not null default '',
  user_id text not null default '',
  action text not null, -- blocked | flagged | auto_approved | needs_review
  reasons text not null default '',
  payload_json text not null default '{}',
  created_at timestamptz not null default now()
);

alter table classified_listings add column if not exists terms_accepted_version text not null default '';
alter table classified_listings add column if not exists policy_flags text not null default '';
alter table classified_listings add column if not exists moderation_status text not null default ''; -- clear | flagged | blocked
