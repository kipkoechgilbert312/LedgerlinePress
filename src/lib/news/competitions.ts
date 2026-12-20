/**
 * Writing competitions — admin creates topics, authors enter, top performers rewarded.
 */
import { getSql } from "@/lib/db";
import type { Result } from "./types";

function text(v: unknown) { return v == null ? "" : String(v); }
function num(v: unknown) { const n = typeof v === "number" ? v : Number(v); return Number.isFinite(n) ? n : 0; }

export type Competition = {
  id: string;
  title: string;
  description: string;
  topic: string;
  rewardCents: number;
  currency: string;
  maxWinners: number;
  status: string;
  startsAt: string | null;
  endsAt: string | null;
  visibleToAuthors: boolean;
  entryCount: number;
};

export async function listCompetitions(forAuthors = false): Promise<Competition[]> {
  const sql = await getSql();
  const rows = forAuthors
    ? await sql`select c.*, (select count(*)::int from competition_entries e where e.competition_id = c.id) as entry_count from competitions c where c.visible_to_authors = true and c.status in ('open','closed','judged') order by c.created_at desc`
    : await sql`select c.*, (select count(*)::int from competition_entries e where e.competition_id = c.id) as entry_count from competitions c order by c.created_at desc`;
  return rows.map((r: Record<string, any>) => ({
    id: text(r.id),
    title: text(r.title),
    description: text(r.description),
    topic: text(r.topic),
    rewardCents: num(r.reward_cents),
    currency: text(r.currency) || "KES",
    maxWinners: num(r.max_winners) || 3,
    status: text(r.status),
    startsAt: r.starts_at ? String(r.starts_at) : null,
    endsAt: r.ends_at ? String(r.ends_at) : null,
    visibleToAuthors: Boolean(r.visible_to_authors),
    entryCount: num(r.entry_count),
  }));
}

export async function createCompetition(actorId: string, input: {
  title: string; description: string; topic: string; rewardCents: number;
  maxWinners: number; startsAt?: string; endsAt?: string; visibleToAuthors: boolean;
}): Promise<string> {
  const sql = await getSql();
  const id = crypto.randomUUID();
  await sql`
    insert into competitions (id, title, description, topic, reward_cents, max_winners, status, starts_at, ends_at, visible_to_authors, created_by)
    values (${id}, ${input.title.slice(0,120)}, ${input.description.slice(0,2000)}, ${input.topic.slice(0,200)},
      ${Math.max(0, input.rewardCents)}, ${Math.max(1, input.maxWinners)}, 'open',
      ${input.startsAt || null}, ${input.endsAt || null}, ${Boolean(input.visibleToAuthors)}, ${actorId})
  `;
  return id;
}

export async function setCompetitionVisibility(id: string, visible: boolean): Promise<void> {
  const sql = await getSql();
  await sql`update competitions set visible_to_authors = ${visible} where id = ${id}`;
}

export async function enterCompetition(userId: string, competitionId: string, articleId: string): Promise<string> {
  const sql = await getSql();
  const comp = await sql`select status, ends_at from competitions where id = ${competitionId}`;
  if (!comp[0] || text(comp[0].status) !== "open") throw new Error("Competition is not open.");
  const art = await sql`select author_id, status from articles where id = ${articleId}`;
  if (!art[0] || text(art[0].author_id) !== userId) throw new Error("Not your article.");
  if (text(art[0].status) !== "approved") throw new Error("Article must be approved first.");
  const id = crypto.randomUUID();
  await sql`
    insert into competition_entries (id, competition_id, article_id, user_id)
    values (${id}, ${competitionId}, ${articleId}, ${userId})
    on conflict (competition_id, article_id) do nothing
  `;
  return "Entered competition.";
}

export async function judgeCompetition(competitionId: string, rankings: { articleId: string; rank: number; rewardCents: number }[]): Promise<string> {
  const sql = await getSql();
  for (const r of rankings) {
    await sql`
      update competition_entries set rank = ${r.rank}, reward_cents = ${r.rewardCents}
      where competition_id = ${competitionId} and article_id = ${r.articleId}
    `;
    if (r.rewardCents > 0) {
      const entry = await sql`select user_id from competition_entries where competition_id = ${competitionId} and article_id = ${r.articleId}`;
      if (entry[0]) {
        const ref = `comp-${competitionId}-${r.articleId}`;
        await sql`
          insert into earnings (id, user_id, article_id, kind, amount_cents, ref_key, note)
          values (${crypto.randomUUID()}, ${text(entry[0].user_id)}, ${r.articleId}, 'post', ${r.rewardCents}, ${ref}, ${'Competition reward'})
          on conflict (ref_key) do nothing
        `;
      }
    }
  }
  await sql`update competitions set status = 'judged' where id = ${competitionId}`;
  return "Competition judged and rewards posted.";
}
