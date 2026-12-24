# LedgerlinePress Content Discovery & Ranking Engine

## Confirmed capabilities

| Requirement | Status |
|-------------|--------|
| Content rotation (max appearances across homepage sections) | Yes — maxHomepageAppearances (default 2) + section dedupe |
| New content discovery boost | Yes — configurable hours + factor |
| Personalization | Yes — categories, followed authors, already-read downrank when reader context provided |
| Admin weights | Yes — Desk → Ranking |
| Admin exclusions | Yes — IDs and slugs |
| Featured placements | Yes — IDs and slugs (organic path; ads remain labeled separately) |
| Performance cache | Yes — ~25s in-memory TTL |
| Rank analytics (why it ranked) | Yes — Desk → Ranking → Load analytics |
| Earnings separation | Yes — ranking module never writes payout/earnings tables |

## Desk

1. Ranking — weights, rotation, boost, exclusions, featured, analytics
2. Editorial — homepage visibility, selection mode (manual / automatic / hybrid)

## Files

- src/lib/news/ranking-engine.server.ts
- src/lib/news/ranking-engine-function.ts
- src/lib/news/ranking-methods.catalog.ts
- src/components/ranking-engine-admin-panel.tsx
- migrations/0212_ranking_engine_weights.sql
