-- Sales copy for premium service pages (admin-managed). Idempotent.
alter table premium_services add column if not exists sales_headline text not null default '';
alter table premium_services add column if not exists sales_points text not null default '';
alter table premium_services add column if not exists guarantee text not null default '';
alter table premium_services add column if not exists turnaround_text text not null default '';
alter table premium_services add column if not exists payment_note text not null default '';
alter table premium_services add column if not exists faq text not null default '';
alter table premium_services add column if not exists cta_label text not null default '';

-- Starting copy for the CV products. Only rows that have no sales copy yet are changed,
-- so anything the admin has written is kept. Admin can edit everything in Desk.
update premium_services set
  sales_headline = 'Turn your current CV into the one that gets the interview call',
  sales_points = $p$An experienced editor rewrites each line in strong, measurable language that recruiters scan for
Your achievements are reframed so your value is obvious within the first ten seconds
Keywords matched to your target role so applicant tracking systems rank you higher
A clean, modern, ATS-safe layout that you can edit yourself
Delivered as an editable Word file and a print-ready PDF$p$,
  guarantee = 'Not happy with the first draft? We revise it once, free of charge, until it represents your experience accurately.',
  turnaround_text = 'Delivered within 2 to 5 working days',
  payment_note = 'Pay securely with M-Pesa. Your CV goes to our editor once payment is confirmed.',
  faq = $f$Q: What do I need to send?
A: Your current CV (PDF or Word, up to 4 MB) and the role or industry you are aiming for.

Q: Will you change my experience?
A: No. We improve how your real experience is presented. We never invent achievements.

Q: Why pay before the editor starts?
A: Payment confirms your order, so your CV goes straight into the editor's queue and is returned on time.$f$,
  cta_label = 'Get my revamped CV',
  body = $b$## Why this matters
Recruiters decide in seconds whether to keep reading. A CV that is clear, specific and aligned to the role turns a quick scan into an interview invitation.

## What you get
- A full rewrite of your profile and achievements
- Re-ordering so your most relevant experience appears first
- Role-specific keywords for applicant tracking systems
- Editable Word and print-ready PDF files

## How it works
1. Attach your current CV and tell us your target role.
2. Pay securely with M-Pesa.
3. Our editor revamps your CV and returns it to your email.$b$
where service_type = 'cv_revamp' and sales_headline = '';

update premium_services set
  sales_headline = 'Get a CV that presents you with confidence',
  sales_points = $p$A guided builder for your details, experience, education and skills
A live preview of a modern, professional layout before you pay
A downloadable PDF with no watermark after payment
Wording suggestions that help you describe your achievements$p$,
  guarantee = 'Preview your CV for free. You only pay when you are happy with what you see.',
  turnaround_text = 'Instant download after payment',
  payment_note = 'Pay once with M-Pesa to unlock your clean PDF.',
  faq = $f$Q: Is the preview free?
A: Yes. Build and preview your CV at no cost.

Q: Will the downloaded CV have a watermark?
A: No. The paid download is clean and ready to send.$f$,
  cta_label = 'Unlock my CV',
  body = $b$## Why this matters
Employers spend seconds on each CV. A clean, well-structured document shows them you are organised, capable and ready for the role.

## What you get
- Guided sections for every part of your career
- A live preview before you pay
- A clean PDF with no watermark

## How it works
1. Fill in your details and preview your CV for free.
2. Pay once to unlock the download.
3. Download instantly and apply with confidence.$b$
where service_type = 'cv_builder' and sales_headline = '';
