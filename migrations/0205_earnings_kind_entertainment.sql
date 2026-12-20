-- Preserve existing earnings kinds and include all classifications
-- currently written by LedgerlinePress application services.
ALTER TABLE earnings DROP CONSTRAINT IF EXISTS earnings_kind_check;

ALTER TABLE earnings ADD CONSTRAINT earnings_kind_check CHECK (
  kind IN (
    'post', 'view', 'like', 'share', 'comment', 'referral',
    'reader_read', 'reader_share', 'reader_like', 'reader_react',
    'welcome_bonus', 'invite_bonus', 'deposit_credit',
    'social_view', 'social_like', 'social_comment', 'social_share',
    'social_engagement_unit',
    'live_view', 'live_like', 'live_comment', 'live_share', 'live_gift',
    'referral_signup', 'referral_provider', 'referral_customer', 'referral_share',
    'entertainment_manual_credit',
    'activity', 'author_membership', 'employer_engagement',
    'entertainment', 'market_sale', 'streak'
  )
);
