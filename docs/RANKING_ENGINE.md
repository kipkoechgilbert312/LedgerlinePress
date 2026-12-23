# LedgerlinePress Content Discovery & Ranking Engine

- **130 ranking methods** across popularity, trending, quality, personalization, freshness, community, modules, authors and discovery.
- **Admin weights** for overall discovery score (engagement, reading quality, freshness, sharing, editorial, personal, community, usefulness).
- **Per-section selection modes**: manual, automatic, hybrid, popularity, trending, engagement, freshness, editorial.
- **Time windows**: hour / day / week / month with viral decay so old hits do not dominate forever.
- **Content-type awareness**: articles, jobs, events, recipes, Hope Stories compete in relevant rankings.
- **Integrity rules**: organic rankings exclude paid boosts; sponsored stays labeled; dedupe across homepage sections.

## Desk

1. Open **Ranking** tab — adjust weights and browse methods.
2. Open **Editorial** — toggle Homepage visible, set selection mode to automatic/hybrid/manual.
3. **Seed full catalogue** to register new section labels.

## Files

- `src/lib/news/ranking-engine.server.ts`
- `src/lib/news/ranking-methods.catalog.ts`
- `migrations/0212_ranking_engine_weights.sql`
