-- Cover letter becomes an order (like the CV services), with no attachments.
-- Upload rules per service: allow_attachments (CV products yes, cover letter no). Idempotent.

alter table premium_services add column if not exists allow_attachments boolean not null default true;

-- The cover letter product. Created inactive with no price: the admin sets the price in Desk.
do $$
begin
  if not exists (select 1 from premium_services where slug = 'cover-letter') then
    insert into premium_services (
      id, slug, title, summary, body, category, service_type, price_cents, currency,
      active, featured, sort_order, sales_headline, sales_points, guarantee, turnaround_text,
      payment_note, faq, cta_label, allow_attachments
    ) values (
      'svc-cover-letter', 'cover-letter', 'Cover letter',
      'A cover letter that tells the story your CV cannot: why you want this role and why you are the right person for it.',
      E'## Why it matters\nYour CV shows what you have done. Your cover letter tells the hiring manager why it matters for this role, and makes them want to meet you.\n\n## What you get\n- A letter opened by a strong, specific hook\n- Your strongest results matched to the wording of the job advert\n- Clear, confident, professional language with no filler\n- A letter written to sit alongside your CV, so the two tell one consistent story\n\n## How it works\n1. Tell us the role, the company and what you are proud of.\n2. Pay securely with M-Pesa.\n3. Receive your finished letter by email, ready to send.',
      'career', 'order', 0, 'KES',
      false, false, 40,
      'A cover letter that makes the hiring manager read your CV properly',
      E'Opens with a hook that keeps the reader going, not skimming\nMatches your strongest results to the exact words in the job advert\nWritten to be sent with your CV, so the two tell one consistent story\nClear, confident and professional, with no filler',
      'Not satisfied with the letter? We revise it once, free of charge, until it reflects your experience accurately.',
      'Delivered within 1 to 3 working days',
      'Pay securely with M-Pesa. Your letter is written once payment is confirmed.',
      E'Q: Can I send this with my CV?\nA: Yes. The letter and your CV are written to support each other, so they tell one consistent story.\n\nQ: Do I need to attach anything?\nA: No. Tell us the role and the company. A cover letter does not need an attachment.\n\nQ: Will it sound like me?\nA: We write in clear, natural, professional language and shape it around the details you share.',
      'Order my cover letter',
      false
    );
  end if;
exception when others then
  raise notice 'cover letter product not created: %', sqlerrm;
end $$;

update premium_services set allow_attachments = false where slug = 'cover-letter';
