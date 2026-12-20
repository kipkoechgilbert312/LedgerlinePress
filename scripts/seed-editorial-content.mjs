#!/usr/bin/env node
import { createHash } from "node:crypto";
import pg from "pg";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const CATALOG = JSON.parse(readFileSync(join(__dirname, "catalog.json"), "utf8"));

const DATABASE_URL = process.env.DATABASE_URL || "";
if (!DATABASE_URL || DATABASE_URL.includes("localhost") || DATABASE_URL.startsWith("file:")) {
  console.error("Set DATABASE_URL to Postgres (not localhost / PGLite file).");
  process.exit(1);
}
const { Client } = pg;

function slugify(s) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 90);
}
function img(seed) {
  return `https://picsum.photos/seed/${encodeURIComponent(String(seed).slice(0, 40))}/1200/630`;
}
function fig(seed, alt) {
  const a = String(alt).replace(/"/g, "&quot;").replace(/</g, "");
  return `<figure class="article-figure"><img src="${img(seed)}" alt="${a}" loading="lazy" width="1200" height="630" /><figcaption>${a}</figcaption></figure>`;
}
function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function buildBody(title, dek, sections) {
  const base = slugify(title);
  const seeds = [base + "-a", base + "-b", base + "-c", base + "-d"];
  const parts = [];
  parts.push(fig(seeds[0], title));
  parts.push(
    `<p>${esc(dek)} People who look up this topic usually need steps that survive ordinary busy weeks, not only ideal weekends when nothing interrupts. The sections that follow focus on decisions you can make, habits you can sustain, and checkpoints that show whether the plan is working.</p>`,
  );
  parts.push(
    `<p>Your income, city, family structure, and health constraints will differ from any single example. Treat each idea as a menu item: adopt what fits, adapt what almost fits, and skip what was clearly written for another life. One durable change kept for a month beats a dramatic overhaul abandoned after ten days.</p>`,
  );

  sections.forEach((sec, i) => {
    parts.push(`<h2>${esc(sec.h)}</h2>`);
    parts.push(
      `<p>When working on ${esc(sec.h.toLowerCase())}, start by writing the current state in concrete terms—numbers, frequencies, tools you already use, or behaviours you can observe. Vague dissatisfaction is hard to improve. Specific baselines make progress visible and reduce arguments that float only on feelings.</p>`,
    );
    for (const tip of sec.tips) {
      parts.push(
        `<p>${esc(tip)} In practice, schedule a short review instead of relying on memory, and choose the smallest version of the change that still moves the outcome. If a step requires a perfect week to succeed, redesign it until it can survive an imperfect week. Many plans fail because they were sized for ideal conditions that rarely arrive together.</p>`,
      );
    }
    parts.push(
      `<p>Finish this section by writing one sentence: what you will do in the next seven days related to ${esc(sec.h.toLowerCase())}, and how you will know it happened. A checkbox on a calendar is enough. Without a visible next action, insight stays theoretical and fades under the next deadline or family obligation.</p>`,
    );
    if (i === 0) parts.push(fig(seeds[1], `${title} — ${sec.h}`));
    if (i === 2) parts.push(fig(seeds[2], `${title} — details`));
  });

  parts.push(`<h2>Putting it into practice this month</h2>`);
  parts.push(
    `<p>For the next thirty days, pick two ideas from this article and ignore the rest on purpose. Track them on a single phone note or paper page. At mid-month, ask whether friction fell, results improved, or only guilt increased. Keep the first kind of change; drop the third without treating it as a personal failure. Share the experiment with a partner or colleague if accountability helps you; keep sensitive topics private where privacy protects safety or dignity.</p>`,
  );
  parts.push(
    `<p>Tools and apps are optional amplifiers, not substitutes for clarity. A simple list you actually open beats sophisticated software you avoid. Reading more guides will not outperform testing one behaviour in the real conditions of your week. When life interrupts—illness, travel, deadline spikes—resume at the smallest step instead of declaring the whole effort finished forever.</p>`,
  );
  parts.push(fig(seeds[3], `${title} — next steps`));
  parts.push(
    `<p>Sustainable improvement is usually quieter than highlight reels suggest. It looks like fewer surprises, clearer conversations, and a slightly larger buffer of time or money than last quarter. Return to these checkpoints whenever the topic resurfaces, and adjust the plan as responsibilities change. Consistency under ordinary conditions is the real skill behind results that last.</p>`,
  );
  return parts.join("\n");
}

async function main() {
  // SAFETY: this catalogue is TEMPLATED demo filler with random stock photos. Publishing it
  // as indexable content on a live site invites AdSense "low value content" rejection and
  // Google scaled-content demotion. It must be opted into explicitly, and even then the
  // articles are inserted as NON-indexable / not news-eligible so they stay out of sitemaps.
  if (process.env.ALLOW_DEMO_SEED !== "1") {
    console.error(
      "[seed] Refusing to run: this seeds 180 templated demo articles.\n" +
        "       For local demos only, run:  ALLOW_DEMO_SEED=1 npm run seed:editorial\n" +
        "       For a real launch, publish original articles instead.",
    );
    process.exit(1);
  }
  console.log("Articles in catalog:", CATALOG.length);
  const client = new Client({
    connectionString: DATABASE_URL,
    ssl: /neon|supabase|sslmode=require/i.test(DATABASE_URL) ? { rejectUnauthorized: false } : undefined,
  });
  await client.connect();
  const authorId = "seed-ledgerline-desk";
  await client.query(
    `insert into profiles (user_id, display_name, handle, role, status, referral_code)
     values ($1,'Ledgerline Desk','ledgerline-desk','admin','active','SEEDDESK')
     on conflict (user_id) do nothing`,
    [authorId],
  );

  let ok = 0,
    fail = 0,
    short = 0;
  for (const art of CATALOG) {
    const slug = slugify(art.title);
    const id = createHash("sha1").update("seed3:" + art.cat + ":" + slug).digest("hex").slice(0, 24);
    const body = buildBody(art.title, art.dek, art.sections);
    const plain = body.replace(/<[^>]+>/g, " ");
    const wordCount = plain.split(/\s+/).filter(Boolean).length;
    if (wordCount < 500) {
      short++;
      console.warn("SHORT", wordCount, slug);
    }
    const minutes = Math.max(6, Math.round(wordCount / 180));
    const cover = img(slug + "-cover");
    const photos = JSON.stringify(
      [1, 2, 3, 4].map((n) => ({ url: img(slug + "-" + n), caption: art.title })),
    );
    try {
      await client.query(
        `insert into articles (
           id, author_id, title, slug, dek, body, category, status,
           monetized, featured, views, minutes, published_at,
           cover_url, photos, word_count, seo_title, seo_description,
           news_eligible, seo_indexable
         ) values (
           $1,$2,$3,$4,$5,$6,$7,'approved',
           true,false,0,$8, now() - ($9||' hours')::interval,
           $10,$11,$12,$13,$14, false, false
         )
         on conflict (slug) do update set
           title=excluded.title, dek=excluded.dek, body=excluded.body, category=excluded.category,
           status='approved', cover_url=excluded.cover_url, photos=excluded.photos,
           word_count=excluded.word_count, seo_title=excluded.seo_title,
           seo_description=excluded.seo_description, minutes=excluded.minutes,
           published_at=coalesce(articles.published_at, excluded.published_at)`,
        [
          id,
          authorId,
          art.title,
          slug,
          art.dek,
          body,
          art.cat,
          minutes,
          String((ok % 72) + 1),
          cover,
          photos,
          wordCount,
          art.title + " · Ledgerline",
          art.dek.slice(0, 155),
        ],
      );
      ok++;
      if (ok % 20 === 0) process.stdout.write(ok + " ");
    } catch (e) {
      fail++;
      console.error("\nFAIL", slug, e.message);
    }
  }
  console.log("\nUpserted", ok, "articles;", fail, "errors;", short, "under 500 words.");
  await client.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
