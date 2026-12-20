-- Hope Stories: full policy suite (privacy, guidelines, safety, FAQ, cookies, contact)

alter table site_settings add column if not exists hope_privacy_md text not null default '';
alter table site_settings add column if not exists hope_guidelines_md text not null default '';
alter table site_settings add column if not exists hope_safety_md text not null default '';
alter table site_settings add column if not exists hope_faq_md text not null default '';
alter table site_settings add column if not exists hope_cookies_md text not null default '';
alter table site_settings add column if not exists hope_contact_md text not null default '';
alter table site_settings add column if not exists hope_about_md text not null default '';
alter table site_settings add column if not exists hope_monetization_md text not null default '';

update site_settings set
  hope_privacy_md = coalesce(nullif(hope_privacy_md, ''),
E'# Hope Stories — Privacy

We process account data, verification documents, story content, and engagement (likes, comments, shares) to operate Hope Stories.

**What we collect**
- Profile information you provide
- Stories, photos, and help-request details you post
- Verification documents when you request verification
- Technical logs needed for security and abuse prevention

**How we use it**
- Publish and moderate stories
- Verify identities and prevent scams
- Process pledges and (where enabled) earnings
- Improve safety and product quality

**Sharing**
- Stories you publish are public
- Payment details you share on a story are visible to readers — share carefully
- We may share information with law enforcement when required for fraud or harm

**Your choices**
- Edit or request removal of your stories via your dashboard or support
- Request verification data deletion after a decision, subject to legal holds

**Contact**
Use the Hope Stories contact page or site support channels.'),
  hope_guidelines_md = coalesce(nullif(hope_guidelines_md, ''),
E'# Community guidelines

**Do**
- Share real events and real photos you have permission to use
- Protect the dignity of people in medical or vulnerable situations
- Disclose when you are seeking financial help
- Report suspected scams immediately

**Do not**
- Post fake medical claims, staged photos, or stolen identities
- Harass, shame, or exploit subjects of stories
- Solicit money for third parties without clear consent and transparency
- Spam comments or run giveaway scams

Violations may lead to content removal, earnings holds, or permanent bans.'),
  hope_safety_md = coalesce(nullif(hope_safety_md, ''),
E'# Safety for well-wishers and posters

**Before you give**
- Prefer **verified** posters
- Be wary of urgent pressure, secrecy, or requests to pay strangers abroad without proof
- Use traceable methods when possible
- Ledgerline is not an escrow unless explicitly stated for a campaign

**If you post**
- Never share other people''s private medical files without consent
- Keep payment details accurate; update them if they change
- Expect moderators to ask for proof when stories seek large amounts

**Report abuse**
Use Report on any story or comment, or contact moderators via the contact page.'),
  hope_faq_md = coalesce(nullif(hope_faq_md, ''),
E'# FAQ

**Who can post?**  
Registered users. Admin may require verification and/or premium.

**How does verification work?**  
Submit your name and proof from the Hope dashboard. Moderators approve or reject.

**Can I request help?**  
Yes, if help requests are enabled. Share honest goals and payment details.

**How do earnings work?**  
If admin enables Hope earnings for your account, engagement may pay small amounts. Platform fees and tax may apply site-wide.

**What if someone is scamming?**  
Report the story. Admin can ban users and remove content.'),
  hope_cookies_md = coalesce(nullif(hope_cookies_md, ''),
E'# Cookies & similar technologies

Hope Stories uses the same site cookies as the rest of Ledgerline for login, security, and preferences. See the main site cookie notice for details.'),
  hope_contact_md = coalesce(nullif(hope_contact_md, ''),
E'# Contact Hope Stories moderators

For verification issues, appeals, or scam reports, contact site support and include:
- Your handle
- Story URL (if any)
- A short description of the issue

Urgent safety concerns should also be reported to local authorities.'),
  hope_about_md = coalesce(nullif(hope_about_md, ''),
E'# About Hope Stories

Hope Stories is a Ledgerline section for **real** accounts of assistance, recovery, and community solidarity — with photos, discussion, and optional help requests.

It is not a bank. It is a publishing and discovery space with verification and moderation tools to reduce fraud.'),
  hope_monetization_md = coalesce(nullif(hope_monetization_md, ''),
E'# Monetization & fees

When enabled by admin:
- Story authors who are allowed to earn may receive engagement-based credits
- Platform percentage fees and optional tax apply under site-wide earnings rules
- Help pledges are between readers and the poster unless a formal escrow product is offered

Admin may disable earnings or hold funds in cases of suspected abuse.')
where id = 1;
