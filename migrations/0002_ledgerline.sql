-- Ledgerline newsroom: stories, roles, earnings, payouts, and public pages.

create table if not exists profiles (
  user_id text primary key,
  display_name text not null,
  handle text not null unique,
  bio text not null default '',
  avatar_url text not null default '',
  role text not null default 'subscriber' check (role in ('subscriber', 'author', 'editor', 'admin')),
  status text not null default 'active' check (status in ('active', 'blocked')),
  referral_code text not null unique,
  referred_by text,
  application_note text not null default '',
  application_status text not null default 'none' check (application_status in ('none', 'pending', 'approved', 'declined')),
  payment_method text not null default '',
  payment_details text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists site_settings (
  id int primary key default 1 check (id = 1),
  site_name text not null,
  tagline text not null,
  contact_email text not null,
  contact_phone text not null,
  contact_address text not null,
  about_text text not null,
  guide_text text not null,
  corrections_text text not null,
  terms_text text not null,
  privacy_text text not null,
  currency text not null default 'KES',
  ads_enabled boolean not null default false,
  adsense_client text not null default '',
  ad_slot_home text not null default '',
  ad_slot_story text not null default '',
  ad_slot_rail text not null default '',
  rate_post_cents int not null default 50000,
  rate_view_cents int not null default 20,
  rate_like_cents int not null default 200,
  rate_share_cents int not null default 300,
  rate_comment_cents int not null default 200,
  rate_referral_cents int not null default 10000,
  payout_day int not null default 28,
  auto_payout boolean not null default true,
  min_payout_cents int not null default 200000,
  updated_at timestamptz not null default now()
);

create table if not exists articles (
  id text primary key,
  author_id text not null references profiles (user_id),
  title text not null,
  slug text not null unique,
  dek text not null default '',
  body text not null,
  category text not null check (category in ('world', 'markets', 'culture', 'climate', 'science', 'city')),
  status text not null default 'draft' check (status in ('draft', 'pending', 'approved', 'rejected', 'revision')),
  editor_id text,
  editor_note text not null default '',
  monetized boolean not null default false,
  featured boolean not null default false,
  views int not null default 0,
  shares int not null default 0,
  minutes int not null default 1,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists articles_status_idx on articles (status, published_at desc);
create index if not exists articles_author_idx on articles (author_id);

create table if not exists likes (
  article_id text not null references articles (id) on delete cascade,
  user_id text not null references profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (article_id, user_id)
);

create table if not exists comments (
  id text primary key,
  article_id text not null references articles (id) on delete cascade,
  user_id text not null references profiles (user_id) on delete cascade,
  parent_id text,
  body text not null,
  status text not null default 'visible' check (status in ('visible', 'hidden')),
  created_at timestamptz not null default now()
);

create index if not exists comments_article_idx on comments (article_id, created_at);

create table if not exists shares (
  article_id text not null references articles (id) on delete cascade,
  user_id text not null references profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (article_id, user_id)
);

create table if not exists article_views (
  article_id text not null references articles (id) on delete cascade,
  viewer_key text not null,
  view_date date not null,
  primary key (article_id, viewer_key, view_date)
);

create table if not exists earnings (
  id text primary key,
  user_id text not null references profiles (user_id) on delete cascade,
  article_id text references articles (id) on delete set null,
  kind text not null check (kind in ('post', 'view', 'like', 'share', 'comment', 'referral')),
  amount_cents int not null,
  ref_key text not null unique,
  note text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists earnings_user_idx on earnings (user_id, created_at desc);

create table if not exists payouts (
  id text primary key,
  user_id text not null references profiles (user_id) on delete cascade,
  amount_cents int not null,
  method text not null,
  status text not null check (status in ('scheduled', 'paid', 'held')),
  period text not null,
  detail text not null default '',
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  unique (user_id, period)
);

create table if not exists payout_runs (
  id text primary key,
  period text not null unique,
  paid_count int not null,
  created_by text,
  created_at timestamptz not null default now()
);

create table if not exists invites (
  code text primary key,
  role text not null check (role in ('author', 'editor')),
  created_by text not null references profiles (user_id),
  used_by text,
  created_at timestamptz not null default now()
);

create table if not exists subscribers (
  id text primary key,
  email text not null unique,
  name text not null default '',
  status text not null default 'active' check (status in ('active', 'unsubscribed')),
  created_at timestamptz not null default now()
);

create table if not exists messages (
  id text primary key,
  name text not null,
  email text not null,
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists audit_log (
  id text primary key,
  actor_id text not null,
  action text not null,
  target text not null default '',
  detail text not null default '',
  created_at timestamptz not null default now()
);

insert into site_settings (
  id, site_name, tagline, contact_email, contact_phone, contact_address,
  about_text, guide_text, corrections_text, terms_text, privacy_text
) values (
  1,
  'Ledgerline',
  'Reported by writers. Paid like it.',
  'desk@ledgerline.news',
  '+254 700 000 148',
  '4th Floor, Anniversary Towers, University Way, Nairobi',
  $about$Ledgerline is an independent digital newsroom that pays the people who report for it.

Correspondents across cities and counties file original stories. Editors review them for accuracy, clarity, and originality. Once a story is published, the writer is credited for the approved piece and for subsequent genuine engagement — unique reads, likes, shares, and comments — according to the rates set by the newsroom.

Readers never pay writers directly. The platform is supported by advertising (when enabled and clearly labelled) and by organisations that buy sponsored placements. Advertising sits apart from the reporting and is never mixed into editorial copy.

Our desk is based in Nairobi and welcomes correspondents from anywhere. The staff briefings you see on the homepage are written for Ledgerline. They are not wire copy and not aggregated from other outlets.

Ledgerline exists so that careful local and national reporting can earn a living. We reward verified original work, not volume for its own sake. Quality checks run on every submission. Stories that fail originality, safety, or basic standards are returned for revision or declined.

If you are a writer who wants to be paid for real reporting, create an account, complete your profile, and file your first story. If you are a reader, the front page is free. If you represent an organisation that wants to reach our audience with a sponsored placement, use the contact details below.

Replace the contact details, rates, and legal pages in the admin desk with your final versions before you apply to any advertising network or process real payouts.$about$,
  $guide$How to write for Ledgerline

File original reporting. A story that is mostly a rewrite of someone else’s article will be sent back.

What editors look for
A Ledgerline story has a person, a place, and a fact a reader can check. Name the street, the market stall, the gauge reading, the fare, the court file number. If you did not see it or speak to someone who did, say clearly how you know. Attribution is not optional.

Length and structure
Aim for clear, tight prose. Most strong stories fall between 400 and 1,200 words. Lead with the news. Support it with evidence. End when the story is told — do not pad.

Photos and media
You may attach up to the number of photos set by the admin (usually three). Use your own photographs or images you have the right to publish. Paste a public URL or, if the newsroom has enabled uploads, send the file directly. Videos are accepted only when the admin has turned that option on; supply a public URL (YouTube, direct MP4, etc.).

Quality checks
Every submission is screened for word count, spelling, restricted terms, originality, safety, and topical freshness where relevant. High-quality original work can be auto-approved. Everything else goes into the editor queue. If a story is returned, the feedback will highlight the issues so you can fix them.

How money moves
You are paid only after a story is approved. The approved-story rate is credited once. After that, the desk adds the current rate for each unique signed-in read (one per reader per day), a like, a share, and a visible comment from someone who is not you. Your own clicks, likes, and comments never create a credit. Rates can change; credits already on your ledger stay as they were.

Referrals
Share your personal referral link. When a writer you brought in has their first story approved, you receive the referral credit once.

Payment details and payouts
Add a bank account in your name, an M-Pesa number you control, or a PayPal email on your desk. Details can be updated only on the days or frequency the admin allows. On the payout day the admin has set, balances that meet the minimum and have valid payment details are processed according to the newsroom’s rules (automatic or manual approval). Ledgerline records the approval; the actual transfer is made from the newsroom’s accounts.

What we will not run
Plagiarism, invented quotes, unmarked advertising dressed as a story, harassment, incitement, or clear safety violations. A blocked account cannot file stories, comment, or receive payouts.

Questions
Use the contact form or the email on the Contact page. Editors respond as capacity allows.$guide$,
  $corrections$Corrections policy

If a published story contains a factual error, write to the contact address with:

• the exact headline  
• the sentence or passage that is wrong  
• the correct information and, if possible, a source  

Editors review every report. When a correction is warranted, a dated note is added at the foot of the story. We do not silently rewrite the public record.

Writers are notified when a correction is posted against their work. A routine correction does not by itself reverse earnings. Earnings may be adjusted or withdrawn only if the story is found to contain fabrication, plagiarism, or another serious breach that leads to the story being unpublished.

Readers who believe a story is unfair or incomplete may also write in. Editors decide whether a clarification, update, or further reporting is appropriate.

This policy applies to all published content on Ledgerline.$corrections$,
  $terms$Terms of Service

These terms govern your use of Ledgerline, including accounts, stories, comments, earnings, and payouts. By creating an account or using the site you agree to them.

1. Accounts
You are responsible for all activity on your account. One person, one account. Provide accurate information. Admins and editors may suspend or block an account that violates these terms or the law. A blocked account cannot file stories, post comments, or receive payouts.

2. Your stories
You retain copyright in the original work you submit. By submitting a story you grant Ledgerline a worldwide, non-exclusive licence to publish, display, distribute, and promote that story on this site, in newsletters, and in related channels operated by the newsroom. Editors may request revisions before approval. Approved stories remain published unless removed for legal, factual, or safety reasons.

You confirm that your work is original, that you have the right to grant the licence above, and that the story does not infringe the rights of others or contain unlawful material.

3. Earnings and the ledger
Figures shown on your desk are newsroom credits in the currency displayed (Kenyan shillings unless changed by an admin). They become payable only when a payout is approved and the newsroom transfers the funds. The admin sets rates for approved stories, reads, likes, shares, comments, and referrals, as well as the minimum payout and the payout schedule. Past ledger entries are not rewritten when rates change later.

Self-dealing is not paid. Reads, likes, shares, and comments from your own account never create a credit. Artificial traffic, fake accounts, coordinated clicking, VPN farms, or any attempt to game engagement will result in the related credits being forfeited and may lead to account closure.

4. Referrals
A referral credit is paid once, to the member whose code was used at signup, when the new writer’s first story is approved. You may not refer yourself or create multiple accounts to claim referral credits.

5. Payouts
You must supply accurate payment details: a bank account in your name, an M-Pesa number you control, or a PayPal address you control. These details are visible to you and to administrators who process payroll. On the scheduled payout day, eligible balances are approved according to the newsroom’s settings (automatic or manual). Ledgerline records the approval and the destination; the actual transfer is made by the newsroom from its own accounts. Processing times after approval depend on the payment method and the newsroom’s banking arrangements.

6. Advertising and sponsored content
Approved stories may display labelled advertisements, including third-party networks such as Google AdSense, when an administrator enables them. Ads are not part of the editorial content. Writers are paid according to the rates above, not by private arrangements with advertisers. Sponsored placements purchased by organisations are clearly marked.

7. Comments and conduct
Comments must be lawful and civil. Harassment, hate speech, threats, spam, and personal attacks may be removed and can lead to account restrictions. The newsroom is not obliged to publish every comment.

8. Availability and changes
We aim to keep the service available but do not guarantee uninterrupted access. We may update these terms. Continued use after changes constitutes acceptance of the revised terms. Material changes will be indicated on this page or by notice to registered users where practicable.

9. Limitation of liability
To the fullest extent permitted by law, Ledgerline and its operators are not liable for indirect, incidental, or consequential loss arising from use of the site or reliance on published content. Editorial decisions, including acceptance or rejection of stories, are final.

10. Contact
Questions about these terms may be sent to the contact address published on the site.

Replace this text with counsel-reviewed terms before processing significant personal data or large-scale payouts if your jurisdiction requires it.$terms$,
  $privacy$Privacy Policy

This policy describes what information Ledgerline collects, how it is used, and the choices you have. It applies to the website and related services operated by the newsroom.

1. Information we collect

Account information
When you register we store the name, email address, and password (hashed) you provide. You may later add a display name, handle, bio, avatar, and payment details (bank account, M-Pesa number, or PayPal email). Payment details are used only for payouts and are visible to you and to administrators who run payroll.

Stories and comments
Content you submit — stories, photos, comments, and messages — is stored and, when approved or published, displayed according to its status. Story text is stored as plain text or Markdown; we do not execute arbitrary HTML from writers.

Usage and engagement
We record when a signed-in reader views a story (one countable view per reader per story per day for earnings purposes), and when they like, share, or comment. For signed-out readers we may store a short-lived technical identifier derived from network and browser information solely to prevent inflated view counts. We do not use that identifier to build advertising profiles or sell it.

Technical data
Standard server logs (IP address, browser type, pages requested, timestamps) may be retained for security, abuse prevention, and diagnostics. Security events such as failed logins are logged.

Cookies and similar technology
We use essential cookies for authentication and session management. If advertising is enabled, third-party networks (for example Google AdSense) may set their own cookies subject to their policies. A cookie consent bar is shown where required. You can control cookies through your browser settings.

Optional services
If you join the newsletter we store the email address you supply. If you use social login (when enabled) we receive the basic profile information the provider shares with your consent. Contact-form submissions store the name, email, and message you send.

2. How we use the information
• To operate the newsroom: publish stories, calculate earnings, process payouts, and moderate content.  
• To communicate with you about your account, stories, or payouts.  
• To protect the integrity of the service (fraud prevention, security).  
• To improve the site and understand aggregate usage.  
• To display advertising when an administrator has enabled it.

We do not sell your personal information.

3. Sharing
We share information only as needed to run the service: with payment processors when you request a payout, with advertising partners when ads are enabled (according to their terms), and with service providers who host or support the platform under appropriate agreements. We may also disclose information when required by law or to protect rights and safety.

4. Retention and deletion
Account and ledger data are retained while your account is active and for a reasonable period afterward for accounting and dispute resolution. You may request account closure by writing to the contact address. We will remove or anonymise profile and payment details and unpublish drafts. Approved published stories may remain on the site with the byline adjusted to the newsroom desk if complete removal would damage the public record; tell us if you require full removal and we will assess the request.

5. Security
We use industry-standard measures (encrypted connections, hashed passwords, access controls) to protect the data we hold. No system is perfectly secure; please use a strong unique password and keep your login details private.

6. Children
Ledgerline is not directed at children under 16. We do not knowingly collect personal information from children.

7. International users
The service may be hosted and operated from Kenya or other locations. By using the site you understand that your information may be processed in those locations.

8. Changes
We may update this policy from time to time. The current version will always be available on this page. Significant changes will be highlighted where practicable.

9. Contact
For privacy requests or questions, write to the contact email published on the site.

This policy describes the current behaviour of the software. Replace or supplement it with advice from qualified counsel before collecting large volumes of personal data or operating in jurisdictions with specific statutory requirements.$privacy$
) on conflict (id) do nothing;

insert into profiles (
  user_id, display_name, handle, bio, role, status, referral_code, application_status
) values (
  'newsroom-desk',
  'Ledgerline Desk',
  'desk',
  'Staff briefings written for Ledgerline. Not a wire service.',
  'author',
  'active',
  'deskline',
  'approved'
) on conflict (user_id) do nothing;

insert into articles (
  id, author_id, title, slug, dek, body, category, status, monetized, featured, views, minutes, published_at
) values
(
  'story-matatu',
  'newsroom-desk',
  'The last matatu out of the CBD now leaves before the rain',
  'last-matatu-out-of-the-cbd',
  'A 10:40pm cutoff was meant to clear the stage. It has moved the city’s night shift onto quieter, less watched roads.',
  $s1$At 10:31pm the Kencom stage is still loud, but the loudness has a deadline. Conductors slap the flank of a Rongai-bound matatu and call the estates in a shorter list than they used to. The crew wants the vehicle past the last police check before 10:40, which is when the county’s night licence says the CBD stages should be empty.

The rule was announced as a way to give the pavements back to people walking to the bus, and to stop the knot of touts that used to hold the junction until midnight. On a Wednesday in October it has done something else. The passengers who finish shifts at hotels, wards, and security desks are arriving to a stage that is already deciding it is closed.

Mary Wairimu, who cleans offices on Kimathi Street, missed the 10:40 by nine minutes. She did not argue with the conductor. She walked down to a side street off Accra Road where an unlicensed fourteen-seater was filling for Ngong Road. The fare was forty shillings higher. There was no sacco name on the door. “They know we will come,” she said. “The official one has a clock. This one has a seat.”

Transport officers say the cutoff is holding on the main stages and that the side-street trade is a separate enforcement problem. Crews tell it differently. A driver who asked not to be named because his sacco has warned staff about talking to reporters said the licence fee did not come down when the hours did. He now runs the same fuel bill into a shorter window, and the passengers he cannot take are taken by vehicles that pay nothing.

The county’s notice does not mention fares. It mentions order. Order, at 10:52pm on the side street, looks like a man with a torch counting heads and a woman calculating whether the extra forty shillings is cheaper than a taxi she does not have. Ledgerline counted eleven unmarked vehicles loading after the cutoff on a single Wednesday, on two streets the notice does not name.

None of this is an argument for going back to a stage that blocked the pavement until midnight. It is a record of where the night shift went when the clock was brought forward, and what she is paying for the difference.$s1$,
  'city',
  'approved',
  true,
  true,
  1840,
  4,
  now() - interval '1 day'
),
(
  'story-tea',
  'newsroom-desk',
  'On the Mombasa floor, a Kericho lot changed the week’s price',
  'mombasa-tea-floor-kericho-lot',
  'Buyers had spent the morning talking the market down. One line of PF1, and the room stopped agreeing.',
  $s2$The Mombasa tea auction still starts with a man reading numbers faster than a visitor can write them down. On Tuesday the room had settled into a slump. Brokers talked about heavy rain in the west, about warehouses that were not short of tea, about a dollar that was making exporters patient.

Then lot 418, a PF1 from a Kericho factory whose name is ordinary on the catalogue, drew three hands at once. The price stepped up in increments that had not been used all morning. When the hammer came down it was fourteen shillings a kilo above the day’s average for the grade. Nobody cheered. Auctions do not cheer. The next lot was offered into a room that had remembered it could want something.

A buyer for a packer in Karachi, speaking after the session on the steps outside, said he had not come for that factory. He had come because his blender was short of a bright liquor and the sample, tasted on Monday, had it. “The rest of the catalogue can wait,” he said. “This one could not.”

The factory’s manager, reached by phone in Kericho, said the leaf was from a week when the rain paused and the pluckers could take two leaves and a bud instead of rushing a coarser cut. He had not expected the floor to notice. Factories further up the road, he said, will now try to copy a pause in the weather, which is not a thing you can copy.

The auction average for the day still finished down. One lot does not rewrite a week. It does tell you how thin the margin is between tea the market is bored by and tea the market will fight over, and how much of that margin is decided by a tasting that happened the day before, in a room with no windows, by people who will never see the field.$s2$,
  'markets',
  'approved',
  true,
  false,
  1266,
  4,
  now() - interval '2 days'
),
(
  'story-lake',
  'newsroom-desk',
  'The gauge at Kisumu is not a rumour',
  'kisumu-lake-gauge',
  'Fishermen are moving their racks up the beach. The number on the post says they are right to.',
  $s3$There is a concrete post in the water off a Kisumu beach that most visitors photograph and do not read. The Kenya Meteorological Department and the lake authorities do read it. This month the level sits high enough that racks used to dry omena, which last year stood on dry sand, are being rebuilt a measured twelve paces inland.

John Otieno has fished this beach for nineteen years. He is not interested in a speech about climate. He is interested in the morning, when the boat that used to launch from a gentle slope now drops straight off a lip of mud. “We lost two racks in March,” he said. “Not to thieves. To the lake coming for them at night.”

The hydrology is not mysterious, even if the local argument is. Rain in the catchment has been heavy. The outlets that should carry the lake toward the Nile have not taken the extra as fast as the inlets have delivered it. Officials who spoke for attribution pointed at the gauge and declined to point at a single country. The lake is shared. The sand is local.

What Ledgerline can verify without a regional summit is smaller and more useful. The rack posts Otieno abandoned are still in the water, and the new ones are twelve paces back, as he said. The beach hotel that paved a promenade in 2019 now has water at the third step by late afternoon. The manager has stopped putting chairs there. He has not stopped taking bookings. He has started telling guests the lake is “in a high season,” which is a phrase the gauge would not use.

A high lake is not only a flood story. Omena dry slower when the air is wet, and the price in the evening market has moved. Otieno’s wife, who sells the catch, said buyers notice the colour before they notice the speech. Pale fish, slower dry, a few shillings more. The gauge is a number. The market is already trading it.$s3$,
  'climate',
  'approved',
  true,
  false,
  980,
  4,
  now() - interval '3 days'
),
(
  'story-jazz',
  'newsroom-desk',
  'A librarian in Kisumu is saving the tapes nobody catalogued',
  'kisumu-jazz-tapes',
  'Reel-to-reel recordings from a defunct club were stacked in a cupboard. The acetate is already curling.',
  $s4$The cupboard is in a municipal library that smells of dust and floor polish. On the third shelf, behind a row of donated encyclopaedias, are forty-one reel-to-reel tapes from a club that closed before most of the library’s current readers were born. Nobody wrote the song titles down. Somebody wrote dates, in pencil, on the boxes.

Akinyi Odhiambo is not a sound archivist by training. She is a librarian who borrowed a recorder from a campus radio station and has been playing the tapes onto a hard drive after hours, one reel an evening, because the tape itself is shedding. “If I wait for a grant,” she said, “I will be digitising powder.”

What is on them, from the six reels Ledgerline was allowed to hear, is a working band: guitar, a keyboard that drifts out of tune as the night goes on, a singer who announces birthdays between songs. It is not a lost masterpiece narrative and it does not need to be. It is the sound of a room on particular nights in 1978 and 1979, including a power cut during which the band keeps going and the audience, delighted, becomes the percussion.

The library has no budget line for this. Odhiambo is using her own drive and a notebook. She has asked the county for a cabinet that is not also a cupboard for old newspapers, because heat is the other way the tapes die. A cultural officer said the request is “in process,” which she has learned to write down without expecting a date.

There is a temptation, with found recordings, to invent a legend that makes the rescue sound inevitable. The tapes were not hidden from the world. They were filed where ordinary things are filed, and then the person who knew the cupboard retired. The rescue is a woman staying late with a borrowed machine. The catalogue, when it exists, will be her handwriting plus the pencil dates. That is already more than the tapes had last year.$s4$,
  'culture',
  'approved',
  true,
  false,
  744,
  4,
  now() - interval '5 days'
),
(
  'story-steam',
  'newsroom-desk',
  'Under Olkaria, the steam is a labour story',
  'olkaria-steam-labour',
  'The wells are a national success. The people who live closest to the pipes are still arguing about what success pays.',
  $s5$From the road through Hell’s Gate the pipes look clean and inevitable, white insulation against brown rock, a picture the energy ministry has used for a decade to show that the ground can be a power station. The picture is not false. Olkaria’s turbines do put electricity on the grid. The picture is incomplete in the way pictures taken from the road usually are.

In a settlement just beyond the viewpoint, a group of residents has been counting houses that were moved when a well pad was expanded, and the jobs that were mentioned at the baraza when the move was agreed. The count of houses is not in dispute: the company and the residents use the same number. The count of permanent jobs is. Residents say the work that stayed is mostly casual clearing of grass along the pipe corridor. The company, in a written reply, said employment is handled by contractors and that community projects include a classroom and a water point.

Both of those exist. Ledgerline saw the classroom, which is in use, and the water point, which was dry on the afternoon we visited because a valve further up had been closed for maintenance. A teacher said the classroom was the real gain. A man who used to graze where the pad is now said the water point was the promise he had actually wanted, and a dry tap is not a promise kept for the week it is dry.

Geothermal power is still the right engineering answer to a country that should not have to import diesel to keep the lights on. Pretending the pipes are only an engineering answer is how resentment gets a head start on the next well pad. The steam is real. So is the argument about who stands next to it when the photograph is taken. A serious energy policy can hold both without turning either into a slogan.$s5$,
  'science',
  'approved',
  true,
  false,
  1102,
  4,
  now() - interval '6 days'
),
(
  'story-border',
  'newsroom-desk',
  'At Namanga, the queue is the trade policy',
  'namanga-queue-trade',
  'A one-stop border post was built so the line would shrink. Traders say the line moved indoors and grew a fee.',
  $s6$The one-stop border post at Namanga was opened so a truck would stop once, not twice, and a person with a sack of onions would not have to learn two bureaucracies before lunch. The building is there. The shade structures are there. On a Thursday morning the line of small traders was still long enough that a woman near the back had sat down on her sack.

Grace Mwangi crosses most weeks with produce and, sometimes, with spare parts wrapped so they do not look like an argument. She said the post has made the big trucks faster and the sack trade slower, because the faster system wants documents the sack trade never had. “They built a door for the lorry,” she said. “I am not a lorry.”

An officer on the Kenyan side, who would not give his name because he was not the spokesperson, said the line moves if the papers are in order and that agents are allowed to help. Agents are the other economy of the yard. Three of them offered Ledgerline a price, unprompted, to “finish” a crossing. The prices did not match. The service being sold was the same: not a bribe named as a bribe, but a hand that knows which window is actually open.

Official figures say clearance times have fallen for formal cargo. Nothing in that sentence is contradicted by a woman sitting on onions. They are measuring different vehicles. The policy works for the traffic it was drawn around. The other traffic is still the majority of the bodies in the yard, and it is paying in hours and in agent fees that do not appear on the ministerial chart.

A border is a place where a country becomes specific. At Namanga the specificity is a queue with two speeds, and a building that can truthfully be called a success in a report while Grace is still on the sack at 11am, waiting for a window that prefers a lorry.$s6$,
  'world',
  'approved',
  true,
  false,
  1510,
  4,
  now() - interval '8 days'
)
on conflict (id) do nothing;
